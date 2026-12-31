// 15 cards per mode, so a full 10-round game in either single mode never repeats.
// "who" cards are answered with a player's name; "take" cards with option a or b.
const who = [
  'Who takes longer to get ready?',
  'Who fell first? (The other one fell harder.)',
  "Who's most likely to fall asleep on a video call?",
  "Who's most likely to cry at a wedding?",
  "Who's most likely to say “I'm fine” when they are not fine?",
  "Who's most likely to get us lost with the map open?",
  "Who's most likely to steal the blankets?",
  "Who's most likely to adopt a pet without asking?",
  "Who's most likely to win an argument they were wrong about?",
  "Who's most likely to order “just a salad”, then eat the other's fries?",
  "Who's most likely to plan the surprise trip?",
  "Who's most likely to text first in the morning?",
  "Who's most likely to watch the next episode without the other?",
  "Who's most likely to start dancing in the supermarket?",
  "Who gets more dramatic when they're ill?",
];
const take = [
  ['Pineapple on pizza?', 'Essential', 'Crime'],
  ['The perfect reunion date?', 'Fancy night out', 'Sofa, takeaway, no plans'],
  ['Good morning texts or goodnight calls?', 'Good morning texts', 'Goodnight calls'],
  ['Which one says “I love you” louder?', 'A handwritten letter', 'A surprise visit'],
  ['Our dream holiday?', 'Beach and do nothing', 'City and see everything'],
  ['Toilet roll direction?', 'Over', 'Under'],
  ['Sleeping side by side?', 'Cuddle all night', 'Cuddle, then own space'],
  ['Matching couple outfits?', 'Adorable', 'Absolutely not'],
  ['Our future home?', 'Buzzing city flat', 'Quiet house with a garden'],
  ['Would you rather have…', 'A 10-hour video call', '10 surprise voice notes'],
  ['Going to bed angry?', 'Sleep on it', 'Talk it out first'],
  ['Pet names in public?', 'Love it', 'Keep it private'],
  ['First dance song?', 'Slow and romantic', 'Something ridiculous'],
  ['Is a hot dog a sandwich?', 'Obviously yes', 'How dare you'],
  ['Airport reunion style?', 'Running movie hug', 'Cool nod, then melt'],
];
module.exports = [
  ...who.map((text, i) => ({ id: 'w' + i, mode: 'who', text })),
  ...take.map(([text, a, b], i) => ({ id: 't' + i, mode: 'take', text, a, b })),
];
