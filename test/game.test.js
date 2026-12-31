process.env.PORT = 0;
const test = require('node:test');
const assert = require('node:assert');
const WebSocket = require('ws');
const { server } = require('../server');

const sockets = [];
async function client() {
  if (!server.listening) await new Promise((r) => server.once('listening', r));
  const ws = new WebSocket(`ws://localhost:${server.address().port}`);
  sockets.push(ws);
  const c = { log: [], ws, send: (m) => ws.send(JSON.stringify(m)) };
  ws.on('message', (d) => c.log.push(JSON.parse(d)));
  c.last = (type = 'state') => c.log.filter((m) => m.type === type).at(-1);
  // Messages are ordered, so a pong means everything sent before it was handled.
  c.sync = async () => {
    const n = c.log.filter((m) => m.type === 'pong').length;
    c.send({ type: 'ping' });
    while (c.log.filter((m) => m.type === 'pong').length === n) await new Promise((r) => setTimeout(r, 2));
  };
  await new Promise((r) => ws.on('open', r));
  return c;
}
async function pair() {
  const a = await client(), b = await client();
  a.send({ type: 'create', name: 'Sam' });
  await a.sync();
  const code = a.last().code;
  b.send({ type: 'join', name: 'Alex', code: code.toLowerCase() });
  await b.sync(); await a.sync();
  return { a, b, code, both: async () => { await a.sync(); await b.sync(); await a.sync(); } };
}
const lock = (c, choice) => c.send({ type: 'lock', choice, round: c.last().round, card: c.last().card.id });
test.after(() => { sockets.forEach((s) => s.terminate()); server.close(); });

test('ten rounds, secrecy, scoring, no repeats, rematch', async () => {
  const { a, b, code, both } = await pair();
  assert.match(code, /^[A-Z]{4}$/);
  a.send({ type: 'mode', mode: 'who' });
  a.send({ type: 'start' });
  await both();
  const seen = new Set();
  for (let r = 1; r <= 10; r++) {
    assert.equal(b.last().round, r);
    assert.equal(b.last().card.mode, 'who');
    seen.add(b.last().card.id);
    lock(a, 0);
    await both();
    assert.equal(b.last().phase, 'choosing');
    assert.deepEqual([b.last().players[0].locked, b.last().players[0].choice], [true, null]);
    lock(b, r <= 7 ? 0 : 1);
    await both();
    assert.equal(a.last().phase, 'reveal');
    assert.deepEqual(a.last().players.map((p) => p.choice), [0, r <= 7 ? 0 : 1]);
    a.send({ type: 'next', round: r });
    b.send({ type: 'next', round: r }); // both tapping must not skip a round
    await both();
  }
  assert.equal(seen.size, 10);
  assert.deepEqual([a.last().phase, a.last().matches, a.last().played], ['done', 7, 10]);
  b.send({ type: 'start' });
  await both();
  assert.deepEqual([a.last().phase, a.last().round, a.last().played], ['choosing', 1, 0]);
});

test('custom cards come up next; mode never swaps an answered card', async () => {
  const { a, b, both } = await pair();
  a.send({ type: 'mode', mode: 'who' });
  a.send({ type: 'start' });
  await both();
  a.send({ type: 'mode', mode: 'take' });
  await both();
  assert.equal(a.last().card.mode, 'take');
  lock(a, 1);
  await both();
  const id = a.last().card.id;
  b.send({ type: 'mode', mode: 'who' });
  b.send({ type: 'add', mode: 'take', text: 'Tea?', a: 'Yes' });
  b.send({ type: 'add', mode: 'take', text: 'Tea?', a: 'Yes', b: 'No' });
  await both();
  assert.equal(a.last().card.id, id);
  assert.equal(b.last('error').form, 'add');
  lock(b, 1);
  await both();
  a.send({ type: 'next', round: 1 });
  await both();
  assert.deepEqual([a.last().card.text, a.last().card.custom], ['Tea?', 'Alex']);
});

test('joining rules and rejoining mid-game', async () => {
  const { a, b, code, both } = await pair();
  const c = await client();
  c.send({ type: 'join', name: 'Kim', code });
  c.send({ type: 'join', name: 'Kim', code: 'AAAA' });
  c.send({ type: 'start' });
  await c.sync();
  assert.equal(c.log.filter((m) => m.type === 'error').length, 2);
  a.send({ type: 'start' });
  await both();
  lock(b, 1);
  await both();
  b.ws.close();
  while (a.last().players[1].online) await new Promise((r) => setTimeout(r, 5));
  c.send({ type: 'join', name: 'Kim', code });
  await c.sync();
  assert.equal(c.last(), undefined);
  c.send({ type: 'resume', code, token: b.last('joined').token });
  await c.sync();
  assert.deepEqual([c.last().you, c.last().players[1].choice], [1, 1]);
  lock(a, 1);
  await a.sync(); await c.sync();
  assert.equal(c.last().phase, 'reveal');
});

test('the deck is well formed', () => {
  const deck = require('../prompts');
  assert.equal(new Set(deck.map((c) => c.id)).size, deck.length);
  assert.equal(new Set(deck.map((c) => c.text.toLowerCase())).size, deck.length);
  for (const c of deck) {
    assert.ok(c.text.length <= 120, c.text);
    if (c.mode === 'take') assert.ok(c.a && c.b && c.a !== c.b && c.a.length <= 40 && c.b.length <= 40, c.text);
    else assert.ok(c.text.startsWith('Who') && !c.text.includes('|'), c.text);
  }
  for (const vibe of ['flirty', 'silly']) assert.ok(deck.filter((c) => c.vibe === vibe).length >= 10);
  assert.deepEqual([...new Set(deck.map((c) => c.vibe))].sort(), ['everyday', 'flirty', 'silly']);
  console.log('flirty', deck.filter((c) => c.vibe === 'flirty').length, 'silly', deck.filter((c) => c.vibe === 'silly').length);
  console.log('cards:', deck.filter((c) => c.mode === 'who').length, 'who,', deck.filter((c) => c.mode === 'take').length, 'take');
});

test('a new room avoids cards either phone has seen, then reuses the oldest', async () => {
  const who = require('../prompts').filter((c) => c.mode === 'who').map((c) => c.id);
  const deal = async (seenA, seenB) => {
    const a = await client(), b = await client();
    a.send({ type: 'create', name: 'Sam', seen: seenA });
    await a.sync();
    b.send({ type: 'join', name: 'Alex', code: a.last().code, seen: seenB });
    await b.sync();
    a.send({ type: 'mode', mode: 'who' });
    a.send({ type: 'start' });
    await a.sync();
    return a.last().card.id;
  };
  assert.equal(await deal(who.slice(0, 50), who.slice(50, -1)), who.at(-1));
  for (let i = 0; i < 5; i++) assert.ok(who.indexOf(await deal(who, ['junk', 7, null])) < Math.ceil(who.length / 4));
  await deal('nonsense', { a: 1 });
});

test('flirty and silly modes deal only their own cards', async () => {
  const { a, b, both } = await pair();
  a.send({ type: 'mode', mode: 'flirty' });
  a.send({ type: 'start' });
  await both();
  for (let r = 1; r <= 10; r++) {
    const vibe = r <= 5 ? 'flirty' : 'silly';
    if (r === 6) { b.send({ type: 'mode', mode: 'silly' }); await both(); }
    assert.equal(a.last().card.vibe, vibe);
    lock(a, 0); lock(b, 0);
    await both();
    a.send({ type: 'next', round: r });
    await both();
  }
  assert.equal(a.last().phase, 'done');
});
