const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const PROMPTS = require('./prompts');

const ROUNDS = 10;
const LETTERS = 'BCDFGHJKMNPQRSTVWXZ'; // no vowels or look-alikes
const MODES = ['mix', 'who', 'take', 'flirty', 'silly'];
const suits = (card, mode) => mode === 'mix' || card.mode === mode || card.vibe === mode;
const MAX_ROOMS = 5000;
const MAX_CUSTOM = 100;
const IDLE_MS = 6 * 60 * 60 * 1000;
const PUBLIC = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };

const rooms = new Map();
const clean = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const BUILTIN = new Set(PROMPTS.map((c) => c.id));
const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const online = (p) => !!p.ws;

// ---------- static files ----------
const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/healthz') return res.end('ok');
  const name = url === '/' ? 'index.html' : url.slice(1);
  // Only plain file names directly inside public/ are served.
  if (!/^[\w-]+\.\w+$/.test(name)) return res.writeHead(404).end('Not found');
  fs.readFile(path.join(PUBLIC, name), (err, body) => {
    if (err) return res.writeHead(404).end('Not found');
    res.writeHead(200, {
      'Content-Type': (TYPES[path.extname(name)] || 'application/octet-stream') + '; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(body);
  });
});

// ---------- game ----------
function newRoom() {
  let code;
  do code = Array.from({ length: 4 }, () => LETTERS[crypto.randomInt(LETTERS.length)]).join('');
  while (rooms.has(code));
  const room = {
    code, players: [], phase: 'lobby', mode: 'mix', round: 0, card: null,
    history: [], custom: [], queue: [], used: new Set(), quip: 0, touched: Date.now(),
  };
  rooms.set(code, room);
  return room;
}

function drawCard(room) {
  if (room.queue.length) return room.queue.shift(); // custom cards jump the line
  const fits = [...PROMPTS, ...room.custom].filter((c) => suits(c, room.mode));
  let pool = fits.filter((c) => !room.used.has(c.id));
  if (!pool.length) {
    // Every card has been seen: reuse from the quarter seen longest ago.
    const order = [...room.used];
    pool = fits.sort((x, y) => order.indexOf(x.id) - order.indexOf(y.id)).slice(0, Math.ceil(fits.length / 4));
  }
  return pool[crypto.randomInt(pool.length)];
}

// `used` is ordered from longest ago to most recent.
function markUsed(room, id) {
  room.used.delete(id);
  room.used.add(id);
}

// Phones remember the cards they've seen, so a new room doesn't start the deck over.
function mergeSeen(room, seen) {
  if (!Array.isArray(seen)) return;
  const live = [...room.used];
  seen.slice(-BUILTIN.size).forEach((id) => BUILTIN.has(id) && markUsed(room, id));
  if (room.phase !== 'lobby') live.forEach((id) => markUsed(room, id));
}

function deal(room) {
  room.card = drawCard(room);
  markUsed(room, room.card.id);
  room.players.forEach((p) => (p.choice = null));
  room.phase = 'choosing';
}

function view(room, me) {
  const show = room.phase === 'reveal';
  return {
    type: 'state', code: room.code, phase: room.phase, mode: room.mode, round: room.round, rounds: ROUNDS,
    you: room.players.indexOf(me), card: room.card, quip: room.quip, queued: room.queue.length,
    matches: room.history.filter((h) => h.match).length, played: room.history.length,
    history: room.phase === 'done' ? room.history : [],
    // A partner's choice never leaves the server before the reveal: only the fact that it's locked.
    players: room.players.map((p) => ({
      name: p.name, online: online(p), locked: p.choice !== null,
      choice: show || p === me ? p.choice : null,
    })),
  };
}

const send = (ws, msg) => ws.readyState === 1 && ws.send(JSON.stringify(msg));
function broadcast(room) {
  room.touched = Date.now();
  room.players.forEach((p) => p.ws && send(p.ws, view(room, p)));
}

function seat(ws, room, player) {
  detach(ws, false); // a socket plays in one seat at a time
  const old = player.ws;
  player.ws = ws;
  ws.room = room;
  ws.player = player;
  if (old && old !== ws) {
    old.room = old.player = null;
    send(old, { type: 'replaced' });
    old.close();
  }
  send(ws, { type: 'joined', code: room.code, token: player.token });
  broadcast(room);
}

function detach(ws, leaving) {
  const { room, player } = ws;
  if (!room) return;
  ws.room = ws.player = null;
  player.ws = null;
  if (leaving && room.phase === 'lobby') room.players = room.players.filter((p) => p !== player);
  if (!room.players.length) rooms.delete(room.code);
  else broadcast(room);
}

const makePlayer = (name) => ({ name, token: crypto.randomUUID(), ws: null, choice: null });
const fail = (ws, text, extra) => send(ws, { type: 'error', text, ...extra });

const actions = {
  create(ws, m) {
    const name = clean(m.name, 16);
    if (!name) return fail(ws, 'Add your name first.');
    if (rooms.size >= MAX_ROOMS) return fail(ws, 'All tables are taken. Try again in a bit.');
    const room = newRoom();
    room.players.push(makePlayer(name));
    mergeSeen(room, m.seen);
    seat(ws, room, room.players[0]);
  },
  join(ws, m) {
    const name = clean(m.name, 16);
    const room = rooms.get(clean(m.code, 4).toUpperCase());
    if (!name) return fail(ws, 'Add your name first.');
    if (!room) return fail(ws, "No room with that code. Check the letters with your partner.");
    const twin = room.players.find((p) => same(p.name, name));
    if (twin) {
      // Same name on an empty seat: they closed the tab and came back.
      if (!online(twin)) return seat(ws, room, twin);
      return fail(ws, 'Your partner is using that name. Try a nickname.');
    }
    if (room.players.length < 2) {
      const p = makePlayer(name);
      room.players.push(p);
      mergeSeen(room, m.seen);
      return seat(ws, room, p);
    }
    const empty = room.players.findIndex((p) => !online(p));
    if (room.phase === 'lobby' && empty >= 0) {
      room.players[empty] = makePlayer(name);
      mergeSeen(room, m.seen);
      return seat(ws, room, room.players[empty]);
    }
    fail(ws, empty >= 0 ? 'To get back into this game, use the same name as before.' : 'That room already has two players.');
  },
  resume(ws, m) {
    const room = rooms.get(clean(m.code, 4));
    const p = room && room.players.find((x) => x.token === m.token);
    if (!p) return send(ws, { type: 'gone' });
    seat(ws, room, p);
  },
  leave(ws) { detach(ws, true); },
  ping(ws) { send(ws, { type: 'pong' }); },
};

// These need a seat in a room. Round numbers make double taps and stale taps harmless.
const inRoom = {
  start(ws, room) {
    if (room.phase !== 'lobby' && room.phase !== 'done') return;
    if (room.players.filter(online).length < 2) return fail(ws, 'You need both players connected.');
    room.history = [];
    room.round = 1;
    deal(room);
    broadcast(room);
  },
  lock(ws, room, m) {
    const me = ws.player;
    if (room.phase !== 'choosing' || m.round !== room.round || m.card !== room.card.id) return;
    if (me.choice !== null || (m.choice !== 0 && m.choice !== 1)) return;
    me.choice = m.choice;
    if (room.players.every((p) => p.choice !== null)) {
      const picks = room.players.map((p) => p.choice);
      room.history.push({ card: room.card, picks, match: picks[0] === picks[1] });
      room.quip = crypto.randomInt(1000);
      room.phase = 'reveal';
    }
    broadcast(room);
  },
  next(ws, room, m) {
    if (room.phase !== 'reveal' || m.round !== room.round) return;
    if (room.round >= ROUNDS) room.phase = 'done';
    else {
      room.round++;
      deal(room);
    }
    broadcast(room);
  },
  mode(ws, room, m) {
    if (!MODES.includes(m.mode) || m.mode === room.mode) return;
    room.mode = m.mode;
    // Swap the card on the table only if nobody has answered it yet, and never a custom one.
    const c = room.card;
    if (room.phase === 'choosing' && !c.custom && !suits(c, m.mode) &&
        room.players.every((p) => p.choice === null)) {
      room.used.delete(c.id);
      deal(room);
    }
    broadcast(room);
  },
  add(ws, room, m) {
    const text = clean(m.text, 120);
    const mode = m.mode === 'take' ? 'take' : 'who';
    const a = clean(m.a, 40);
    const b = clean(m.b, 40);
    if (!text) return fail(ws, 'Write a prompt first.', { form: 'add' });
    if (mode === 'take' && (!a || !b)) return fail(ws, 'Fill in both options.', { form: 'add' });
    if (room.custom.length >= MAX_CUSTOM) return fail(ws, 'This deck is full of custom cards.', { form: 'add' });
    const card = { id: 'c' + room.custom.length, mode, text, custom: ws.player.name };
    if (mode === 'take') Object.assign(card, { a, b });
    room.custom.push(card);
    room.queue.push(card);
    send(ws, { type: 'added' });
    broadcast(room);
  },
};

// ---------- sockets ----------
const wss = new WebSocketServer({ server, maxPayload: 32768 });
wss.on('connection', (ws) => {
  ws.alive = true;
  ws.on('pong', () => (ws.alive = true));
  ws.on('error', () => {});
  ws.on('close', () => detach(ws, false));
  ws.on('message', (raw) => {
    ws.alive = true;
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m.type !== 'string') return;
    if (Object.hasOwn(actions, m.type)) actions[m.type](ws, m);
    else if (Object.hasOwn(inRoom, m.type) && ws.room) inRoom[m.type](ws, ws.room, m);
  });
});

setInterval(() => {
  wss.clients.forEach((ws) => {
    if (!ws.alive) return ws.terminate();
    ws.alive = false;
    ws.ping();
  });
  for (const [code, room] of rooms) {
    if (!room.players.some(online) && Date.now() - room.touched > IDLE_MS) rooms.delete(code);
  }
}, 15000).unref();

const port = process.env.PORT ?? 3000;
server.listen(port, () => console.log(`Couple Sync is on http://localhost:${server.address().port}`));
module.exports = { server };
