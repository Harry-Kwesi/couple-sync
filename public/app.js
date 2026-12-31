{
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app'), dialog = $('#add');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const store = (kind) => ({
  get(k) { try { return window[kind].getItem(k); } catch { return null; } },
  set(k, v) { try { v === null ? window[kind].removeItem(k) : window[kind].setItem(k, v); } catch {} },
});
const tab = store('sessionStorage'), saved = store('localStorage');

const MODES = [['mix', 'Mix'], ['who', 'Most likely'], ['take', 'Hot takes'], ['flirty', 'Flirty'], ['silly', 'Silly']];
const YES = ['Same brain, two phones.', 'You two rehearsed this.', 'Distance? What distance?', 'Telepathy confirmed.', 'Kiss the screen. Go on.'];
const NO = ['Someone is sleeping on the sofa.', 'Discuss. Calmly.', 'One of you is wrong, and you both know who.', 'Bold of you to disagree on record.', 'This will come up again at dinner.'];
const RANKS = [[90, 'Basically one person'], [70, 'Dangerously in sync'], [50, 'Opposites, attracting nicely'], [30, 'Keeping it spicy'], [0, 'Beautiful, loving chaos']];

// The two mascots: player 0 is a coral cat, player 1 a golden bear.
function mascot(i, mood = 'calm') {
  const [fur, dark, light] = i ? ['#e9a21b', '#a86a05', '#ffe7ab'] : ['#e84f42', '#a82a20', '#ffd3cb'];
  const ears = i
    ? `<circle cx="29" cy="32" r="15" fill="${fur}"/><circle cx="91" cy="32" r="15" fill="${fur}"/><circle cx="29" cy="32" r="7" fill="${light}"/><circle cx="91" cy="32" r="7" fill="${light}"/>`
    : `<path d="M18 58 21 15Q22 9 28 13L54 32ZM102 58 99 15Q98 9 92 13L66 32Z" fill="${fur}"/><path d="M26 40 28 22 42 32ZM94 40 92 22 78 32Z" fill="${light}"/>`;
  const eyes = {
    calm: '<circle cx="43" cy="62" r="5.5"/><circle cx="77" cy="62" r="5.5"/><circle cx="45" cy="60" r="1.8" fill="#fff"/><circle cx="79" cy="60" r="1.8" fill="#fff"/>',
    happy: '<path d="M35 64q8-11 16 0M69 64q8-11 16 0" class="s"/>',
    cross: '<path d="M34 51l17 7M86 51l-17 7" class="s"/><circle cx="44" cy="65" r="5"/><circle cx="76" cy="65" r="5"/>',
  }[mood];
  const mouth = {
    calm: '<path d="M52 82q4 5 8 0q4 5 8 0" class="s"/>',
    happy: '<path d="M49 80h22q-1 15-11 15t-11-15z"/><path d="M54 91q6-5 12 0-2 4-6 4t-6-4z" fill="#ff8f86"/>',
    cross: '<path d="M51 88q9-9 18 0" class="s"/>',
  }[mood];
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><style>.s{fill:none;stroke:#2b1512;stroke-width:4;stroke-linecap:round}</style>${ears}
    <ellipse cx="60" cy="68" rx="46" ry="42" fill="${fur}"/><path d="M104 56a46 42 0 0 1-84 32q48 18 84-32z" fill="${dark}" opacity=".28"/>
    <ellipse cx="60" cy="82" rx="22" ry="17" fill="${light}"/><circle cx="28" cy="78" r="7" fill="${light}" opacity=".7"/><circle cx="92" cy="78" r="7" fill="${light}" opacity=".7"/>
    <g fill="#2b1512">${eyes}<path d="M54 73h12q-1 6-6 6t-6-6z"/>${mouth}</g></svg>`;
}

// Cards this phone has seen, oldest first, so new rooms can avoid them.
const seenCards = () => { try { const s = JSON.parse(saved.get('cs-seen')); return Array.isArray(s) ? s : []; } catch { return []; } };
function remember(card) {
  if (card.custom) return;
  saved.set('cs-seen', JSON.stringify([...seenCards().filter((id) => id !== card.id), card.id].slice(-1000)));
}

// ---------- connection ----------
let ws, state = null, retry = 0, retryTimer, lastSeen = 0, pending = null;
const session = () => { try { return JSON.parse(tab.get('cs')); } catch { return null; } };

function connect() {
  clearTimeout(retryTimer);
  const sock = ws = new WebSocket(location.origin.replace(/^http/, 'ws'));
  sock.onopen = () => {
    if (sock !== ws) return;
    retry = 0;
    lastSeen = Date.now();
    $('#offline').hidden = true;
    const s = session();
    if (s) sock.send(JSON.stringify({ type: 'resume', ...s }));
    else if (pending) sock.send(JSON.stringify(pending));
    pending = null;
  };
  sock.onmessage = (e) => { if (sock === ws) { lastSeen = Date.now(); receive(JSON.parse(e.data)); } };
  sock.onclose = () => {
    if (sock !== ws) return;
    $('#offline').hidden = false;
    retryTimer = setTimeout(connect, Math.min(8000, 500 * 2 ** retry++));
  };
}
function send(msg) {
  if (ws.readyState === 1) return ws.send(JSON.stringify(msg));
  // Create/join taps wait for the socket; in-game taps are simply tried again by the player.
  if (msg.type === 'create' || msg.type === 'join') pending = msg;
  else toast('Reconnecting. Try again in a second.');
}
// Phones freeze sockets in the background, so check on a timer and on return.
function check() {
  if (ws.readyState === 1) {
    if (Date.now() - lastSeen > 45000) { const old = ws; connect(); old.close(); }
    else ws.send('{"type":"ping"}');
  } else if (ws.readyState > 1) connect();
}
setInterval(check, 20000);
document.addEventListener('visibilitychange', () => document.hidden || check());

function receive(m) {
  if (m.type === 'joined') {
    tab.set('cs', JSON.stringify({ code: m.code, token: m.token }));
    history.replaceState(null, '', '?room=' + m.code);
  } else if (m.type === 'state') {
    state = m;
    render();
  } else if (m.type === 'error') {
    const el = m.form === 'add' ? $('#add-error') : $('#form-error');
    el ? (el.textContent = m.text) : toast(m.text);
  } else if (m.type === 'added') {
    dialog.close();
    $('#add-form').reset();
    syncKind();
    toast('Card added to the deck.');
  } else if (m.type === 'gone') {
    goHome();
    toast('That room has closed. Start a new one.');
  } else if (m.type === 'replaced') {
    goHome();
    toast('You opened this game somewhere else.');
  }
}
function goHome() {
  tab.set('cs', null);
  state = null;
  shown = '';
  pick = null;
  dialog.close();
  $('#confetti').innerHTML = '';
  history.replaceState(null, '', location.pathname);
  home();
}

// ---------- screens ----------
let shown = '', pick = null, toastTimer;
function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
}

function home(form, code = '') {
  app.className = 'home';
  const name = esc(saved.get('cs-name') || '');
  const nameField = `<label for="name">Your name</label><input id="name" maxlength="16" autocomplete="nickname" value="${name}">`;
  app.innerHTML = `<div class="fan"><div>${mascot(0, 'happy')}</div><div>${mascot(1, 'happy')}</div></div>
    <h1>Couple Sync</h1>` + (!form
    ? `<p>Ten cards, two phones. Answer in secret, then find out if you match.</p>
       <div class="stack"><button class="go" data-do="show-create">Create room</button><button data-do="show-join">Join room</button></div>`
    : `<div class="panel"><form id="${form}">
        ${form === 'join' ? `<label for="code">Room code</label><input id="code" class="code-in" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(code)}">` : ''}
        ${nameField}<p class="error" id="form-error" role="alert"></p>
        <button class="go">${form === 'join' ? 'Join room' : 'Create room'}</button>
        <button type="button" class="link" data-do="back">Back</button></form></div>`);
  if (form) $(form === 'join' && !code ? '#code' : '#name').focus();
}

const inviteUrl = () => `${location.origin}/?room=${state.code}`;
const partner = () => state.players[1 - state.you];
const answer = (card, c) => (card.mode === 'who' ? state.players[c].name : c ? card.b : card.a);
const modeToggle = () => `<div class="seg" role="radiogroup" aria-label="Which cards to play">${MODES.map(([v, t]) =>
  `<label><input type="radio" name="mode" value="${v}"><span>${t}</span></label>`).join('')}</div>`;
const foot = '<div class="foot"><button class="link" data-do="add">Add a card</button><button class="link" data-do="leave">Leave</button></div>';
const promptCard = (mini) => {
  const c = state.card;
  return `<section class="prompt ${mini ? 'mini' : ''}"><small>${c.custom ? `Written by ${esc(c.custom)}` : c.mode === 'who' ? 'Most likely to' : 'Hot take'}</small><h2>${esc(c.text)}</h2></section>`;
};
const scoreboard = () => `<header class="top"><div><small>Sync</small><div class="big" id="pct"></div></div><small id="tally"></small><div class="bar"><i id="fill"></i></div></header>`;

const screens = {
  lobby() {
    const s = state.players.map((p, i) => `<div class="seat c${i} ${p.online ? '' : 'off'}">${mascot(i, p.online ? 'happy' : 'calm')}<b>${esc(p.name)}</b>${p.online ? (i === state.you ? 'You' : 'Connected') : 'Offline'}</div>`);
    if (s.length < 2) s.push('<div class="seat empty"><span>Waiting for<br>your partner<span class="dots"></span></span></div>');
    const ready = state.players.filter((p) => p.online).length === 2;
    return `<h1 style="font-size:36px;text-align:center">${ready ? 'You’re both here' : 'Invite your partner'}</h1><div class="seats">${s.join('')}</div>
      <section class="panel stack"><div><p style="text-align:center">Room code</p><div class="code">${state.code}</div><p class="url" id="url">${esc(inviteUrl())}</p></div>
      <div class="row"><button class="go" data-do="copy">Copy link</button>${navigator.share ? '<button class="go" data-do="share">Share</button>' : ''}</div></section>
      ${modeToggle()}<button class="go" data-do="start" ${ready ? '' : 'disabled'}>${ready ? 'Start game' : 'Waiting for both players'}</button>${foot}`;
  },
  choosing() {
    const c = state.card;
    const opts = [0, 1].map((i) => `<button class="pick c${i}" data-pick="${i}" aria-pressed="false">${c.mode === 'who' ? mascot(i) : ''}<span>${esc(answer(c, i))}</span></button>`);
    return `${scoreboard()}${modeToggle()}${promptCard()}<div class="picks">${opts.join('')}</div>
      <button class="go" data-do="lock" disabled>Lock in</button><p class="status" id="status" role="status"></p>${foot}`;
  },
  reveal() {
    const yes = state.players[0].choice === state.players[1].choice;
    const quips = yes ? YES : NO;
    const cards = state.players.map((p, i) => `<div class="flip"><div class="face c${i}">${mascot(i, yes ? 'happy' : 'cross')}<span>${esc(p.name)} said</span><b>${esc(answer(state.card, p.choice))}</b></div><div class="face back"></div></div>`);
    return `${scoreboard()}${modeToggle()}${promptCard(true)}<div class="flips">${cards.join('')}</div>
      <div class="badge ${yes ? 'yes' : 'no'}" role="status"><div class="big">${yes ? 'MATCH! +1 Point' : 'MISMATCH!'}</div><p>${quips[state.quip % quips.length]}</p></div>
      <button class="go late" data-do="next">${state.round === state.rounds ? 'See our result' : 'Next round'}</button><p class="status" id="status" role="status"></p>${foot}`;
  },
  done() {
    const pct = percent();
    return `<section class="final"><div class="duo">${mascot(0, 'happy')}${mascot(1, 'happy')}</div><div class="huge">${pct}%</div>
      <h1>${RANKS.find(([min]) => pct >= min)[1]}</h1><p>${state.matches} of ${state.played} answers matched</p></section>
      <button class="go" data-do="start">Play again</button><p class="status" id="status" role="status"></p>
      <section class="panel"><ul class="recap">${state.history.map((h) => `<li><b>${esc(h.card.text)}</b>${h.match
        ? `Match: ${esc(answer(h.card, h.picks[0]))}`
        : `<em>${state.players.map((p, i) => `${esc(p.name)}: ${esc(answer(h.card, h.picks[i]))}`).join(' / ')}</em>`}</li>`).join('')}</ul></section>
      ${modeToggle()}${foot}`;
  },
};
const percent = () => (state.played ? Math.round((state.matches / state.played) * 100) : 0);

function render() {
  const lobbyKey = state.phase === 'lobby' ? JSON.stringify(state.players) : '';
  const key = [state.phase, state.round, state.card?.id, lobbyKey].join('|');
  if (key !== shown) {
    // Rebuild only when the screen really changes, so small updates never replay animations.
    if (state.phase === 'choosing') { pick = null; remember(state.card); }
    const before = shown;
    shown = key;
    app.className = state.phase;
    app.innerHTML = screens[state.phase]();
    if (!before.startsWith('lobby') || state.phase !== 'lobby') scrollTo(0, 0);
    if (state.phase === 'reveal') {
      const yes = state.players[0].choice === state.players[1].choice;
      // Hold the old score until the cards have turned over.
      const quiet = matchMedia('(prefers-reduced-motion:reduce)').matches;
      score(state.matches - yes, state.played - 1);
      setTimeout(() => { if (shown === key) { score(state.matches, state.played); if (yes && !quiet) confetti(); } }, quiet ? 0 : 1300);
    } else score(state.matches, state.played);
  }
  patch();
}
function score(matches, played) {
  if (!$('#pct')) return;
  const pct = played ? Math.round((matches / played) * 100) : 0;
  $('#pct').textContent = played ? pct + '%' : 'Let’s see';
  $('#fill').style.width = pct + '%';
  $('#tally').textContent = `Round ${state.round} of ${state.rounds}, ${matches} ${matches === 1 ? 'point' : 'points'}`;
}
function patch() {
  const mode = $(`#app input[value="${state.mode}"]`);
  if (mode) mode.checked = true;
  const status = $('#status'), them = partner();
  const away = them && !them.online ? `${them.name} is offline. They can rejoin with code ${state.code}.` : '';
  if (state.phase === 'choosing') {
    const me = state.players[state.you];
    if (me.locked) pick = me.choice;
    $('.picks').classList.toggle('locked', me.locked);
    document.querySelectorAll('.pick').forEach((b) => {
      b.disabled = me.locked;
      b.setAttribute('aria-pressed', String(+b.dataset.pick === pick));
    });
    const lock = $('[data-do=lock]');
    lock.disabled = me.locked || pick === null;
    lock.textContent = me.locked ? 'Locked in' : 'Lock in';
    const waiting = me.locked && !away;
    status.classList.toggle('dots', waiting);
    const text = away || (waiting ? `Waiting for ${them.name}` : them.locked ? `${them.name} has locked in. Your turn.` : 'Pick your answer in secret.');
    if (status.textContent !== text) status.textContent = text;
  } else if (status) {
    status.textContent = away;
    if (state.phase === 'done') $('[data-do=start]').disabled = !!away;
  }
}
function confetti() {
  const box = $('#confetti'), colors = ['#ff6f61', '#ffc93c', '#fffdf8', '#7fd6cf', '#bfe3ff'];
  box.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${colors[i % 5]};--x:${Math.random() * 160 - 80}px;--s:${Math.random() * 1400 - 700}deg;animation-duration:${1.8 + Math.random() * 1.8}s;animation-delay:${Math.random() * 0.4}s"></i>`).join('');
  setTimeout(() => (box.innerHTML = ''), 4200);
}

// ---------- input ----------
async function copyLink() {
  const url = inviteUrl();
  try {
    await navigator.clipboard.writeText(url);
    toast('Link copied. Send it to your partner.');
  } catch {
    // Plain http (e.g. home wifi testing) has no clipboard API.
    getSelection().selectAllChildren($('#url'));
    toast(document.execCommand('copy') ? 'Link copied. Send it to your partner.' : 'Link selected. Copy it from here.');
  }
}
const does = {
  'show-create': () => home('create'),
  'show-join': () => home('join'),
  back: () => home(),
  copy: copyLink,
  share: () => navigator.share({ title: 'Couple Sync', text: `Come play with me! Room code: ${state.code}`, url: inviteUrl() }).catch(() => {}),
  start: () => send({ type: 'start' }),
  lock: () => send({ type: 'lock', round: state.round, card: state.card.id, choice: pick }),
  next: () => send({ type: 'next', round: state.round }),
  add: () => { $('#add-error').textContent = ''; dialog.showModal(); },
  leave: () => { send({ type: 'leave' }); goHome(); },
};
app.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.pick) { pick = +b.dataset.pick; patch(); }
  else if (b.dataset.do) does[b.dataset.do]();
});
app.addEventListener('change', (e) => { if (e.target.name === 'mode') send({ type: 'mode', mode: e.target.value }); });
app.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#name').value.trim(), code = $('#code')?.value.trim().toUpperCase();
  const problem = code !== undefined && code.length !== 4 ? 'The room code has 4 letters.' : !name ? 'Add your name first.' : '';
  $('#form-error').textContent = problem;
  if (problem) return;
  saved.set('cs-name', name);
  send({ type: e.target.id, name, code, seen: seenCards() });
});
function syncKind() { $('#add-options').hidden = $('#add-form').kind.value !== 'take'; }
$('#add-form').addEventListener('change', syncKind);
$('#add-form').addEventListener('submit', (e) => {
  e.preventDefault();
  send({ type: 'add', mode: e.target.kind.value, text: $('#add-text').value, a: $('#add-a').value, b: $('#add-b').value });
});
$('#add-cancel').onclick = () => dialog.close();

const invited = (new URLSearchParams(location.search).get('room') || '').toUpperCase().slice(0, 4);
if (!session()) invited ? home('join', invited) : home();
connect();
}
