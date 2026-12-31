// The deck. "who" cards are answered with a player's name, one card per line.
// "take" cards are: question | option A | option B.
// A line like "# flirty" or "# silly" sets the mood for the cards below it, until the next # line.
// Card ids come from the text, so you can add, remove or reorder lines freely.
// Editing a card's wording makes it a new card to players who have already seen it.
const crypto = require('crypto');

const WHO = `
Who takes longer to get ready?
Who fell first? (The other one fell harder.)
Who's most likely to fall asleep on a video call?
Who's most likely to cry at a wedding?
Who's most likely to say “I'm fine” when they are not fine?
Who's most likely to get us lost with the map open?
Who's most likely to steal the blankets?
Who's most likely to adopt a pet without asking?
Who's most likely to win an argument they were wrong about?
Who's most likely to order “just a salad”, then eat the other's fries?
Who's most likely to plan the surprise trip?
Who's most likely to text first in the morning?
Who's most likely to watch the next episode without the other?
Who's most likely to start dancing in the supermarket?
Who gets more dramatic when they're ill?

Who made the first move?
Who was more nervous on our first date?
Who said “I love you” first?
Who knew this was serious first?
Who remembers more about the day we met?
Who told their friends about us first?
Who did more online detective work before our first date?
Who had the bigger crush at the start?
Who is better at remembering our important dates?
Who still has screenshots of our early messages?
Who was harder to impress?
Who tells the story of how we met better?
Who exaggerates the story of how we met?
Who has changed more since we got together?
Who would win a quiz about our relationship?

Who misses the other more on a random Tuesday?
Who cries more at the airport?
Who counts down the days to the next visit?
Who is worse at hanging up the phone?
Who does time zone maths wrong more often?
Who would turn up unannounced just to surprise the other?
Who overpacks for a visit?
Who sends more photos of nothing in particular?
Who has stolen more of the other's clothes?
Who falls asleep first on a late-night call?
Who replies in three seconds, then vanishes for three hours?
Who sends a seven-minute voice note about nothing?
Who has the worse wifi excuses?
Who carries the phone around the house during a video call?
Who would struggle more with a full day of no texting?
Who sends the first good morning and the last goodnight?
Who sends more hearts?
Who rereads old messages when they miss the other?
Who is more likely to book a flight at 2am?
Who gets more excited about a parcel from the other?

Who is the better cook?
Who could burn cereal?
Who eats the last slice without asking?
Who says “I'm not hungry”, then finishes the plate?
Who takes an hour to choose from the menu?
Who always orders the same thing?
Who would happily eat breakfast for dinner?
Who has the stranger snack combinations?
Who leaves one sip of milk in the carton?
Who handles spicy food better?
Who gets grumpier when hungry?
Who would try the weirdest dish on the menu?
Who is more likely to order dessert first?
Who photographs the food before anyone can eat?
Who follows a recipe exactly?
Who uses every pan in the kitchen for one meal?
Who needs coffee before they can be spoken to?
Who hides the good snacks?

Who is messier?
Who has the “clothes chair”?
Who would leave dishes “to soak” for three days?
Who will be in charge of killing spiders?
Who controls the thermostat?
Who controls the TV remote?
Who spends longer in the shower?
Who uses up all the hot water?
Who is better at fixing things around the house?
Who would assemble furniture without reading the instructions?
Who has parts left over after building the furniture?
Who would buy one more cushion we don't need?
Who kills every houseplant?
Who gives the houseplants names?
Who hits snooze more times?
Who takes up more of the bed?
Who talks in their sleep?
Who snores, and denies it?
Who wakes up in a better mood?
Who is the bigger night owl?
Who always has cold feet, and puts them on the other?
Who would get up to check a strange noise at night?
Who loses their keys more?
Who forgets why they walked into the room?

Who is more stubborn?
Who apologises first?
Who is better at the silent treatment?
Who brings up something from two years ago?
Who starts laughing in the middle of an argument?
Who says “whatever you want” but does not mean it?
Who gives the better apology hug?
Who is more easily annoyed by loud chewing?
Who can't hide it when they're annoyed?
Who has to have the last word?
Who is the better listener?
Who gives better advice?
Who is more likely to say “I told you so”?
Who holds a grudge against a fictional character?
Who is calmer in a crisis?
Who overthinks a text that just says “ok”?

Who is more romantic?
Who gives the better hugs?
Who is the bigger cuddler?
Who gives better gifts?
Who is worse at keeping a gift secret?
Who leaves the sweet little notes?
Who flirts better?
Who blushes more easily?
Who is more likely to write a poem?
Who gives cheesier compliments?
Who is more likely to stare at the other while they're not looking?
Who is more likely to kiss the other in public?
Who has the better smile?
Who has the more contagious laugh?
Who is more photogenic?
Who is better at taking photos of the other?
Who is the little spoon?
Who falls for puppy eyes every single time?
Who is more likely to plan a candlelit dinner?
Who is more protective?

Who is the better driver?
Who sings louder in the car?
Who is the worse passenger-seat driver?
Who would miss the flight?
Who gets to the airport four hours early?
Who makes a spreadsheet for the holiday?
Who packs ten outfits for a weekend?
Who forgets the toothbrush every time?
Who makes friends with strangers on a trip?
Who would get sunburnt on day one?
Who would jump out of a plane first?
Who naps through the sightseeing?
Who would try to speak the local language first?
Who buys the most fridge magnets?
Who would be better at camping?
Who would last longer on a desert island?

# silly
Who would survive longer in a zombie apocalypse?
Who would accidentally join a cult for the free snacks?
Who would become famous by accident?
Who would go viral for something embarrassing?
Who would win a reality show?
Who would be kicked off a reality show first?
Who would spend a lottery win fastest?
Who would trip over absolutely nothing?
Who would laugh at the worst possible moment?
Who would wave back at someone who wasn't waving at them?
Who would talk their way out of a parking ticket?
Who would get arrested for something ridiculous?
Who would accidentally send a text to the person it's about?
Who would make the better spy?
Who would tell the secret within an hour?
Who would befriend the ghost in a haunted house?
Who would hide first during a scary film?
Who would bet on themselves and lose?
Who would start a business from a joke?
Who would argue with a parrot?
Who would be the villain in a film?
Who would win in a pillow fight?
Who would win in a staring contest?
Who would win at arm wrestling?
Who would win a dance battle?
Who would sing karaoke without being asked?
Who would forget the words to their favourite song?

# everyday
Who is on their phone more?
Who has more unread emails?
Who has more tabs open right now?
Who lets their battery drop to 1%?
Who falls for more things advertised online?
Who sends more memes?
Who takes longer to pick a film than to watch it?
Who asks questions all the way through the film?
Who guesses the plot twist first?
Who spoils the ending?
Who is more competitive at board games?
Who would flip the board?
Who cheats at cards, just a little?
Who has the better music taste?
Who has the more embarrassing playlist?
Who has the better sense of style?
Who spends more on things they don't need?
Who is better at saving money?
Who is more likely to say “it was on sale”?
Who is more superstitious?
Who checks their horoscope and believes it?

Who was the naughtier child?
Who was the teacher's favourite?
Who has the most embarrassing childhood photos?
Who is closer to being their mum or dad already?
Who impresses the other's family more?
Who is the life of the party?
Who wants to leave the party first?
Who takes forty minutes to say goodbye?
Who has the better memory?
Who is the bigger baby about needles?
Who works too hard?
Who gives the best pep talks?
Who believes in the other more than they believe in themselves?

Who will be the stricter parent or pet parent?
Who will let the dog sleep on the bed?
Who will cry more at our big milestones?
Who will want to redecorate every year?
Who will be the cooler old person?
Who will still be dancing at eighty?
Who will tell the same story over and over when we're old?
Who will end up with more hobbies in retirement?
Who will plan our anniversaries ten years from now?
Who got luckier? (Careful.)

# flirty
Who is the bigger flirt?
Who is the bigger tease?
Who has the better “come here” look?
Who has the more dangerous smile?
Who goes weak at the knees first?
Who loses their train of thought when the other walks in?
Who is more likely to pull the other in by the collar?
Who is more likely to turn a quick kiss into a long one?
Who would break first in a “no kissing” challenge?
Who is the better kisser? (Choose wisely.)
Who leaned in first for our first kiss?
Who gives the best neck kisses?
Who gives the better massages?
Who asks for a massage, then never returns the favour?
Who has the better bedroom voice?
Who looks better just out of the shower?
Who looks better in the other's shirt?
Who looks better half asleep with messy hair?
Who checks the other out more?
Who gets caught staring more often?
Who sends the riskier texts?
Who has to hide their phone screen in public because of the other?
Who gets flustered by one well-timed wink?
Who would make the other blush in front of their family?
Who whispers something cheeky at the worst possible time?
Who is more likely to start a game of footsie under the table?
Who says “five more minutes” in bed and doesn't mean sleeping?
Who is harder to get out of bed when we're together?
Who would cancel our dinner booking to stay in?
Who takes longer to say goodnight at the door?
Who dresses up just to get a reaction?
Who pretends not to notice when they're being flirted with?
Who has the better chat-up lines?
Who would fall for the other's worst chat-up line anyway?
Who gets jealous, but makes it cute?
Who is more ticklish?
Who would win at strip poker?
Who misses the other's kisses more right now?
Who is thinking about our next reunion in more detail?
Who is looking especially good today?
Who is making the first move next time we meet?

# silly
Who would lose a fight with a goose?
Who would get stuck in a children's slide?
Who would get their head stuck in a fence?
Who would apologise to a chair after bumping into it?
Who would push a door marked “pull” three times?
Who would walk into a glass door with full confidence?
Who would be outsmarted by a toddler?
Who would lose an argument with a satnav?
Who would try to pay with a library card?
Who would put their phone in the fridge and the milk in their pocket?
Who would look for their glasses while wearing them?
Who would name a pet something like Kevin?
Who would throw a birthday party for the pet?
Who would have a full conversation with a pigeon?
Who would bring a raccoon home and call it a cat?
Who would ride a shopping trolley across the car park?
Who would eat something off the floor and shout “five-second rule”?
Who would eat dog food for ten pounds?
Who would win a hot dog eating contest?
Who would cry over a cartoon fish?
Who would clap for themselves after parallel parking?
Who would practise an award speech in the shower?
Who would narrate their own life like a nature documentary?
Who would do an accent all day and refuse to stop?
Who would laugh so hard that a drink comes out of their nose?
Who would laugh at their own joke before finishing it?
Who would blame a fart on the dog, even with no dog?
Who has the most ridiculous sneeze?
Who has the worst dance move, and is proudest of it?
Who makes the weirdest noises for no reason?
Who would survive one day as a medieval peasant?
Who would be the first one voted off a pirate ship?
Who would be a terrible getaway driver?
Who would accidentally become mayor?
Who would trust a wizard they just met?
Who would touch the big red button marked “do not touch”?
Who would fall for “your shoelace is undone” twice in a row?
Who would wear pyjamas to an important meeting?
Who would get banned from a buffet?
Who would be more smug as a cat?
Who would make the better potato?
Who is secretly three ducks in a coat?
`;

const TAKE = `
Pineapple on pizza? | Essential | Crime
The perfect reunion date? | Fancy night out | Sofa, takeaway, no plans
Good morning texts or goodnight calls? | Good morning texts | Goodnight calls
Which one says “I love you” louder? | A handwritten letter | A surprise visit
Our dream holiday? | Beach and do nothing | City and see everything
Toilet roll direction? | Over | Under
Sleeping side by side? | Cuddle all night | Cuddle, then own space
Matching couple outfits? | Adorable | Absolutely not
Our future home? | Buzzing city flat | Quiet house with a garden
Would you rather have… | A 10-hour video call | 10 surprise voice notes
Going to bed angry? | Sleep on it | Talk it out first
Pet names in public? | Love it | Keep it private
First dance song? | Slow and romantic | Something ridiculous
Is a hot dog a sandwich? | Obviously yes | How dare you
Airport reunion style? | Running movie hug | Cool nod, then melt

Cereal: what goes in first? | Cereal | Milk
Best part of a pizza? | The crust | The middle
Ketchup lives in the… | Fridge | Cupboard
Chips or fries should be… | Crispy and thin | Thick and fluffy
Breakfast? | Sweet | Savoury
Tea or coffee? | Tea | Coffee
Ice cream comes in a… | Cone | Cup
Chocolate belongs in the fridge? | Yes, cold and snappy | No, room temperature
Popcorn? | Sweet | Salty
Celebrating big news? | Fancy dinner | A mountain of snacks
Eggs? | Runny | Cooked all the way
Sharing dessert? | Two spoons, one plate | Get your own
Raisins in cookies? | Delicious | A betrayal
Pasta shape? | Long and twirly | Short and scoopable
Crunchy or smooth peanut butter? | Crunchy | Smooth
Mint chocolate? | Heaven | Toothpaste
Spicy food? | Make me sweat | Mild, please
Cooking together? | Romantic teamwork | One cook, one taster
Sunday lunch? | Home-cooked feast | Long lazy brunch out
Leftover pizza? | Cold from the box | Reheated properly
Sauce goes… | All over the food | On the side for dipping
Cheese or chocolate, forever? | Cheese | Chocolate
Midnight snack? | Something sweet | Something salty
Bubble tea? | Obsessed | Why chew a drink?
Soup is… | A real meal | A starter at best

Socks in bed? | Cosy | Criminal
Which side of the bed? | Nearest the door | Furthest from the door
Bedroom temperature? | Cold room, big blanket | Warm and toasty
One blanket or two? | Share one | One each, keep the peace
Making the bed every morning? | Always | What's the point?
Alarm style? | One alarm, straight up | Seven alarms, no regrets
Showers? | Morning | Night
Shower temperature? | Lava | Lukewarm
Shoes in the house? | Off at the door | It's fine
Dishes? | Wash right away | They can wait
Cleaning day? | Little bit every day | One huge blitz
Laundry? | Folded the same day | Lives in the basket
Home style? | Calm and minimal | Colourful and full
Big light or lamps? | Big light on | Lamps only
Bath or shower? | Bath | Shower
Pets on the bed? | Of course | Never
Dog or cat? | Dog | Cat
One pet or a whole zoo? | One is perfect | Fill the house
Background noise at home? | Music or TV on | Peace and quiet
Dream room in our home? | Huge kitchen | Home cinema
Dream outdoor space? | Garden with a hammock | Rooftop with a view
Naps? | Twenty minutes | Two hours minimum

Holiday planning? | Hour-by-hour plan | See what happens
Window or aisle seat? | Window | Aisle
Packing? | A week before | An hour before
Luggage? | Carry-on only | Bring the big suitcase
Mountains or sea? | Mountains | Sea
Summer or winter? | Summer | Winter
Road trip or flight? | Road trip | Flight
Camping or hotel? | Tent under the stars | Hotel with room service
Holiday mornings? | Up at sunrise | Up at noon
New place every year, or a favourite spot? | Somewhere new | Our spot, every time
Travel souvenir? | Tacky magnet | Only photos
Weekend escape? | Cabin in the woods | Big city hotel
Snow holiday? | Ski all day | Hot chocolate all day
Holiday with friends? | The more the merrier | Just us two
One trip for free? | Safari | Northern lights
Island adventure? | Snorkelling | Sunbathing
Airport arrival? | Three hours early | Run to the gate
Lost in a new city? | Best part of the trip | Open the map now
Holiday food? | Street food stalls | Table with a view
Live abroad together for a year? | Pack my bags | Visit, then home

Texting style? | One long message | Ten tiny ones
Voice notes? | Love them | Just type it
Calls or texts? | Call me | Text me
Read receipts? | On | Off
Double texting? | Totally fine | Wait for a reply
Reply speed? | Instantly | When I have a good answer
Surprise video call? | Yes, any time | Warn me first
Watching a film together, apart? | Count down 3, 2, 1, play | Screen share
Falling asleep on a call? | Sweetest thing ever | Hang up, I snore
Care package? | Snacks from home | A hoodie that smells like you
Best thing to get in the post? | A long letter | A silly little gift
First thing to do when we reunite? | Eat | Nap together
Visits? | One long visit | Many short ones
Surprise visit or planned visit? | Surprise me | Let me count the days
Last day of a visit? | One big adventure | Stay in and hold on
Saying goodbye at the airport? | Long and tearful | Quick, like a plaster
Sharing locations? | Sweet and useful | No need
Posting about us online? | Show us off | Keep it just ours
Emoji use? | Every message | Only when needed
Phone at the dinner table? | Never on dates | Quick photo is fine

Better first date? | Coffee and a long walk | Dinner and drinks
Love at first sight? | It's real | It takes time
Opposites attract? | True | Similar is better
Bigger romantic gesture? | Planning a whole day | Remembering a tiny detail
Flowers? | Always lovely | I'd rather have snacks
Valentine's Day? | Go all out | Just another day
Anniversary gift? | Something to keep | Something to do
Birthdays? | Big party | Quiet and cosy
Surprise party? | Yes please | I would run
Best kind of kiss? | Forehead | Cheek
Love language? | Quality time | Little acts of kindness
More important in love? | Laughing together | Feeling safe
Compliment you'd rather hear? | “You're so funny” | “You're so beautiful”
Better slow moment? | Slow dance in the kitchen | Watching the rain together
Hand-holding? | Fingers locked | Loose and casual
Romantic film ending? | Kiss in the rain | Dash to the airport
Stolen hoodies? | They're mine now | Please give them back
Couple nickname? | Sweet | Silly
Date night? | Every week, no excuses | Whenever it feels right
Better date? | Learn something new | Old favourite place
Staying friends with an ex? | Fine | Not for me
Sharing passwords? | Nothing to hide | Privacy is healthy
Sharing one bank account? | One pot for everything | Yours, mine and ours
Who pays on dates? | Split it | Take turns
Saying sorry? | Words | Food

After an argument? | Talk right now | Space first, then talk
Arguing by text? | Never, call me | Easier to write it
White lies about a bad haircut? | Kind | Tell me the truth
Would you rather be… | Right | Happy
Asking for help? | Straight away | After three failed attempts
Big decisions? | Trust your gut | Make a list
Bad day? | Hug me | Make me laugh
Stressful week? | Talk it through | Distract me
Advice or sympathy? | Help me fix it | Just listen
Secrets from best friends about us? | They know everything | Some things stay ours

Wedding size? | Everyone we've ever met | Tiny and private
Wedding place? | Beach | Grand old building
Wedding food? | Elegant dinner | Food trucks
Honeymoon? | Lazy island | Big adventure
Writing our own vows? | Yes, bring tissues | Keep it traditional
Proposal style? | In public with a crowd | Just the two of us
Dream car? | Vintage classic | Shiny and new
Win a million? | Invest it | One wild year first
Retirement? | Cottage by the sea | Travel the world
Career move for one of us? | Follow the dream job | Stay where we're settled
Work from home together? | Best colleagues ever | Separate rooms, please
Growing old together? | Matching rocking chairs | Still out dancing
Our home in ten years? | Full and noisy | Calm and tidy
Learn together? | A language | An instrument
Start together? | A small business | A big garden

Early bird or night owl? | Early bird | Night owl
Friday night? | Out | In
Perfect Sunday? | Do absolutely nothing | Get out and explore
Party arrival? | On time | Fashionably late
Party exit? | Say bye to everyone | Disappear quietly
Karaoke? | Give me the microphone | I'll clap for you
Board games? | Friendly fun | War
Letting the other win? | Sweet | Never
Puzzle or video game? | Puzzle | Video game
Book or film? | Book | Film
Horror films? | Bring it on | Only behind a pillow
Series watching? | One a night | Whole season by Sunday
Watching ahead without the other? | Forgivable | Grounds for a trial
Rewatch an old favourite, or something new? | Old favourite | Something new
Subtitles? | Always on | Only if needed
Talking during films? | Part of the fun | Shhh
Cinema seats? | Middle of the row | Back row
Musicals? | Sing along | Please make it stop
Spoilers? | Tell me everything | Don't you dare
Theme park? | Biggest rollercoaster | Snacks and gentle rides
Exercise together? | Gym partners | Walk and gossip
Dancing in public? | Always | Only in the kitchen
Museum visit? | Read every sign | Straight to the gift shop
Shopping? | In and out | Make a day of it
Gift wrapping? | Neat with a bow | Gift bag, done
Christmas decorations go up… | November is fine | December only
New Year's Eve? | Fireworks and crowds | Pyjamas by the TV
Rainy day? | Film marathon | Walk in the rain

# silly
Superpower? | Flying | Teleporting to you
Time travel? | To the past | To the future
Read minds or be invisible? | Read minds | Be invisible
Live without… | Music | Films
Give up for a year? | Sweets | Social media
Famous or secretly rich? | Famous | Secretly rich
Aliens? | They're out there | Just us
Ghosts? | Real | It was the wind
Horoscopes? | Scarily accurate | Total nonsense
Zombie apocalypse plan? | Fight | Hide with snacks
Which would you rather fight? | One horse-sized duck | 100 duck-sized horses
Always too hot or always too cold? | Too hot | Too cold
Always ten minutes late or an hour early? | Ten minutes late | An hour early
Talk to animals or speak every language? | Talk to animals | Speak every language
Relive one day of ours, or skip to a future one? | Relive one | Skip ahead
Is cereal a soup? | Technically yes | Seek help
Is water wet? | Yes | No
Tomato? | Fruit, obviously | Vegetable in my heart
How do you say GIF? | Like “gift” | Like “jiffy”
Crocs? | Comfy genius | Never in my house
Tattoos of each other's names? | Romantic | Risky
Double denim? | Iconic | Illegal
Matching pyjamas? | Order them now | Only at Christmas
Talking to plants? | They need it | They're plants
Clapping when the plane lands? | Polite | Embarrassing

# flirty
Better kind of kiss? | Slow and soft | Up against the wall
Kiss location? | Neck | Lips
Flirting style? | Cheeky and bold | Shy little smiles
More attractive? | Confidence | Kindness
More irresistible? | Your voice | Your smell
Sleepy voice or laughing voice? | Sleepy voice | Laughing voice
Best view? | You dressed up | You in my T-shirt
A risky text while I'm in a meeting? | Yes, ruin my focus | Save it for later
Flirty message? | Say it outright | Keep me guessing
Send a cheeky selfie? | Right now | Make me earn it
First five minutes of our reunion? | Can't stop kissing | Can't stop hugging
Reunion night? | Dressed up for dinner | Door locked, phones off
Kissing in the rain? | So romantic | So wet, get inside
Kissing in the cinema? | Back row, obviously | I paid for this film
Public affection? | Kiss me anywhere | Hold my hand, tease me later
Whisper it or write it? | Whisper in my ear | Leave me a note
Massage? | Giving | Receiving
Massage swap? | Shoulders | Feet
Lazy morning together? | Breakfast in bed | Breakfast can wait
Candles or fairy lights? | Candles | Fairy lights
Mood music? | Slow R&B | No music, just us
Silk or cosy cotton? | Silk | Cosy cotton
Bubble bath for two? | Run the water | One of us gets the tap end
Slow dance? | Close, no talking | Spin me around
Being teased? | Keep going | I can't take it
Truth or dare? | Truth | Dare
Loser of a bet pays with… | A kiss | A massage
Strip poker or a pillow fight? | Strip poker | Pillow fight
Midnight swim together? | Swimsuits on | Swimsuits optional
Pretend to be strangers at a bar? | I'll buy you a drink | I'd laugh in ten seconds
Chat-up lines? | The cheesier the better | Just say hello
Winking? | Works on me | Makes me giggle
Kiss me when I'm talking too much? | Please do | Let me finish
Hand on the… | Small of my back | Back of my neck
Love bites? | Badge of honour | Not where people can see
More tempting? | Eye contact across a room | A hand on my knee
Sharing a tiny bed? | Perfect excuse | Book a bigger one
One hour together right now? | Talk and cuddle | Less talking

# silly
Which would you rather have? | Spaghetti for hair | Sausages for fingers
Sweat… | Maple syrup | Hot sauce
Sneeze… | Glitter | Confetti
Would you rather only be able to… | Whisper | Shout
Walk everywhere… | Like a crab | Like a penguin
Laugh like… | A goat | A squeaky toy
Have a tail or tiny antlers? | Tail | Tiny antlers
Your pet can talk, but it's… | Very rude | Very boring
Pet of choice? | A tiny elephant | A giant hamster
Fight for our honour? | One angry goose | Five angry squirrels
Better butler? | A penguin | An octopus
Better getaway vehicle? | Shopping trolley | Pedal boat
Heist outfit? | Moustache disguises | Matching tracksuits
Our crime duo name? | The Snack Bandits | Kiss and Run
Our band plays… | Only kazoos | Only triangles
Our wedding entrance? | On a tractor | On roller skates
Wedding cake replaced by… | A tower of doughnuts | A tower of chicken nuggets
Ring bearer? | A dog | An owl
Our future statue shows us… | Kissing heroically | Arguing over a menu
Our family motto? | “Are you going to eat that?” | “It was like that already”
Would you still love me if I was a worm? | Yes, tiny house and all | You'd be a nice pet
I turn into a frog. You… | Kiss me at once | Take a few photos first
Replace all doors with… | Slides | Trampolines
Every chair is… | A beanbag | A saddle
Bath full of… | Jelly | Custard
Swim in… | Melted chocolate | Fizzy lemonade
Eat only one shape forever? | Round food | Square food
Banana: how do you open it? | From the stalk | From the bottom, like a monkey
Kit Kat? | Snap the fingers | Bite straight across
Pizza eaten with… | Hands | A knife and fork
Is a Pop-Tart a ravioli? | Legally, yes | I need to lie down
Do fish get thirsty? | Surely | Never
Do penguins have knees? | Yes | No way
Moonwalk or the worm? | Moonwalk | The worm
Bigger threat? | Seagulls | Swans
Stub your toe or bite your tongue? | Stub my toe | Bite my tongue
Haunted by… | A polite ghost who tidies | A messy ghost who's fun
Your theme song plays when you… | Enter a room | Leave a room
Wear for a year? | Clown shoes | A cape
Swap bodies for a day? | Cause chaos | Have a nap in yours
`;

function lines(s, make) {
  let vibe = 'everyday';
  const cards = [];
  for (const line of s.split('\n').map((l) => l.trim()).filter(Boolean)) {
    if (line.startsWith('#')) vibe = line.slice(1).trim();
    else cards.push({ ...make(line), vibe });
  }
  return cards;
}
const card = (mode, text, rest) => ({
  id: crypto.createHash('sha1').update(mode + text).digest('hex').slice(0, 6), mode, text, ...rest,
});
module.exports = [
  ...lines(WHO, (text) => card('who', text)),
  ...lines(TAKE, (l) => {
    const [text, a, b] = l.split('|').map((s) => s.trim());
    return card('take', text, { a, b });
  }),
];
