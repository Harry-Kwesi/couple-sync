# Couple Sync

A real-time card game for two people on two phones. Ten rounds, answer in secret, see if you match.

## Run it

Needs Node 18 or newer.

```bash
npm install
```

```bash
npm start
```

Open http://localhost:3000. To try both sides on one computer, open a second tab and join with the code.
Phones on the same wifi can use `http://<your computer's IP>:3000`.

## Put it online

Playing from two different places needs a public address. `render.yaml` is ready for Render: push this
folder to its own GitHub repository, then in Render choose New > Blueprint and pick the repository.
Any host that runs Node and allows WebSockets works too: start command `npm start`, port from `PORT`.
Run one instance only, because rooms live in that server's memory. A restart or deploy closes open rooms.

## Change the cards

Edit `prompts.js`, one card per line. A `# flirty` or `# silly` line sets the mood
for the cards below it. Each phone remembers the cards it has seen, so new rooms deal unseen
cards first and then the ones seen longest ago.

## Test

```bash
npm test
```
