'use strict';
// Built-in question bank.
// Each entry: [question, [answer, points], [answer, points], ...] with answers
// listed highest points first. Points are out of 100 "people surveyed".
// These are original questions with estimated point values, not real survey data.

const GENERAL = [
  ['Name something people do as soon as they wake up.', ['Check their phone', 34], ['Use the bathroom', 22], ['Brush their teeth', 14], ['Hit snooze', 10], ['Drink coffee', 8], ['Stretch', 5], ['Shower', 4], ['Make the bed', 2]],
  ["Name something you'd find in a junk drawer.", ['Batteries', 26], ['Pens / Pencils', 20], ['Tape', 13], ['Scissors', 11], ['Rubber bands', 9], ['Old keys', 8], ['Takeout menus', 6], ['Loose change', 4]],
  ['Name a reason someone might be late to work.', ['Traffic', 38], ['Overslept', 29], ['Car trouble', 11], ['Kids', 8], ['Bad weather', 5], ["Couldn't find keys", 4], ['Hungover', 3]],
  ['Name something people bring to a house party.', ['Drinks', 41], ['Chips / Snacks', 22], ['A friend or date', 11], ['Dessert', 8], ['Ice', 6], ['Games', 5], ['A speaker', 4], ['Cups', 2]],
  ['Name something that gets passed around at a party.', ['Drinks', 29], ['Snacks', 24], ['A cold / Germs', 15], ['A phone', 11], ['Gossip', 9], ['The aux cord', 7], ['A game controller', 4]],
  ["Name something you do when you can't fall asleep.", ['Scroll on your phone', 36], ['Watch TV', 21], ['Read', 13], ['Count sheep', 9], ['Get a snack', 8], ['Toss and turn', 6], ['Listen to music', 4], ['Take melatonin', 3]],
  ['Name a food people eat with their hands.', ['Pizza', 28], ['Burgers', 21], ['Tacos', 15], ['Fries', 12], ['Wings', 10], ['Sandwiches', 6], ['Hot dogs', 5], ['Ribs', 3]],
  ['Name something people lie about on a first date.', ['Their age', 24], ['Their job / Money', 21], ['Their hobbies', 15], ['Their exes', 13], ['Their height', 10], ['How much they drink', 7], ['Liking the food', 5], ['Being able to cook', 4]],
  ["Name something you'd hate to forget on a road trip.", ['Phone charger', 30], ['Wallet', 22], ['Snacks', 14], ['Phone', 11], ['Sunglasses', 8], ['Spare tire', 6], ['Pillow', 5], ['Toothbrush', 3]],
  ['Name an excuse people use to leave a party early.', ['Work in the morning', 35], ["I'm tired", 22], ['Not feeling well', 14], ['The babysitter / Kids', 10], ['Have to feed the pet', 8], ['Long drive home', 6], ['Another party', 4]],
  ['Name something people do at a red light.', ['Check their phone', 44], ['Change the music', 17], ['Sing or dance', 11], ['Look at other drivers', 9], ['Fix hair / Makeup', 8], ['Eat or drink', 6], ['Pick their nose', 4]],
  ["Name something that's always in a college student's fridge.", ['Beer', 28], ['Leftover pizza', 20], ['Energy drinks', 13], ['Milk', 10], ['Condiments', 9], ['Eggs', 7], ['Takeout boxes', 6], ['Nothing', 5]],
  ['Name a chore everybody hates.', ['Dishes', 29], ['Laundry', 20], ['Cleaning the bathroom', 19], ['Taking out the trash', 11], ['Vacuuming', 8], ['Mowing the lawn', 6], ['Dusting', 4], ['Folding clothes', 3]],
  ['Name something people do in the car when they think no one is watching.', ['Sing', 39], ['Pick their nose', 25], ['Dance', 12], ['Talk to themselves', 9], ['Eat', 6], ['Text', 5], ['Fix a wedgie', 3]],
  ["Name something you'd see at the beach.", ['Sand', 23], ['Waves / Ocean', 19], ['Umbrellas', 14], ['Surfers', 12], ['Seagulls', 10], ['Towels', 8], ['Lifeguard', 7], ['Sunburned people', 5]],
  ["Name a job where you'd get a lot of tips.", ['Server', 36], ['Bartender', 27], ['Valet', 10], ['Hairstylist', 9], ['Delivery driver', 8], ['Dancer', 5], ['Bellhop', 3]],
  ['Name something people check before leaving the house.', ['Phone', 26], ['Keys', 24], ['Wallet', 17], ['The stove', 11], ['The mirror', 9], ['That the door is locked', 7], ['The weather', 4]],
  ['Name a pizza topping.', ['Pepperoni', 38], ['Sausage', 16], ['Mushrooms', 13], ['Pineapple', 10], ['Olives', 7], ['Bacon', 6], ['Peppers', 5], ['Onions', 4]],
  ["Name something you'd find in a gym bag.", ['Shoes', 22], ['Towel', 20], ['Water bottle', 18], ['Headphones', 13], ['Deodorant', 10], ['Change of clothes', 9], ['Protein shake', 5], ['Lock', 3]],
  ['Name something people do when their phone dies.', ['Panic', 27], ['Charge it', 26], ['Borrow a charger', 15], ['Talk to people', 11], ['Read', 7], ["Use someone else's phone", 6], ['Sleep', 4], ['Watch TV', 3]],
  ['Name an animal you would not want as a roommate.', ['Skunk', 24], ['Snake', 20], ['Bear', 14], ['Pig', 11], ['Gorilla', 9], ['Lion', 8], ['Rooster', 7], ['Elephant', 5]],
  ['Name something people are always running out of.', ['Time', 26], ['Money', 24], ['Toilet paper', 17], ['Gas', 11], ['Milk', 8], ['Patience', 6], ['Phone battery', 5], ['Storage space', 3]],
  ['Name a reason you might ignore a phone call.', ['Unknown number / Spam', 37], ['Busy / At work', 18], ["Don't like the person", 14], ['Would rather text', 11], ['Sleeping', 8], ['You owe them money', 6], ["It's your ex", 5]],
  ['Name something people do at a wedding reception.', ['Dance', 33], ['Drink', 22], ['Eat', 17], ['Give a toast', 9], ['Take photos', 8], ['Cry', 5], ['Catch the bouquet', 4]],
  ["Name something you'd find in a glove compartment.", ['Registration / Insurance', 30], ['Napkins', 20], ["Owner's manual", 16], ['Sunglasses', 9], ['Flashlight', 7], ['Pens', 6], ['Sauce packets', 6], ['Gloves', 4]],
  ["Name a snack you'd buy at a gas station.", ['Chips', 29], ['Candy bar', 19], ['Beef jerky', 16], ['Hot dog', 10], ['Gum', 8], ['Donuts', 7], ['Sunflower seeds', 6], ['Nuts', 4]],
  ['Name something that makes noise in the middle of the night.', ['Dog barking', 22], ['The house creaking', 17], ['Smoke detector chirp', 15], ['Snoring', 13], ['Cat', 10], ['Baby crying', 9], ['Car alarm', 8], ['Refrigerator', 4]],
  ['Name something a bad roommate never does.', ['The dishes', 33], ['Pay rent on time', 20], ['Take out the trash', 16], ['Clean the bathroom', 11], ['Buy toilet paper', 8], ['Keep quiet', 6], ['Replace food they ate', 5]],
  ['Name a game people play at parties.', ['Beer pong', 30], ['Charades', 15], ['Cards', 13], ['Truth or dare', 11], ['Flip cup', 9], ['Never have I ever', 8], ['Cornhole', 7], ['Twister', 5]],
  ['Name something people post too much of on social media.', ['Selfies', 28], ['Food', 21], ['Their kids', 14], ['Gym pics', 11], ['Their pets', 9], ['Vacation photos', 8], ['Political opinions', 5], ['Relationship stuff', 4]],
  ['Name something you do to cool off on a hot day.', ['Go swimming', 34], ['Turn on the AC', 22], ['Drink something cold', 15], ['Eat ice cream', 10], ['Cold shower', 8], ['Sit by a fan', 6], ['Go to the beach', 4]],
  ['Name a place where you have to be quiet.', ['Library', 39], ['Church', 20], ['Movie theater', 15], ['Hospital', 8], ['Classroom', 7], ['Funeral', 5], ['Golf course', 4]],
  ["Name something people do when they're nervous.", ['Bite their nails', 27], ['Sweat', 18], ['Fidget', 15], ['Pace', 12], ['Talk too much', 9], ['Shake their leg', 8], ['Laugh', 6], ['Stutter', 4]],
  ['Name a reason a text might go unanswered.', ['Busy', 24], ['Forgot to reply', 22], ['Phone died', 14], ['Asleep', 12], ['Ignoring you', 11], ["Didn't see it", 8], ['Driving', 5], ["Don't know what to say", 4]],
  ["Name something you'd find at a tailgate.", ['Beer', 28], ['Grill / BBQ', 24], ['Cornhole', 12], ['Coolers', 10], ['Trucks', 8], ['Folding chairs', 7], ['Jerseys', 6], ['A football', 4]],
  ["Name a food that's better the next day.", ['Pizza', 36], ['Chili', 14], ['Spaghetti', 13], ['Chinese food', 12], ['Lasagna', 9], ['Soup', 7], ['Fried chicken', 5], ['Curry', 3]],
  ['Name something people do at the gym besides work out.', ['Take selfies', 26], ['Talk', 22], ['Scroll on their phone', 20], ['Look in the mirror', 12], ['Check out other people', 9], ['Sit in the sauna', 5], ['Shower', 4]],
  ['Name something that gives away that someone had a rough night.', ['Bags under their eyes', 24], ['Messy hair', 19], ['Sunglasses indoors', 14], ["Yesterday's clothes", 13], ['Giant coffee', 10], ['Headache', 9], ['Bad breath', 6], ["They're late", 4]],
  ["Name something you'd need for a camping trip.", ['Tent', 34], ['Sleeping bag', 18], ['Firewood / Matches', 13], ['Food', 10], ['Flashlight', 9], ['Bug spray', 6], ['Cooler', 5], ['Marshmallows', 4]],
  ['Name something people do on an airplane to pass the time.', ['Sleep', 30], ['Watch movies', 26], ['Read', 13], ['Listen to music', 11], ['Eat or drink', 7], ['Play games', 6], ['Work', 4], ['Talk to a neighbor', 2]],
  ['Name a superpower everyone wishes they had.', ['Flying', 31], ['Invisibility', 22], ['Reading minds', 14], ['Super strength', 9], ['Time travel', 8], ['Teleportation', 7], ['Super speed', 5], ['Healing', 3]],
  ["Name a reason someone might call in sick when they aren't.", ['Hungover', 28], ['Needed a day off', 21], ['Beach day / Nice weather', 13], ['Job interview', 10], ['Tired', 9], ['Big game or event', 7], ['Hate their boss', 6], ['Going on a trip', 5]],
  ['Name something people do when a song they love comes on.', ['Sing along', 34], ['Dance', 27], ['Turn it up', 21], ['Yell "this is my song!"', 7], ['Record a video', 5], ['Air guitar', 4]],
  ['Name something people buy and never use.', ['Gym membership', 29], ['Exercise equipment', 17], ['Kitchen gadgets', 14], ['Books', 11], ['Clothes', 10], ['A planner', 8], ['Vegetables', 6], ['Tools', 4]],
  ['Name a fast food item everyone orders.', ['Fries', 33], ['Burger', 27], ['Chicken nuggets', 13], ['Soda', 9], ['Tacos', 6], ['Milkshake', 5], ['Chicken sandwich', 4], ['Burrito', 2]],
  ['Name something that gets better with age.', ['Wine', 44], ['Cheese', 19], ['Whiskey', 11], ['People', 8], ['Jeans', 5], ['Cast-iron pan', 4], ['Friendships', 4], ['Leather', 3]],
  ["Name something you'd find in a dorm room.", ['Mini fridge', 23], ['Bunk bed', 20], ['Desk', 13], ['Posters', 12], ['Microwave', 9], ['Dirty laundry', 9], ['LED lights', 7], ['Ramen', 5]],
  ['Name something a dog does that would be weird if a human did it.', ['Sniff butts', 31], ['Lick people', 20], ['Bark at the mailman', 12], ['Chase its tail', 10], ['Pee on a tree', 9], ['Drink from the toilet', 7], ['Beg for food', 6], ['Roll in the grass', 4]],
  ['Name something people argue about on a road trip.', ['The music', 29], ['Directions', 23], ['Bathroom stops', 15], ['The AC', 11], ['Where to eat', 9], ['Who drives', 6], ['Speeding', 4], ['Snacks', 2]],
  ['Name a word people yell at a sporting event.', ['Defense!', 22], ['Go!', 20], ['Boo!', 16], ['Goal! / Score!', 12], ['Ref!', 10], ['Touchdown!', 9], ['Charge!', 6], ['Shoot!', 4]],
  ["Name something that's hard to do with one hand.", ['Tie your shoes', 28], ['Clap', 19], ['Open a jar', 15], ['Type', 10], ['Button a shirt', 9], ['Cut your food', 7], ['Drive stick', 6], ['Put hair in a ponytail', 5]],
  ["Name something you'd bring to a pool party.", ['Swimsuit', 29], ['Towel', 22], ['Sunscreen', 17], ['Drinks', 11], ['Floaties', 8], ['Sunglasses', 6], ['A speaker', 4], ['Snacks', 3]],
  ['Name something people do on their birthday.', ['Eat cake', 27], ['Party', 22], ['Go out to dinner', 17], ['Drink', 12], ['Open presents', 9], ['Blow out candles', 6], ['Take the day off', 4], ['Nothing', 3]],
  ['Name something people put off until the last minute.', ['Taxes', 27], ['Homework / Studying', 21], ['Laundry', 12], ['Paying bills', 11], ['Gift shopping', 10], ['Packing', 8], ['Going to the dentist', 6], ['Oil change', 4]],
  ["Name something you'd see in a haunted house.", ['Ghosts', 33], ['Cobwebs / Spiders', 19], ['Skeletons', 13], ['Coffin', 9], ['Bats', 8], ['Creepy dolls', 6], ['Zombies', 6], ['Fog', 4]],
  ['Name the first thing people do when they win the lottery.', ['Buy a house', 26], ['Quit their job', 24], ['Buy a car', 17], ['Travel', 11], ['Pay off debt', 8], ['Give to family', 6], ['Invest', 4], ['Throw a party', 3]],
  ['Name a movie theater snack.', ['Popcorn', 52], ['Candy', 15], ['Nachos', 11], ['Soda', 9], ['Hot dog', 5], ['Pretzel', 4], ['Slushie', 3]],
  ["Name something you shouldn't do on a first date.", ['Talk about your ex', 31], ['Be on your phone', 22], ['Get drunk', 13], ['Show up late', 10], ['Talk about marriage', 8], ['Forget your wallet', 7], ['Chew with your mouth open', 5], ['Bring a friend', 3]],
  ['Name something people keep in their car "just in case."', ['Jumper cables', 21], ['Umbrella', 17], ['Spare tire', 15], ['Blanket', 12], ['Water', 10], ['First aid kit', 9], ['Flashlight', 8], ['Extra clothes', 6]],
  ['Name something that always takes longer than you expect.', ['Getting ready', 22], ['Traffic', 19], ['The DMV', 15], ['Cooking dinner', 12], ['Assembling furniture', 10], ['Meetings', 9], ['Grocery shopping', 7], ['Moving', 5]],
  ['Name something people do right after getting paid.', ['Pay bills', 34], ['Go shopping', 19], ['Go out to eat', 15], ['Pay rent', 11], ['Save some', 8], ['Go to the bar', 6], ['Buy groceries', 4], ['Check their balance', 3]],
  ["Name something you'd find on top of a bar.", ['Drinks', 30], ['Napkins / Coasters', 17], ['Peanuts / Pretzels', 13], ['Tip jar', 11], ['Straws', 9], ['Limes / Lemons', 8], ['Elbows', 6], ['Menu', 4]],
  ['Name something people do when they hear a noise downstairs at night.', ['Go check it out', 27], ['Grab a bat', 21], ['Freeze and listen', 15], ['Wake someone up', 12], ['Hide under the covers', 10], ['Call 911', 6], ['Turn on the lights', 5], ['Send the dog', 3]],
  ['Name a holiday people celebrate with a lot of food.', ['Thanksgiving', 53], ['Christmas', 22], ['Fourth of July', 9], ['Easter', 6], ['Super Bowl Sunday', 4], ["New Year's", 3], ['Halloween', 2]],
  ['Name something people do to impress a date.', ['Pay for dinner', 24], ['Dress up', 19], ['Bring flowers', 16], ['Open doors', 12], ['Cook for them', 10], ['Show off their car', 8], ['Brag', 6], ['Tell jokes', 4]],
  ["Name something you'd grab first if your house were on fire.", ['Phone', 26], ['Pets', 24], ['Family / Kids', 19], ['Wallet / Purse', 9], ['Photos', 8], ['Laptop', 6], ['Keys', 4], ['Documents', 3]],
  ["Name something people do when they're stuck in traffic.", ['Listen to music', 27], ['Honk', 16], ['Curse', 15], ['Check their phone', 14], ['Call someone', 9], ['Sing', 8], ['Eat', 5], ['Change lanes', 5]],
  ["Name a sport where you don't want to get hit by the ball.", ['Baseball', 37], ['Golf', 19], ['Hockey', 12], ['Tennis', 9], ['Lacrosse', 8], ['Cricket', 6], ['Dodgeball', 5], ['Football', 3]],
  ['Name something people do the night before a big vacation.', ['Pack', 41], ["Can't sleep", 15], ['Set alarms', 11], ['Check in for the flight', 9], ['Clean the house', 8], ['Laundry', 7], ['Charge devices', 5], ['Go to bed early', 3]],
  ['Name something people say when they stub their toe.', ['A cuss word', 54], ['Ouch! / Ow!', 23], ['Son of a...', 8], ['Dang it!', 6], ['Nothing, just scream', 5], ['Why?!', 3]]
];

// Fast Money: short, quick-fire questions.
const FAST = [
  ['Name a fruit you peel.', ['Banana', 48], ['Orange', 31], ['Apple', 7], ['Mango', 5], ['Kiwi', 4], ['Grapefruit', 3]],
  ['Name something you put on a hot dog.', ['Mustard', 39], ['Ketchup', 34], ['Relish', 11], ['Onions', 8], ['Chili', 5], ['Sauerkraut', 3]],
  ['On a scale of 1 to 10, how good a driver are you?', ['8', 34], ['7', 22], ['9', 17], ['10', 14], ['6', 7], ['5', 4]],
  ['Name a day of the week people hate.', ['Monday', 77], ['Sunday', 8], ['Tuesday', 6], ['Wednesday', 5], ['Thursday', 2]],
  ['Name something you wear on your feet.', ['Shoes', 44], ['Socks', 38], ['Sandals / Flip-flops', 9], ['Slippers', 5], ['Boots', 3]],
  ['Name an animal with a long neck.', ['Giraffe', 71], ['Ostrich', 9], ['Swan', 7], ['Flamingo', 5], ['Llama', 4], ['Goose', 3]],
  ['How many hours of sleep do you get a night?', ['6', 33], ['7', 29], ['8', 17], ['5', 13], ['4', 5], ['9', 3]],
  ['Name the room people spend the most time in.', ['Living room', 38], ['Bedroom', 34], ['Kitchen', 21], ['Bathroom', 5]],
  ['Name something you find in a wallet.', ['Cash', 41], ['Credit cards', 28], ['ID / License', 22], ['Photos', 4], ['Receipts', 3]],
  ['Name a breakfast drink.', ['Coffee', 49], ['Orange juice', 30], ['Milk', 9], ['Tea', 7], ['Smoothie', 3], ['Mimosa', 2]],
  ['Name a month with nice weather.', ['June', 27], ['May', 24], ['July', 14], ['April', 12], ['September', 11], ['October', 8]],
  ['Name something that has wheels.', ['Car', 52], ['Bike', 22], ['Skateboard', 9], ['Truck', 6], ['Bus', 4], ['Shopping cart', 3]],
  ['Name a pet that lives in a cage.', ['Bird', 37], ['Hamster', 30], ['Rabbit', 11], ['Guinea pig', 9], ['Snake', 7], ['Ferret', 3]],
  ['Name a body part people get pierced.', ['Ears', 62], ['Nose', 18], ['Belly button', 9], ['Tongue', 5], ['Eyebrow', 3], ['Lip', 2]],
  ['Name something you drink out of.', ['Cup', 38], ['Glass', 27], ['Bottle', 18], ['Mug', 9], ['Can', 5], ['Straw', 2]],
  ['Name a card game.', ['Poker', 36], ['Uno', 20], ['Blackjack', 15], ['Go Fish', 11], ['Solitaire', 9], ['War', 5]],
  ['Name a place people sing.', ['Shower', 61], ['Car', 22], ['Church', 8], ['Karaoke bar', 6], ['Concert', 2]],
  ['Name a number people think is lucky.', ['7', 63], ['13', 11], ['3', 9], ['8', 6], ['21', 4], ['11', 3]],
  ['Name a type of bear.', ['Grizzly', 30], ['Polar', 28], ['Teddy', 14], ['Black', 12], ['Panda', 10], ['Brown', 5]],
  ['Name something that melts.', ['Ice', 39], ['Ice cream', 26], ['Butter', 13], ['Chocolate', 10], ['Cheese', 6], ['Snow', 5]],
  ['Name a sport played with a racket.', ['Tennis', 68], ['Badminton', 12], ['Pickleball', 9], ['Racquetball', 6], ['Squash', 4]],
  ['At what age do kids get their first cell phone?', ['12', 26], ['10', 22], ['13', 17], ['11', 10], ['8', 9], ['14', 7]],
  ['Name a yellow food.', ['Banana', 46], ['Corn', 17], ['Lemon', 14], ['Cheese', 10], ['Mustard', 6], ['Pineapple', 5]],
  ["Name something you'd find in a toolbox.", ['Hammer', 45], ['Screwdriver', 27], ['Wrench', 13], ['Pliers', 7], ['Tape measure', 4], ['Nails', 3]],
  ['Name a place people take naps.', ['Couch', 47], ['Bed', 28], ['Car', 10], ['Work', 7], ['Beach', 4], ['Class', 3]],
  ["Name something that's sticky.", ['Tape', 25], ['Glue', 23], ['Honey', 18], ['Gum', 14], ['Syrup', 12], ['Candy', 5]],
  ['Name a winter holiday.', ['Christmas', 66], ["New Year's", 13], ["Valentine's Day", 8], ['Hanukkah', 6], ['Thanksgiving', 4]],
  ['Name a planet other than Earth.', ['Mars', 43], ['Jupiter', 18], ['Saturn', 14], ['Venus', 11], ['Pluto', 8], ['Mercury', 4]],
  ["Name an animal you'd see at the zoo.", ['Lion', 24], ['Monkey', 22], ['Elephant', 19], ['Giraffe', 14], ['Tiger', 9], ['Bear', 7]],
  ["Name a condiment that's in every fridge.", ['Ketchup', 47], ['Mustard', 22], ['Mayo', 16], ['Hot sauce', 7], ['Ranch', 5], ['Soy sauce', 2]],
  ['Name a kind of dance.', ['Ballet', 22], ['Salsa', 19], ['Hip-hop', 17], ['Tap', 13], ['Line dance', 12], ['Waltz', 10]],
  ['How many minutes does it take you to get ready in the morning?', ['30', 35], ['20', 19], ['15', 15], ['45', 12], ['60', 10], ['10', 7]],
  ['Name something people are afraid of.', ['Spiders', 29], ['Heights', 24], ['Snakes', 17], ['The dark', 11], ['Death', 8], ['Clowns', 6]],
  ['Name an instrument in a rock band.', ['Guitar', 51], ['Drums', 33], ['Bass', 9], ['Keyboard', 5]],
  ['Name a flavor of ice cream.', ['Vanilla', 34], ['Chocolate', 31], ['Strawberry', 14], ['Mint chip', 9], ['Cookie dough', 6], ['Cookies & cream', 5]],
  ['Name something you do in a pool.', ['Swim', 58], ['Float', 14], ['Cannonball', 11], ['Splash', 7], ['Marco Polo', 6], ['Tan', 3]],
  ['Name a vegetable kids hate.', ['Broccoli', 41], ['Brussels sprouts', 23], ['Spinach', 16], ['Peas', 8], ['Carrots', 5], ['Asparagus', 4]],
  ['Name something with a screen.', ['Phone', 40], ['TV', 34], ['Computer', 15], ['Tablet', 6], ['Watch', 3]],
  ['Name a word that rhymes with "feud."', ['Dude', 37], ['Food', 24], ['Mood', 16], ['Rude', 12], ['Crude', 5], ['Nude', 4]],
  ['Name a way people get to work.', ['Car', 71], ['Bus', 10], ['Train', 8], ['Bike', 5], ['Walk', 4]]
];

const SPORTS = [
  ['Name a sport that uses a ball.', ['Soccer', 24], ['Basketball', 22], ['Football', 20], ['Baseball', 14], ['Tennis', 8], ['Golf', 6], ['Volleyball', 4], ['Bowling', 2]],
  ['Name something a fan wears to a game.', ['Jersey', 44], ['Hat', 20], ['Face paint', 12], ['Foam finger', 8], ['Team scarf', 6], ['Team colors', 5], ['A costume', 3]],
  ['Name a reason a player gets ejected from a game.', ['Fighting', 38], ['Arguing with the ref', 26], ['Flagrant foul', 12], ['Cursing', 9], ['Too many fouls', 7], ['Throwing equipment', 5], ['Cheating', 3]],
  ["Name something you'd find in a locker room.", ['Lockers', 27], ['Towels', 20], ['Showers', 17], ['Benches', 12], ['Sweaty clothes', 9], ['Jerseys', 7], ['Deodorant', 5], ['A whiteboard', 3]],
  ['Name a food you eat at a ballpark.', ['Hot dog', 41], ['Peanuts', 17], ['Nachos', 13], ['Popcorn', 9], ['Pretzel', 8], ['Cracker Jack', 6], ['Pizza', 4], ['Sunflower seeds', 2]],
  ['Name something a coach yells from the sideline.', ['Defense!', 24], ['Hustle!', 21], ['Timeout!', 16], ['Shoot it!', 11], ['Come on, ref!', 10], ['Run!', 8], ['Get back!', 6], ['Pass!', 4]],
  ['Name a sport where athletes wear helmets.', ['Football', 43], ['Hockey', 19], ['Baseball', 14], ['Cycling', 9], ['Lacrosse', 6], ['Auto racing', 5], ['Skateboarding', 3]],
  ['Name a sport you can play alone.', ['Golf', 31], ['Running', 18], ['Swimming', 15], ['Bowling', 12], ['Skateboarding', 8], ['Surfing', 7], ['Tennis against a wall', 5], ['Cycling', 4]],
  ['Name something athletes do to celebrate a big win.', ['Gatorade shower', 26], ['Hug', 19], ['Spray champagne', 17], ['Dance', 13], ['Pile on each other', 10], ['Cry', 7], ['Kiss the trophy', 5], ['Cut down the net', 3]],
  ['Name something you see at every Super Bowl party.', ['Wings', 27], ['Chips and dip', 22], ['Beer', 19], ['Pizza', 11], ['A big TV', 9], ['Jerseys', 6], ['Commercial watchers', 4], ['A betting pool', 2]],
  ['Name a piece of equipment a baseball player uses.', ['Bat', 36], ['Glove', 31], ['Helmet', 12], ['Ball', 9], ['Cleats', 6], ['Batting gloves', 4], ['Cup', 2]],
  ['Name an excuse athletes give after losing.', ['The refs', 34], ['Injuries', 20], ['Bad weather', 12], ['Tough schedule', 10], ['Bad luck', 9], ['The other team cheated', 7], ['Off night', 5], ['Crowd noise', 3]],
  ["Name a sport in the Summer Olympics.", ['Swimming', 26], ['Gymnastics', 22], ['Track and field', 20], ['Basketball', 11], ['Diving', 7], ['Soccer', 6], ['Volleyball', 5], ['Wrestling', 3]],
  ['Name something a referee carries or wears.', ['Whistle', 46], ['Striped shirt', 21], ['Flag', 14], ['Yellow / Red cards', 9], ['Hat', 5], ['Stopwatch', 3], ['Coin', 2]],
  ["Name a reason you'd skip the gym.", ['Too tired', 33], ['No time', 21], ['Sore', 14], ['Lazy', 11], ['Sick', 8], ['Bad weather', 6], ["It's too crowded", 4], ['Forgot gym clothes', 3]],
  ['Name a position on a football team.', ['Quarterback', 47], ['Running back', 13], ['Wide receiver', 12], ['Linebacker', 9], ['Kicker', 7], ['Center', 5], ['Tight end', 4], ['Safety', 3]],
  ['Name something fans do during halftime.', ['Get food', 30], ['Use the bathroom', 28], ['Get a beer', 16], ['Check their phone', 10], ['Watch the halftime show', 8], ['Stretch their legs', 5], ['Talk about the game', 3]],
  ["Name a sport where you'd get wet.", ['Swimming', 34], ['Surfing', 19], ['Water polo', 14], ['Diving', 11], ['Rowing / Kayaking', 8], ['Water skiing', 7], ['Sailing', 4], ['Fishing', 3]],
  ["Name something you'd hear a sports announcer say.", ['Touchdown!', 23], ['He shoots, he scores!', 18], ['Goal!', 15], ['Home run!', 13], ['What a play!', 10], ["It's good!", 8], ['The crowd goes wild!', 7], ['Unbelievable!', 5]],
  ['Name a sport people bet on.', ['Football', 38], ['Horse racing', 21], ['Basketball', 14], ['Boxing / MMA', 11], ['Baseball', 7], ['Soccer', 5], ['Golf', 3]]
];

const CARS = [
  ['Name something people hang from their rearview mirror.', ['Air freshener', 44], ['Fuzzy dice', 19], ['Rosary / Cross', 11], ['Graduation tassel', 9], ['Parking pass', 8], ['Mask', 5], ['Necklace', 4]],
  ['Name a reason someone gets pulled over.', ['Speeding', 52], ['Broken taillight', 14], ['Running a red light', 11], ['Swerving', 8], ['Expired tags', 7], ['On their phone', 5], ['No seatbelt', 3]],
  ['Name something you check before buying a used car.', ['Mileage', 31], ['Engine', 19], ['Tires', 14], ['Accident history', 12], ['Price', 9], ['Brakes', 6], ['Rust', 5], ['The smell', 3]],
  ['Name a car brand people think is fancy.', ['Mercedes', 24], ['BMW', 22], ['Ferrari', 14], ['Lamborghini', 12], ['Rolls-Royce', 9], ['Porsche', 8], ['Bentley', 6], ['Tesla', 5]],
  ['Name a part of a car that always seems to break.', ['Battery', 24], ['Tires', 21], ['Brakes', 15], ['AC', 12], ['Transmission', 10], ['Check engine light', 8], ['Windshield wipers', 6], ['Alternator', 4]],
  ['Name something people do to show off their car.', ['Rev the engine', 28], ['Wash and wax it', 20], ['Blast the music', 15], ['Burnouts', 12], ['Post pictures', 9], ['Cruise slow', 7], ['Add big rims', 6], ['Loud exhaust', 3]],
  ["Name something you'd find on the floor of a messy car.", ['Fast food bags', 30], ['Empty bottles', 24], ['Receipts', 12], ['Clothes', 10], ['Loose change', 9], ['Old french fries', 7], ['Napkins', 5], ['Shoes', 3]],
  ['Name something a bad driver does.', ["Doesn't use a blinker", 27], ['Texts', 21], ['Tailgates', 16], ['Speeds', 12], ['Cuts people off', 10], ['Drives too slow', 7], ['Runs stop signs', 4], ['Brake checks', 3]],
  ['Name a sound a car makes when something is wrong.', ['Squealing', 26], ['Grinding', 21], ['Knocking', 18], ['Rattling', 13], ['Clicking', 9], ['Hissing', 6], ['A bang', 4], ['Beeping', 3]],
  ['Name something teens do in a car that parents hate.', ['Speed', 27], ['Blast music', 20], ['Text and drive', 18], ['Make out', 12], ['Leave trash', 8], ['Pile in too many friends', 7], ['Stay out late', 5], ['Run it out of gas', 3]],
  ['Name something you do at a gas station besides get gas.', ['Buy snacks', 33], ['Use the bathroom', 24], ['Buy a drink', 15], ['Wash the windshield', 10], ['Air up the tires', 7], ['Buy lottery tickets', 6], ['Car wash', 3], ['Vacuum', 2]],
  ['Name a car color.', ['Black', 24], ['White', 22], ['Red', 18], ['Silver / Gray', 15], ['Blue', 12], ['Green', 4], ['Yellow', 3], ['Orange', 2]],
  ["Name something on a car's dashboard.", ['Speedometer', 31], ['Gas gauge', 22], ['Radio / Screen', 14], ['Check engine light', 11], ['AC vents', 8], ['Clock', 6], ['Odometer', 5], ['Glove box', 3]],
  ['Name something people do while waiting in a drive-thru line.', ['Check their phone', 36], ['Decide what to order', 20], ['Listen to music', 14], ['Count their money', 9], ['Talk to passengers', 8], ['Complain', 7], ['Inch forward', 4], ['Honk', 2]],
  ['Name a feature people want in a new car.', ['Backup camera', 21], ['Heated seats', 19], ['Bluetooth / CarPlay', 17], ['Sunroof', 14], ['Good gas mileage', 11], ['Leather seats', 8], ['Remote start', 6], ['Self-parking', 4]],
  ["Name a reason your car won't start.", ['Dead battery', 51], ['Out of gas', 20], ['Bad starter', 10], ['Cold weather', 7], ['Left the lights on', 6], ['Bad alternator', 4], ['Wrong key', 2]],
  ['Name something people yell at other drivers.', ['Go! / Move!', 26], ['A cuss word', 24], ['Learn to drive!', 17], ['Use your blinker!', 12], ['Get off your phone!', 9], ['Idiot!', 7], ['Pick a lane!', 5]],
  ['Name a famous movie or TV car.', ['Batmobile', 26], ['DeLorean', 21], ['Herbie', 12], ['KITT', 11], ['Lightning McQueen', 10], ['General Lee', 7], ['Mystery Machine', 7], ['Ecto-1', 6]],
  ["Name something you'd see at a car show.", ['Classic cars', 28], ['Sports cars', 20], ['Lowriders', 13], ['Shiny engines', 11], ['Trophies', 9], ['Models', 7], ['Food trucks', 6], ['Motorcycles', 4]],
  ['Name the worst thing to spill in your car.', ['Milk', 31], ['Coffee', 22], ['Soda', 16], ['Gas / Oil', 9], ['Paint', 8], ['Wine', 6], ['Nail polish', 4], ['Ketchup', 3]]
];

const HOLIDAYS = [
  ['Name something people put on a Christmas tree.', ['Ornaments', 33], ['Lights', 27], ['Star', 14], ['Tinsel', 9], ['Angel', 7], ['Candy canes', 5], ['Garland', 3], ['Popcorn string', 2]],
  ['Name a food on the Thanksgiving table.', ['Turkey', 41], ['Stuffing', 16], ['Mashed potatoes', 14], ['Cranberry sauce', 9], ['Pumpkin pie', 8], ['Gravy', 5], ['Mac and cheese', 4], ['Green bean casserole', 3]],
  ['Name a popular Halloween costume.', ['Witch', 22], ['Ghost', 18], ['Vampire', 14], ['Zombie', 11], ['Superhero', 10], ['Pirate', 9], ['Princess', 8], ['Cat', 6]],
  ["Name something people do on New Year's Eve.", ['Drink champagne', 27], ['Kiss at midnight', 22], ['Watch the ball drop', 19], ['Party', 13], ['Count down', 9], ['Fireworks', 5], ['Make resolutions', 3], ['Fall asleep early', 2]],
  ["Name a New Year's resolution people break.", ['Lose weight', 30], ['Go to the gym', 24], ['Save money', 13], ['Eat healthy', 12], ['Quit drinking', 8], ['Quit smoking', 6], ['Less phone time', 4], ['Read more', 3]],
  ['Name something people do on the Fourth of July.', ['Fireworks', 44], ['BBQ', 26], ['Beach or pool', 10], ['Parade', 7], ['Drink', 6], ['Wear red, white and blue', 4], ['Sparklers', 3]],
  ['Name a gift nobody wants.', ['Socks', 28], ['Fruitcake', 19], ['Ugly sweater', 14], ['Underwear', 10], ['Candle', 9], ['A useless gift card', 8], ['A re-gift', 7], ['Coal', 5]],
  ['Name something a kid leaves out for Santa.', ['Cookies', 52], ['Milk', 27], ['Carrots for the reindeer', 11], ['A letter', 6], ['A stocking', 2], ['Hot cocoa', 2]],
  ['Name a reason the holidays are stressful.', ['Buying gifts / Money', 34], ['Family', 24], ['Travel', 13], ['Cooking', 11], ['Crowded stores', 8], ['Decorating', 5], ['Weather', 3], ['Cleaning the house', 2]],
  ["Name something you'd find in an Easter basket.", ['Chocolate bunny', 30], ['Eggs', 25], ['Jelly beans', 16], ['Peeps', 12], ['Fake grass', 8], ['Toys', 5], ['Stuffed animal', 4]],
  ["Name something people give on Valentine's Day.", ['Chocolate', 31], ['Flowers', 30], ['Card', 13], ['Jewelry', 10], ['Teddy bear', 8], ['Dinner', 5], ['Perfume', 3]],
  ["Name something associated with St. Patrick's Day.", ['Green', 30], ['Beer', 22], ['Leprechauns', 15], ['Shamrocks', 13], ['Pot of gold', 7], ['Parade', 6], ['Pinching', 4], ['Corned beef', 3]],
  ['Name a Christmas movie.', ['Home Alone', 26], ['Elf', 22], ['The Grinch', 14], ["It's a Wonderful Life", 9], ['A Christmas Story', 9], ['The Polar Express', 7], ['Die Hard', 7], ['Rudolph', 5]],
  ['Name something a relative always asks at holiday dinner.', ['Are you dating anyone?', 31], ['Getting married?', 18], ["How's work / school?", 17], ['Having kids yet?', 12], ['Have you gained weight?', 8], ['Got a real job yet?', 7], ['Did you get taller?', 4], ['Want seconds?', 3]],
  ['Name something people do with a pumpkin.', ['Carve it', 49], ['Make pie', 21], ['Decorate the porch', 10], ['Roast the seeds', 8], ['Paint it', 6], ['Smash it', 4], ['Pumpkin spice latte', 2]],
  ['Name something you see everywhere in December.', ['Christmas lights', 29], ['Christmas trees', 21], ['Santa', 14], ['Snow', 10], ['Wreaths', 8], ['Shoppers', 7], ['Inflatable decorations', 6], ['Ugly sweaters', 5]],
  ['Name a candy people hand out on Halloween.', ['Snickers', 20], ["Reese's", 19], ["M&M's", 15], ['Kit Kat', 13], ['Candy corn', 11], ['Skittles', 9], ['Tootsie Rolls', 8], ['Lollipops', 5]],
  ['Name something people do with a day off for a holiday.', ['Sleep in', 31], ['Cook out', 19], ['Travel', 13], ['Visit family', 12], ['Shop the sales', 9], ['Watch TV', 8], ['Go to the beach', 5], ['Nothing', 3]],
  ['Name something that ruins a holiday dinner.', ['A family argument', 32], ['Burnt food', 22], ['Politics', 16], ['Someone gets too drunk', 11], ['Dry turkey', 8], ['Late guests', 5], ['Kids screaming', 4], ['The dog eats it', 2]],
  ["Name something people do on Mother's Day.", ['Brunch', 27], ['Give flowers', 25], ['Give a card', 16], ['Call Mom', 13], ['Breakfast in bed', 9], ['Go to dinner', 6], ['Buy a gift', 4]]
];

const FOOD = [
  ['Name something people put on a burger.', ['Cheese', 27], ['Lettuce', 16], ['Tomato', 14], ['Ketchup', 13], ['Pickles', 10], ['Onions', 9], ['Bacon', 7], ['Mustard', 4]],
  ['Name a food you eat with chopsticks.', ['Sushi', 41], ['Noodles / Ramen', 23], ['Rice', 14], ['Dumplings', 9], ['Orange chicken', 6], ['Stir fry', 4], ['Egg rolls', 3]],
  ['Name a drink people order at a bar.', ['Beer', 31], ['Margarita', 17], ['Vodka soda', 12], ['Jack and Coke', 11], ['Wine', 10], ['Shots', 9], ['Martini', 6], ['Rum and Coke', 4]],
  ["Name something you'd find at a salad bar.", ['Lettuce', 26], ['Tomatoes', 17], ['Croutons', 14], ['Ranch / Dressing', 13], ['Cucumbers', 10], ['Cheese', 8], ['Bacon bits', 7], ['Eggs', 5]],
  ['Name a food people burn.', ['Toast', 39], ['Popcorn', 15], ['Pizza', 11], ['Cookies', 10], ['Bacon', 9], ['Rice', 7], ['Grilled cheese', 5], ['Eggs', 4]],
  ['Name a late-night food.', ['Pizza', 30], ['Tacos', 22], ['Burgers', 13], ['Cereal', 10], ['Fries', 8], ['Ramen', 7], ['Ice cream', 6], ['Burrito', 4]],
  ['Name something you dip in ranch.', ['Wings', 24], ['Pizza', 21], ['Carrots / Veggies', 20], ['Fries', 14], ['Chicken tenders', 12], ['Chips', 5], ['Mozzarella sticks', 4]],
  ["Name a food that's messy to eat.", ['Ribs', 23], ['Tacos', 19], ['Wings', 16], ['Spaghetti', 14], ['Burgers', 9], ['Sloppy joes', 8], ['Ice cream cone', 6], ['Corn on the cob', 5]],
  ['Name something people put in their coffee.', ['Creamer / Milk', 44], ['Sugar', 31], ['Flavored syrup', 9], ['Ice', 6], ['Whipped cream', 4], ['Cinnamon', 3], ['Liquor', 3]],
  ['Name a breakfast food.', ['Eggs', 26], ['Pancakes', 21], ['Bacon', 18], ['Cereal', 12], ['Waffles', 8], ['Toast', 6], ['Sausage', 5], ['Oatmeal', 4]],
  ['Name a food people say they hate but have never tried.', ['Sushi', 24], ['Liver', 16], ['Brussels sprouts', 14], ['Oysters', 13], ['Tofu', 11], ['Anchovies', 9], ['Snails', 8], ['Caviar', 5]],
  ["Name something you'd eat at a BBQ.", ['Burgers', 25], ['Ribs', 20], ['Hot dogs', 18], ['Chicken', 11], ['Potato salad', 9], ['Corn on the cob', 7], ['Brisket', 6], ['Baked beans', 4]],
  ['Name a reason to send food back at a restaurant.', ['Cold', 31], ['Undercooked', 24], ['Wrong order', 19], ['Hair in it', 12], ['Overcooked', 7], ['Too salty', 4], ['Bug in it', 3]],
  ["Name a food people eat when they're sick.", ['Soup', 54], ['Crackers', 17], ['Toast', 10], ['Popsicles', 6], ['Jell-O', 5], ['Oatmeal', 4], ['Rice', 2]],
  ['Name a food that comes in a can.', ['Soup', 24], ['Beans', 22], ['Tuna', 17], ['Corn', 13], ['Soda', 8], ['Chili', 6], ['Spam', 6], ['Peaches', 4]],
  ['Name a dessert.', ['Cake', 26], ['Ice cream', 25], ['Pie', 14], ['Brownies', 11], ['Cookies', 10], ['Cheesecake', 8], ['Donuts', 4], ['Pudding', 2]],
  ["Name something you'd order at a Mexican restaurant.", ['Tacos', 36], ['Burrito', 22], ['Enchiladas', 12], ['Chips and salsa', 11], ['Quesadilla', 8], ['Fajitas', 6], ['Margarita', 3], ['Nachos', 2]],
  ['Name a food you put syrup on.', ['Pancakes', 46], ['Waffles', 30], ['French toast', 15], ['Ice cream', 4], ['Fried chicken', 3], ['Oatmeal', 2]],
  ['Name something customers do that annoys a server.', ['Snap their fingers', 23], ["Don't tip", 22], ['Change their order', 14], ['Stay too long', 12], ['Let kids run wild', 10], ['Stay on their phone', 8], ['Split the check ten ways', 7], ['Send food back', 4]],
  ['Name a food people fight over the last piece of.', ['Pizza', 42], ['Cake', 13], ['Wings', 11], ['Fries', 10], ['Bacon', 9], ['Cookies', 7], ['Chicken nugget', 5], ['Garlic bread', 3]]
];

const SCREEN = [
  ['Name a type of movie.', ['Comedy', 26], ['Horror', 22], ['Action', 19], ['Romance', 12], ['Drama', 8], ['Sci-fi', 6], ['Animated', 4], ['Documentary', 3]],
  ['Name a superhero.', ['Superman', 24], ['Batman', 23], ['Spider-Man', 21], ['Iron Man', 10], ['Wonder Woman', 8], ['Captain America', 6], ['Hulk', 5], ['Thor', 3]],
  ['Name something that always happens in a horror movie.', ['Someone goes off alone', 24], ["The car won't start", 17], ['Someone trips running', 16], ['The lights go out', 13], ['No phone signal', 11], ['They split up', 9], ['The killer comes back', 6], ['They check out the noise', 4]],
  ['Name a famous cartoon character.', ['Mickey Mouse', 28], ['SpongeBob', 19], ['Bugs Bunny', 13], ['Homer Simpson', 11], ['Shrek', 9], ['Scooby-Doo', 8], ['Elsa', 7], ['Buzz Lightyear', 5]],
  ['Name an instrument people learn as kids.', ['Piano', 34], ['Guitar', 22], ['Recorder', 14], ['Violin', 11], ['Drums', 8], ['Trumpet', 5], ['Flute', 4], ['Clarinet', 2]],
  ["Name a reason you'd stop watching a show.", ['It got boring', 33], ['Favorite character left', 18], ['Too many seasons', 13], ['Bad writing', 12], ['No time', 9], ['Lost the password', 7], ['Too confusing', 5], ['It got canceled', 3]],
  ['Name something people do at a concert.', ['Sing along', 30], ['Dance', 21], ['Record on their phone', 20], ['Drink', 11], ['Scream', 8], ['Buy merch', 5], ['Wave a phone light', 3], ['Crowd surf', 2]],
  ['Name a streaming service.', ['Netflix', 44], ['Hulu', 15], ['Disney+', 13], ['Max / HBO', 9], ['Prime Video', 8], ['YouTube', 5], ['Peacock', 3], ['Apple TV+', 3]],
  ['Name a reality TV show.', ['Survivor', 18], ['The Bachelor', 17], ['The Kardashians', 15], ['Big Brother', 12], ['Love Island', 11], ['American Idol', 10], ['Jersey Shore', 9], ['Real Housewives', 8]],
  ['Name a movie that makes people cry.', ['Titanic', 27], ['The Notebook', 22], ['Marley & Me', 12], ['Up', 11], ['The Lion King', 9], ['Coco', 7], ['Forrest Gump', 6], ['Bambi', 5]],
  ['Name a job on a movie set.', ['Actor', 39], ['Director', 23], ['Stunt double', 11], ['Producer', 8], ['Camera operator', 7], ['Makeup artist', 5], ['Writer', 4], ['Extra', 3]],
  ['Name a song everyone knows the words to.', ['Happy Birthday', 26], ["Don't Stop Believin'", 16], ['Bohemian Rhapsody', 14], ['Sweet Caroline', 13], ['Mr. Brightside', 10], ['Twinkle Twinkle', 8], ['The national anthem', 7], ["Livin' on a Prayer", 6]],
  ['Name something you do while binge-watching a show.', ['Eat snacks', 36], ['Scroll on your phone', 20], ['Fall asleep', 15], ['Skip the intro', 10], ['Lie on the couch', 8], ['Ignore texts', 5], ['Order food', 4], ['Say "one more episode"', 2]],
  ['Name a famous movie villain.', ['Darth Vader', 28], ['The Joker', 23], ['Voldemort', 12], ['Thanos', 10], ['Hannibal Lecter', 8], ['Freddy Krueger', 7], ['Scar', 6], ['Michael Myers', 5]],
  ['Name a kind of music.', ['Rap / Hip-hop', 23], ['Country', 21], ['Rock', 19], ['Pop', 15], ['R&B', 8], ['Jazz', 6], ['Classical', 5], ['EDM', 3]],
  ['Name a TV game show.', ['Wheel of Fortune', 27], ['Jeopardy', 25], ['The Price Is Right', 20], ['Family Feud', 13], ['Deal or No Deal', 6], ['Millionaire', 5], ["Let's Make a Deal", 3]],
  ['Name something annoying people do at the movie theater.', ['Talk', 34], ['Use their phone', 27], ['Kick your seat', 13], ['Chew loudly', 9], ['Show up late', 6], ['Bring a crying baby', 5], ['Laugh too loud', 4], ['Spoil the ending', 2]],
  ['Name a movie series with a lot of sequels.', ['Fast & Furious', 26], ['Star Wars', 20], ['Harry Potter', 12], ['Marvel / Avengers', 12], ['Rocky', 9], ['Jurassic Park', 8], ['Saw', 7], ['Toy Story', 5]],
  ['Name a famous band.', ['The Beatles', 30], ['The Rolling Stones', 14], ['Queen', 13], ['Nirvana', 10], ['AC/DC', 9], ['Metallica', 8], ['Eagles', 8], ['Coldplay', 6]],
  ['Name something a DJ says.', ['Put your hands up!', 27], ['Make some noise!', 24], ["Let's go!", 14], ['Get on the dance floor!', 12], ['Last call!', 8], ['Any requests?', 7], ['Their own name', 5], ['This one is for the ladies!', 3]]
];

// Adults only. Off unless the host turns it on.
const LATE = [
  ['Name something people regret the morning after a wild night.', ['Texting their ex', 26], ['Drinking too much', 23], ['Who they went home with', 16], ['Spending too much', 12], ['What they posted', 9], ['That last shot', 7], ['What they ate', 4], ['A tattoo', 3]],
  ["Name a place people hook up that isn't a bedroom.", ['Car', 37], ['Shower', 16], ['Couch', 14], ['Beach', 10], ['Kitchen', 8], ['Movie theater', 6], ['Office', 5], ['Airplane', 3]],
  ['Name a red flag on a first date.', ['Rude to the waiter', 26], ['Talks about their ex', 22], ['On their phone all night', 15], ['Only talks about themselves', 13], ['Shows up late', 8], ['Drinks way too much', 7], ['"Forgot" their wallet', 6], ['Still lives with their ex', 3]],
  ["Name something people do drunk that they'd never do sober.", ['Sing karaoke', 22], ['Text their ex', 21], ['Dance on a table', 15], ['Cry', 11], ['Say "I love you"', 10], ['Fight', 8], ['Skinny dip', 7], ['Get a tattoo', 5]],
  ['Name a drinking game.', ['Beer pong', 36], ['Flip cup', 17], ['Kings', 14], ['Never have I ever', 11], ['Rage cage', 8], ['Quarters', 6], ['Power hour', 4], ['Edward Fortyhands', 3]],
  ["Name something you'd find in a bachelor's apartment.", ['Empty beer cans', 22], ['Video game console', 20], ['Pizza boxes', 16], ['Dirty laundry', 14], ['A giant TV', 11], ['One towel', 7], ['Protein powder', 6], ['A mattress on the floor', 4]],
  ['Name a lie people tell on dating apps.', ['Their height', 29], ['Their age', 22], ['Old photos', 17], ['Their job', 10], ['"I love hiking"', 8], ['"Just looking for friends"', 6], ['Their weight', 5], ['"I never do this"', 3]],
  ['Name a reason someone gets kicked out of a bar.', ['Fighting', 34], ['Too drunk', 28], ['Throwing up', 11], ['Not paying', 8], ['Harassing people', 7], ['Fake ID', 6], ['Dancing on the bar', 4], ['Sneaking in drinks', 2]],
  ['Name a hangover cure people swear by.', ['Greasy food', 27], ['Water', 21], ['Hair of the dog', 13], ['Gatorade', 12], ['Sleep', 10], ['Coffee', 8], ['Ibuprofen', 6], ['A cold shower', 3]],
  ["Name something people do to get someone's attention at a bar.", ['Buy them a drink', 33], ['Make eye contact', 19], ['Dance near them', 13], ['Use a pickup line', 12], ['Send a friend over', 9], ['Bump into them', 7], ['Laugh really loud', 4], ['Wave money around', 3]],
  ["Name a text you shouldn't send after midnight.", ['"You up?"', 38], ['"I miss you"', 24], ['Anything to your ex', 14], ['"I love you"', 9], ['A text to your boss', 7], ['A selfie', 5], ['"Come over"', 3]],
  ['Name something couples fight about.', ['Money', 28], ['Chores', 19], ['The in-laws', 13], ['Jealousy / The ex', 12], ['Where to eat', 10], ['The thermostat', 7], ['Phone time', 6], ['Driving', 5]],
  ['Name something you hide when your parents come over.', ['Alcohol', 28], ['The mess', 21], ['Your vape', 14], ['Your date', 11], ['Dirty laundry', 9], ['Bills', 7], ['A tattoo', 6], ['That one drawer', 4]],
  ['Name something people do in Vegas.', ['Gamble', 39], ['Drink', 21], ['See a show', 12], ['Get married', 10], ['Go to a club', 7], ['Lose money', 5], ['Pool party', 4], ['Hit the buffet', 2]],
  ['Name the worst place to run into your ex.', ["When you're on a date", 24], ['Grocery store', 19], ['The gym', 14], ['A wedding', 12], ['Work', 11], ['A bar', 9], ["Their parents' house", 6], ["The doctor's office", 5]],
  ['Name a reason a date ends early.', ['No chemistry', 27], ['Fake emergency call', 20], ['They were rude', 15], ['Too drunk', 11], ["Didn't match the photos", 10], ['Got sick', 7], ['The ex showed up', 6], ['Work in the morning', 4]],
  ["Name something people only do when nobody's home.", ['Walk around naked', 36], ['Sing loudly', 21], ['Dance', 13], ['Eat junk food', 9], ['Blast music', 8], ['Talk to themselves', 6], ['Snoop', 4], ['Skip the shower', 3]],
  ['Name something a good wingman does.', ['Hypes you up', 28], ['Distracts the friend', 24], ['Starts the conversation', 16], ['Buys a round', 10], ['Brags about you', 9], ['Leaves at the right time', 6], ['Takes the photo', 4], ['Drives everyone home', 3]],
  ['Name something people blame on alcohol.', ['Bad texts', 24], ['Hooking up', 20], ['Fighting', 14], ['Bad dancing', 12], ['Overspending', 10], ['Crying', 8], ['Saying "I love you"', 7], ['Falling down', 5]],
  ['Name a pickup line people actually use.', ['"Come here often?"', 31], ['"Can I buy you a drink?"', 26], ['"Fall from heaven?"', 16], ['"What\'s your sign?"', 9], ['"Are you a parking ticket?"', 7], ['"Do I know you?"', 6], ['"Nice shoes"', 3], ['"Hey"', 2]]
];

const HISTORY = [
  ['Name a U.S. president everyone knows.', ['George Washington', 31], ['Abraham Lincoln', 27], ['Barack Obama', 10], ['Donald Trump', 9], ['John F. Kennedy', 8], ['Franklin Roosevelt', 6], ['Thomas Jefferson', 5], ['Ronald Reagan', 4]],
  ["Name something you'd find in a medieval castle.", ['Knights / Armor', 22], ['A throne', 18], ['A moat', 15], ['A drawbridge', 13], ['A dungeon', 11], ['A king or queen', 9], ['Swords', 7], ['Towers', 5]],
  ['Name an ancient civilization.', ['Egyptians', 30], ['Romans', 26], ['Greeks', 21], ['Mayans', 8], ['Aztecs', 6], ['Chinese', 4], ['Mesopotamians', 3], ['Persians', 2]],
  ['Name something associated with ancient Egypt.', ['Pyramids', 41], ['Mummies', 21], ['Pharaohs', 12], ['The Nile', 8], ['The Sphinx', 7], ['Hieroglyphics', 5], ['Cleopatra', 4], ['King Tut', 2]],
  ['Name a famous explorer.', ['Christopher Columbus', 38], ['Lewis and Clark', 16], ['Magellan', 12], ['Marco Polo', 11], ['Neil Armstrong', 8], ['Captain Cook', 6], ['Amelia Earhart', 5], ['Leif Erikson', 4]],
  ['Name an invention that changed the world.', ['The internet', 22], ['The light bulb', 20], ['The car', 15], ['The telephone', 13], ['The wheel', 10], ['The airplane', 8], ['The printing press', 7], ['The computer', 5]],
  ['Name a war people learn about in school.', ['World War II', 33], ['The Civil War', 24], ['The Revolutionary War', 17], ['World War I', 12], ['Vietnam', 7], ['The Cold War', 4], ['The War of 1812', 3]],
  ['Name something people used before cell phones.', ['Landline phone', 31], ['Pay phone', 21], ['Letters', 15], ['Pager', 11], ['Paper maps', 9], ['Phone book', 6], ['Camera', 4], ['Alarm clock', 3]],
  ['Name a famous king or queen.', ['Queen Elizabeth', 36], ['Henry VIII', 17], ['Cleopatra', 14], ['King Arthur', 10], ['Queen Victoria', 8], ['King Tut', 6], ['King Charles', 5], ['Louis XIV', 4]],
  ['Name something a cowboy had in the Old West.', ['Horse', 28], ['Hat', 22], ['Revolver', 19], ['Boots', 11], ['Lasso', 9], ['Spurs', 5], ['Bandana', 3], ['Saddle', 3]],
  ['Name a decade people get nostalgic about.', ['The 80s', 31], ['The 90s', 29], ['The 70s', 15], ['The 60s', 11], ['The 50s', 7], ['The 2000s', 5], ['The 20s', 2]],
  ['Name something pirates are known for.', ['Treasure', 26], ['Eye patch', 17], ['Parrot', 13], ['Ships', 12], ['Peg leg', 10], ['Saying "Arrr"', 9], ['Swords', 7], ['Skull flag', 6]],
  ['Name a famous landmark built long ago.', ['The Pyramids', 29], ['Great Wall of China', 22], ['The Colosseum', 15], ['Stonehenge', 12], ['Eiffel Tower', 8], ['Taj Mahal', 6], ['Statue of Liberty', 5], ['The Parthenon', 3]],
  ['Name something people did for fun before TV.', ['Read', 24], ['Listened to the radio', 21], ['Played cards', 16], ['Danced', 11], ['Played outside', 10], ['Told stories', 8], ['Played music', 6], ['Went to the theater', 4]],
  ['Name a famous person on U.S. money.', ['George Washington', 34], ['Abraham Lincoln', 24], ['Ben Franklin', 17], ['Alexander Hamilton', 9], ['Andrew Jackson', 8], ['Thomas Jefferson', 4], ['Ulysses Grant', 4]],
  ["Name something you'd see in a history museum.", ['Dinosaur bones', 24], ['Old weapons', 18], ['Mummies', 15], ['Paintings', 12], ['Old documents', 10], ['Pottery', 8], ['Statues', 7], ['Old clothes', 6]],
  ['Name a job people had 200 years ago.', ['Farmer', 33], ['Blacksmith', 24], ['Soldier', 10], ['Carpenter', 9], ['Sailor', 8], ['Teacher', 6], ['Miner', 5], ['Doctor', 5]],
  ['Name a famous ship.', ['Titanic', 51], ['Mayflower', 17], ['Santa Maria', 9], ['Black Pearl', 7], ["Noah's Ark", 5], ['USS Constitution', 5], ['Lusitania', 3], ['Bismarck', 3]],
  ['Name something that makes you think of ancient Rome.', ['The Colosseum', 27], ['Gladiators', 22], ['Togas', 13], ['Julius Caesar', 12], ['Roman numerals', 9], ['Chariots', 7], ['Roads / Aqueducts', 6], ['Roman gods', 4]],
  ['Name a famous inventor or scientist.', ['Albert Einstein', 29], ['Thomas Edison', 22], ['Isaac Newton', 13], ['Nikola Tesla', 11], ['Ben Franklin', 9], ['Galileo', 6], ['Marie Curie', 5], ['Alexander Graham Bell', 5]]
];

const ANIMALS = [
  ['Name an animal people keep as a pet.', ['Dog', 41], ['Cat', 32], ['Fish', 9], ['Bird', 6], ['Hamster', 5], ['Rabbit', 3], ['Turtle', 2], ['Snake', 2]],
  ['Name an animal with stripes.', ['Zebra', 46], ['Tiger', 31], ['Skunk', 8], ['Bee', 6], ['Raccoon', 4], ['Chipmunk', 3], ['Clownfish', 2]],
  ['Name an animal people are scared of.', ['Snake', 27], ['Spider', 24], ['Shark', 17], ['Bear', 11], ['Lion', 7], ['Alligator', 6], ['Wolf', 5], ['Bat', 3]],
  ['Name an animal that lives in the ocean.', ['Shark', 26], ['Whale', 22], ['Dolphin', 20], ['Octopus', 9], ['Fish', 8], ['Jellyfish', 6], ['Sea turtle', 5], ['Crab', 4]],
  ["Name an animal you'd see on a farm.", ['Cow', 32], ['Pig', 21], ['Chicken', 18], ['Horse', 13], ['Sheep', 7], ['Goat', 5], ['Duck', 3], ['Donkey', 1]],
  ["Name an animal that's really fast.", ['Cheetah', 52], ['Horse', 12], ['Rabbit', 9], ['Greyhound', 7], ['Falcon', 6], ['Lion', 5], ['Deer', 5], ['Ostrich', 4]],
  ["Name something a dog does when it's happy.", ['Wags its tail', 48], ['Jumps', 14], ['Licks you', 13], ['Barks', 9], ['Runs in circles', 7], ['Rolls over', 5], ['Pants', 4]],
  ['Name an animal that can fly.', ['Bird', 31], ['Eagle', 19], ['Bat', 16], ['Bee', 9], ['Butterfly', 9], ['Owl', 6], ['Parrot', 5], ['Duck', 5]],
  ['Name something a cat does that drives its owner crazy.', ['Scratches furniture', 30], ['Knocks things off tables', 23], ['Wakes you up early', 13], ['Meows at night', 11], ['Sheds', 8], ['Ignores you', 6], ['Sits on the keyboard', 5], ['Bites', 4]],
  ['Name an animal with a long tail.', ['Monkey', 28], ['Cat', 16], ['Horse', 13], ['Rat', 12], ['Kangaroo', 10], ['Lizard', 8], ['Dog', 7], ['Peacock', 6]],
  ['Name an animal found in Africa.', ['Lion', 29], ['Elephant', 25], ['Giraffe', 17], ['Zebra', 12], ['Hippo', 6], ['Rhino', 5], ['Cheetah', 4], ['Gorilla', 2]],
  ['Name what a baby animal is called.', ['Puppy', 31], ['Kitten', 26], ['Calf', 11], ['Cub', 10], ['Chick', 8], ['Foal', 5], ['Lamb', 5], ['Piglet', 4]],
  ['Name an animal that sleeps a lot.', ['Bear', 49], ['Sloth', 15], ['Cat', 12], ['Koala', 9], ['Squirrel', 5], ['Bat', 4], ['Groundhog', 4], ['Turtle', 2]],
  ['Name an animal that makes a loud noise.', ['Lion', 23], ['Dog', 19], ['Rooster', 15], ['Elephant', 13], ['Donkey', 9], ['Monkey', 8], ['Wolf', 7], ['Parrot', 6]],
  ['Name an animal with a shell.', ['Turtle', 48], ['Snail', 18], ['Crab', 14], ['Clam / Oyster', 8], ['Lobster', 5], ['Armadillo', 4], ['Hermit crab', 3]],
  ['Name something you need when you get a puppy.', ['Food', 24], ['Leash', 20], ['Bed / Crate', 15], ['Toys', 13], ['Collar', 10], ['Bowls', 8], ['Treats', 6], ['Patience', 4]],
  ['Name an animal that lives in the jungle.', ['Monkey', 29], ['Tiger', 22], ['Snake', 14], ['Parrot', 10], ['Gorilla', 9], ['Jaguar', 7], ['Elephant', 5], ['Sloth', 4]],
  ["Name an animal that's black and white.", ['Zebra', 28], ['Panda', 27], ['Penguin', 18], ['Skunk', 11], ['Cow', 7], ['Orca', 5], ['Dalmatian', 4]],
  ['Name a bug people hate.', ['Mosquito', 28], ['Spider', 21], ['Cockroach', 18], ['Fly', 11], ['Wasp / Bee', 9], ['Ant', 6], ['Tick', 4], ['Bed bug', 3]],
  ['Name an animal with big ears.', ['Elephant', 44], ['Rabbit', 28], ['Donkey', 8], ['Fox', 6], ['Bat', 5], ['Mouse', 5], ['Dog', 4]]
];

// Easy ones written for younger players.
const KIDS = [
  ['Name something you bring to school.', ['Backpack', 31], ['Lunch', 21], ['Pencils', 16], ['Homework', 10], ['Books', 8], ['Water bottle', 6], ['Notebook', 5], ['Crayons', 3]],
  ['Name a food kids love.', ['Pizza', 30], ['Chicken nuggets', 19], ['Mac and cheese', 15], ['Ice cream', 12], ['Candy', 9], ['Hot dogs', 6], ['French fries', 5], ['Cookies', 4]],
  ['Name a color in the rainbow.', ['Red', 26], ['Blue', 22], ['Yellow', 14], ['Green', 13], ['Purple', 11], ['Orange', 10], ['Indigo', 4]],
  ['Name something kids do at recess.', ['Play tag', 28], ['Swing', 21], ['Play ball', 16], ['Go down the slide', 11], ['Run around', 9], ['Monkey bars', 7], ['Jump rope', 5], ['Talk to friends', 3]],
  ['Name something you find at a playground.', ['Slide', 31], ['Swings', 29], ['Monkey bars', 13], ['Sandbox', 9], ['Seesaw', 7], ['Climbing wall', 5], ['Merry-go-round', 4], ['Benches', 2]],
  ['Name a reason a kid gets in trouble.', ['Not listening', 24], ['Fighting with a sibling', 20], ['Lying', 13], ['Messy room', 12], ['Talking back', 10], ['Not doing homework', 9], ['Making a mess', 7], ['Staying up late', 5]],
  ['Name something you do before bed.', ['Brush your teeth', 37], ['Put on pajamas', 20], ['Read a story', 16], ['Take a bath', 11], ['Say goodnight', 7], ['Get a drink of water', 5], ['Turn on a night-light', 4]],
  ["Name something you'd see at a birthday party.", ['Cake', 34], ['Balloons', 23], ['Presents', 18], ['Candles', 8], ['Party hats', 6], ['Piñata', 5], ['Games', 4], ['A clown', 2]],
  ['Name a chore kids have to do.', ['Clean their room', 34], ['Do the dishes', 17], ['Take out the trash', 14], ['Make the bed', 12], ['Feed the pet', 9], ['Set the table', 6], ['Fold laundry', 5], ['Vacuum', 3]],
  ['Name something kids want for their birthday.', ['Toys', 26], ['Video games', 22], ['Money', 13], ['A bike', 10], ['A phone', 9], ['A puppy', 8], ['LEGO', 7], ['Clothes', 5]],
  ['Name something scary that could be under the bed.', ['A monster', 54], ['A spider', 14], ['The dark', 9], ['A ghost', 8], ['Dust bunnies', 6], ['A snake', 5], ['Old socks', 4]],
  ['Name something you do at the beach.', ['Swim', 28], ['Build a sandcastle', 27], ['Find seashells', 13], ['Play in the waves', 11], ['Dig a hole', 8], ['Eat snacks', 6], ['Fly a kite', 4], ['Get sunburned', 3]],
  ['Name a game you play outside.', ['Tag', 27], ['Hide and seek', 24], ['Soccer', 14], ['Basketball', 11], ['Kickball', 8], ['Catch', 7], ['Hopscotch', 5], ['Jump rope', 4]],
  ['Name a vegetable.', ['Carrot', 26], ['Broccoli', 22], ['Corn', 14], ['Peas', 10], ['Potato', 9], ['Lettuce', 7], ['Tomato', 7], ['Cucumber', 5]],
  ["Name something that's hard to share.", ['Toys', 28], ['Candy', 21], ['The tablet', 15], ['The TV remote', 10], ['Dessert', 9], ['The front seat', 7], ['Your room', 6], ['Your friends', 4]],
  ['Name a job kids want when they grow up.', ['Doctor', 17], ['YouTuber', 16], ['Teacher', 14], ['Firefighter', 13], ['Athlete', 12], ['Police officer', 10], ['Astronaut', 10], ['Vet', 8]],
  ["Name something to do when it's raining.", ['Watch TV', 25], ['Play video games', 20], ['Play board games', 14], ['Jump in puddles', 12], ['Read', 9], ['Draw or color', 8], ['Build a fort', 7], ['Take a nap', 5]],
  ['Name something a teacher says a lot.', ['Be quiet', 28], ['Sit down', 19], ['Raise your hand', 17], ['Pay attention', 12], ['Line up', 9], ['Good job', 7], ['Eyes on me', 5], ['No running', 3]],
  ['Name a treat from the ice cream truck.', ['Ice cream cone', 26], ['Popsicle', 23], ['Ice cream sandwich', 17], ['Snow cone', 12], ['Fudge bar', 8], ['Push-up pop', 6], ['Drumstick', 5], ['Slushie', 3]],
  ['Name something with wheels you can ride.', ['Bike', 38], ['Scooter', 21], ['Skateboard', 15], ['Roller skates', 9], ['Wagon', 6], ['Car', 5], ['Go-kart', 4], ['Tricycle', 2]]
];

/* ---- second helping: 20 more for every themed pack ---- */

const SPORTS2 = [
  ['Name a sport played on ice.', ['Hockey', 46], ['Figure skating', 24], ['Curling', 12], ['Speed skating', 9], ['Ice fishing', 5], ['Bobsled', 4]],
  ["Name something you'd find in a gym.", ['Treadmill', 27], ['Dumbbells', 24], ['Weight bench', 13], ['Mirrors', 11], ['Exercise bike', 9], ['Yoga mats', 7], ['Water fountain', 5], ['Towels', 4]],
  ['Name a famous basketball player.', ['Michael Jordan', 34], ['LeBron James', 28], ['Kobe Bryant', 15], ["Shaquille O'Neal", 8], ['Stephen Curry', 7], ['Magic Johnson', 4], ['Larry Bird', 4]],
  ['Name something a fan yells at the referee.', ["You're blind!", 29], ["That's a foul!", 21], ['Boo!', 17], ['Come on!', 12], ['Are you kidding me?', 9], ['Get some glasses!', 7], ['Terrible call!', 5]],
  ['Name a sport with a net.', ['Tennis', 31], ['Volleyball', 26], ['Basketball', 16], ['Soccer', 11], ['Badminton', 7], ['Hockey', 5], ['Ping-pong', 4]],
  ['Name something athletes drink.', ['Water', 36], ['Gatorade', 33], ['Protein shake', 14], ['Energy drink', 8], ['Chocolate milk', 4], ['Coffee', 3], ['Coconut water', 2]],
  ['Name a reason a game gets delayed.', ['Rain', 41], ['Lightning', 19], ['An injury', 14], ['Snow', 9], ['A fan on the field', 7], ['Power outage', 6], ['A fight', 4]],
  ['Name a sport in the Winter Olympics.', ['Skiing', 26], ['Figure skating', 22], ['Hockey', 19], ['Snowboarding', 13], ['Bobsled', 8], ['Curling', 6], ['Speed skating', 4], ['Luge', 2]],
  ['Name something on a soccer field.', ['Goals', 34], ['The ball', 22], ['Grass', 13], ['Referee', 10], ['Painted lines', 8], ['Corner flags', 6], ['Players', 4], ['Benches', 3]],
  ['Name a piece of protective gear.', ['Helmet', 37], ['Shin guards', 15], ['Mouthguard', 14], ['Shoulder pads', 12], ['Knee pads', 9], ['Cup', 6], ['Gloves', 4], ['Goggles', 3]],
  ['Name a sport that takes a long time to play.', ['Golf', 31], ['Baseball', 27], ['Cricket', 15], ['Football', 10], ['A marathon', 8], ['Tennis', 5], ['NASCAR', 4]],
  ['Name something a golfer carries.', ['Clubs', 39], ['Balls', 22], ['Tees', 15], ['Glove', 9], ['Towel', 6], ['Scorecard', 5], ['Water', 4]],
  ['Name something you do at a bowling alley besides bowl.', ['Eat', 28], ['Drink', 24], ['Play arcade games', 18], ['Rent shoes', 11], ['Play pool', 8], ['Talk trash', 6], ['Watch other lanes', 5]],
  ['Name a famous sports movie.', ['Rocky', 26], ['Remember the Titans', 15], ['The Sandlot', 14], ['Space Jam', 12], ['Rudy', 10], ['Field of Dreams', 9], ['The Blind Side', 8], ['Happy Gilmore', 6]],
  ['Name a sport that uses a stick.', ['Hockey', 38], ['Lacrosse', 19], ['Golf', 13], ['Pool', 11], ['Baseball', 9], ['Field hockey', 6], ['Polo', 4]],
  ['Name something a cheerleader does.', ['Chants', 29], ['Flips', 21], ['Shakes pom-poms', 18], ['Dances', 12], ['Builds a pyramid', 9], ['High kicks', 6], ['Smiles', 5]],
  ['Name something people do at the gym that annoys everyone.', ['Hog the machines', 26], ["Don't wipe equipment", 23], ['Grunt loudly', 17], ['Film themselves', 11], ['Talk on the phone', 9], ['Drop weights', 7], ['Give unwanted advice', 4], ['Stare', 3]],
  ['Name an animal that teams use as a mascot.', ['Bulldog', 22], ['Tiger', 20], ['Eagle', 17], ['Bear', 13], ['Wildcat', 9], ['Lion', 8], ['Hawk', 6], ['Wolf', 5]],
  ['Name an exciting way for a game to end.', ['Buzzer beater', 27], ['Overtime win', 19], ['Walk-off home run', 15], ['Knockout', 12], ['Penalty kicks', 10], ['Last-second field goal', 7], ['Hail Mary', 6], ['A comeback', 4]],
  ['Name the first sport most kids play.', ['Soccer', 38], ['T-ball', 23], ['Basketball', 15], ['Swimming', 8], ['Gymnastics', 7], ['Football', 5], ['Tennis', 4]]
];

const CARS2 = [
  ["Name something you'd find in a car's trunk.", ['Spare tire', 33], ['Jumper cables', 17], ['Groceries', 12], ['Jack', 10], ['Tools', 9], ['Blanket', 7], ['Gym bag', 6], ['Junk', 6]],
  ['Name a reason people honk.', ['The light turned green', 29], ['Someone cut them off', 26], ['Saying hello', 13], ['Slow driver', 12], ['Almost crashed', 9], ['Road rage', 6], ['A wedding', 5]],
  ['Name a type of vehicle.', ['Car', 24], ['Truck', 22], ['SUV', 17], ['Van', 12], ['Motorcycle', 10], ['Bus', 7], ['Convertible', 5], ['RV', 3]],
  ['Name something on a car you have to replace.', ['Tires', 31], ['Oil', 20], ['Battery', 17], ['Brakes', 13], ['Wiper blades', 9], ['Headlights', 5], ['Air filter', 3], ['Spark plugs', 2]],
  ['Name a road sign.', ['Stop', 44], ['Yield', 17], ['Speed limit', 15], ['One way', 8], ['Do not enter', 6], ['Deer crossing', 4], ['School zone', 4], ['Exit', 2]],
  ['Name something people do in the car on a long drive.', ['Sing', 24], ['Sleep', 21], ['Eat snacks', 17], ['Play road games', 12], ['Listen to podcasts', 10], ['Talk', 8], ['Argue', 5], ['Look out the window', 3]],
  ['Name a place people get stuck in traffic.', ['The freeway', 37], ['Downtown', 18], ['A bridge', 12], ['School pickup line', 10], ['Construction zone', 9], ['Stadium parking lot', 7], ['A tunnel', 4], ['The drive-thru', 3]],
  ['Name something a car salesman says.', ['"It\'s a great deal"', 27], ['"Low mileage"', 19], ['"Let me ask my manager"', 17], ['"What\'s your budget?"', 12], ['"Take it for a spin"', 10], ['"One owner"', 8], ['"It won\'t last long"', 7]],
  ['Name a famous car race or kind of racing.', ['Daytona 500', 26], ['Indy 500', 24], ['NASCAR', 19], ['Formula 1', 14], ['Le Mans', 8], ['Monaco Grand Prix', 5], ['Drag racing', 4]],
  ["Name something you'd see at a car wash.", ['Soap suds', 29], ['Big brushes', 21], ['Spraying water', 17], ['Vacuums', 13], ['Towels', 8], ['Air fresheners', 6], ['A line of cars', 6]],
  ['Name something that distracts drivers.', ['Their phone', 46], ['Kids in the back', 14], ['Food', 12], ['The radio', 9], ['Billboards', 7], ['GPS', 5], ['Other drivers', 4], ['A wreck on the road', 3]],
  ["Name something you learn in driver's ed.", ['Parallel parking', 27], ['Stopping at stop signs', 17], ['Using your blinker', 15], ['Checking mirrors', 13], ['Speed limits', 10], ['Three-point turn', 8], ['Hands at 10 and 2', 6], ['Merging', 4]],
  ['Name a car a teenager wishes they had.', ['Mustang', 22], ['Tesla', 19], ['Jeep', 16], ['Camaro', 12], ['BMW', 10], ['Lamborghini', 9], ['A big truck', 7], ['Corvette', 5]],
  ['Name something that makes a car smell bad.', ['Old fast food', 31], ['Smoke', 22], ['Wet dog', 14], ['Gym clothes', 12], ['Spilled milk', 9], ['Feet', 6], ['Mildew', 4], ['Too much air freshener', 2]],
  ['Name something a tow truck driver sees a lot.', ['Flat tires', 26], ['Dead batteries', 22], ['Wrecked cars', 19], ['Cars in ditches', 11], ['Keys locked inside', 9], ['Illegally parked cars', 8], ['Angry owners', 5]],
  ['Name something on the outside of a car.', ['Tires', 21], ['Headlights', 18], ['Bumper', 15], ['Mirrors', 13], ['License plate', 11], ['Door handles', 8], ['Antenna', 7], ['Windshield wipers', 7]],
  ['Name a bumper sticker you see a lot.', ['Baby on board', 24], ['Honor student', 18], ['Stick-figure family', 16], ['A sports team', 13], ['Political ones', 11], ['26.2', 7], ['Coexist', 6], ['A band', 5]],
  ['Name a place you hate to park.', ['Downtown', 26], ['The mall', 19], ['The airport', 17], ['A parking garage', 13], ['On a hill', 9], ['Costco', 7], ['The beach', 5], ['The hospital', 4]],
  ['Name something a motorcycle rider wears.', ['Helmet', 41], ['Leather jacket', 24], ['Gloves', 12], ['Boots', 10], ['Goggles', 7], ['Jeans', 4], ['Bandana', 2]],
  ['Name something that slows you down on the highway.', ['Traffic', 29], ['Construction', 24], ['An accident', 17], ['A slow truck', 12], ['Police', 8], ['Bad weather', 6], ['Toll booth', 4]]
];

const HOLIDAYS2 = [
  ['Name something people do on Christmas morning.', ['Open presents', 49], ['Eat breakfast', 16], ['Drink coffee', 9], ['Check stockings', 9], ['Take pictures', 6], ['Go to church', 5], ['Stay in pajamas', 4], ['Call family', 2]],
  ['Name a Thanksgiving tradition.', ['Eating turkey', 31], ['Watching football', 22], ['Saying thanks', 13], ['Watching the parade', 11], ['Taking a nap', 9], ['Breaking the wishbone', 6], ['Black Friday plans', 5], ['Pie', 3]],
  ["Name something you'd see at a Fourth of July cookout.", ['Hot dogs', 24], ['Burgers', 22], ['Flags', 15], ['Fireworks', 13], ['Watermelon', 10], ['Beer', 7], ['Sparklers', 5], ['Corn on the cob', 4]],
  ['Name a Halloween decoration.', ['Pumpkins', 31], ['Skeletons', 19], ['Spiderwebs', 16], ['Ghosts', 12], ['Tombstones', 8], ['Witches', 6], ['Bats', 5], ['Fog machine', 3]],
  ['Name something kids do on Halloween.', ['Trick-or-treat', 46], ['Wear costumes', 22], ['Eat candy', 14], ['Carve pumpkins', 7], ['Go to a party', 5], ['Trade candy', 4], ['Scare people', 2]],
  ['Name a Christmas song.', ['Jingle Bells', 30], ['All I Want for Christmas', 19], ['Silent Night', 14], ['Rudolph', 10], ['Frosty the Snowman', 9], ['Deck the Halls', 7], ['White Christmas', 6], ['Feliz Navidad', 5]],
  ["Name something people do on New Year's Day.", ['Sleep in', 28], ['Watch football', 19], ['Nurse a hangover', 17], ['Start a diet', 11], ['Eat a big meal', 9], ['Take down decorations', 7], ['Go to the gym', 5], ['Watch the parade', 4]],
  ['Name a holiday people get off work.', ['Christmas', 31], ['Thanksgiving', 22], ['Fourth of July', 14], ["New Year's Day", 11], ['Labor Day', 9], ['Memorial Day', 8], ['MLK Day', 3], ["Presidents' Day", 2]],
  ["Name something that's hard about hosting the holidays.", ['Cooking', 31], ['Cleaning', 22], ['Too many people', 13], ['The cost', 11], ['Family drama', 9], ['Not enough chairs', 6], ['The dishes after', 5], ['Picky eaters', 3]],
  ['Name a place people go for spring break.', ['Florida', 27], ['Cancún / Mexico', 24], ['The beach', 17], ['Las Vegas', 9], ['Hawaii', 8], ['The lake', 6], ['Home', 5], ['Skiing', 4]],
  ['Name something people do on Easter.', ['Hunt for eggs', 36], ['Go to church', 21], ['Eat a big dinner', 14], ['Dye eggs', 12], ['Eat candy', 8], ['Photos with the bunny', 5], ['Dress up', 4]],
  ["Name something you'd find in a Christmas stocking.", ['Candy', 33], ['Small toys', 16], ['Socks', 12], ['An orange', 9], ['Gift cards', 9], ['Lip balm', 7], ['Coal', 7], ['Batteries', 5]],
  ["Name a Father's Day gift.", ['A tie', 24], ['Tools', 20], ['Grilling gear', 15], ['A card', 12], ['Golf stuff', 9], ['Socks', 8], ['A mug', 7], ['Cologne', 5]],
  ['Name something people do on a three-day weekend.', ['Barbecue', 32], ['Go to the lake', 21], ['Camp', 13], ['Shop the sales', 11], ['Travel', 9], ['Sleep in', 6], ['Yard work', 5], ['Watch a parade', 3]],
  ["Name something that's on sale right after Christmas.", ['Decorations', 27], ['Wrapping paper', 21], ['Candy', 14], ['Toys', 12], ['Clothes', 10], ['Lights', 7], ['Fake trees', 5], ['Electronics', 4]],
  ["Name something couples do on Valentine's Day.", ['Go to dinner', 34], ['Give flowers', 20], ['Give chocolate', 15], ['Exchange cards', 11], ['Watch a movie', 8], ['Get engaged', 5], ['Stay home', 4], ['Forget the day', 3]],
  ['Name a reason people dread the office holiday party.', ['Awkward small talk', 27], ['The boss is there', 19], ['Bad gift exchange', 14], ['Someone gets too drunk', 12], ["It's after hours", 10], ['Bad food', 8], ['Having to dress up', 6], ['Karaoke', 4]],
  ['Name something people do with Christmas lights.', ['Hang them on the house', 31], ['Wrap the tree', 27], ['Untangle them', 18], ['Find the dead bulb', 9], ['Drive around to see them', 6], ['Leave them up all year', 5], ['Put them on a timer', 4]],
  ['Name a food people only eat around the holidays.', ['Fruitcake', 18], ['Eggnog', 17], ['Pumpkin pie', 16], ['Candy canes', 13], ['Stuffing', 12], ['Cranberry sauce', 10], ['Gingerbread', 8], ['Ham', 6]],
  ['Name something a mall Santa has to deal with.', ['Crying kids', 34], ['Kids pulling his beard', 18], ['Long lines', 14], ['Getting peed on', 11], ['The hot suit', 9], ['Impossible gift requests', 7], ['Sneezing kids', 4], ['Sore knees', 3]]
];

const FOOD2 = [
  ['Name a kind of pasta.', ['Spaghetti', 34], ['Macaroni', 17], ['Penne', 14], ['Lasagna', 11], ['Fettuccine', 9], ['Ravioli', 7], ['Bow tie', 5], ['Angel hair', 3]],
  ['Name something you put on a baked potato.', ['Butter', 29], ['Sour cream', 26], ['Cheese', 19], ['Bacon bits', 12], ['Chives', 6], ['Chili', 4], ['Broccoli', 2], ['Salt', 2]],
  ['Name a fruit people put in a smoothie.', ['Banana', 29], ['Strawberry', 28], ['Blueberry', 14], ['Mango', 11], ['Pineapple', 8], ['Peach', 4], ['Raspberry', 3], ['Kiwi', 3]],
  ['Name a kind of sandwich.', ['PB&J', 22], ['Ham and cheese', 18], ['Turkey', 16], ['BLT', 13], ['Grilled cheese', 11], ['Club', 8], ['Tuna', 6], ['Philly cheesesteak', 6]],
  ['Name something you eat at the fair.', ['Corn dog', 23], ['Funnel cake', 22], ['Cotton candy', 17], ['Turkey leg', 11], ['Fried Oreos', 9], ['Caramel apple', 7], ['Nachos', 6], ['Lemonade', 5]],
  ['Name a food you eat with a spoon.', ['Soup', 31], ['Cereal', 26], ['Ice cream', 17], ['Yogurt', 10], ['Oatmeal', 7], ['Pudding', 4], ['Chili', 3], ['Jell-O', 2]],
  ['Name a spicy food.', ['Hot wings', 24], ['Jalapeños', 21], ['Salsa', 15], ['Curry', 12], ['Hot sauce', 11], ['Chili', 7], ['Hot Cheetos', 6], ['Wasabi', 4]],
  ['Name something that goes in a taco.', ['Meat', 28], ['Cheese', 21], ['Lettuce', 15], ['Salsa', 12], ['Tomato', 8], ['Sour cream', 7], ['Onions', 5], ['Cilantro', 4]],
  ['Name something people order at a coffee shop.', ['Latte', 27], ['Black coffee', 21], ['Iced coffee', 15], ['A muffin or pastry', 11], ['Frappuccino', 9], ['Tea', 7], ['Cappuccino', 6], ['Hot chocolate', 4]],
  ['Name a food that makes your breath smell.', ['Garlic', 39], ['Onions', 31], ['Tuna / Fish', 11], ['Coffee', 8], ['Cheese', 5], ['Eggs', 3], ['Curry', 3]],
  ["Name something you'd find in a kid's lunchbox.", ['Sandwich', 34], ['Chips', 17], ['Fruit', 15], ['Juice box', 12], ['Cookies', 8], ['String cheese', 6], ['Carrots', 4], ['A note from Mom', 4]],
  ['Name a fast food restaurant.', ["McDonald's", 33], ['Taco Bell', 14], ['Chick-fil-A', 13], ['Burger King', 11], ["Wendy's", 10], ['In-N-Out', 8], ['Subway', 6], ['KFC', 5]],
  ['Name something you add to make food taste better.', ['Salt', 31], ['Butter', 17], ['Hot sauce', 14], ['Cheese', 12], ['Garlic', 10], ['Ketchup', 7], ['Pepper', 5], ['Ranch', 4]],
  ['Name something people do while cooking dinner.', ['Listen to music', 24], ['Taste as they go', 21], ['Drink wine', 16], ['Watch TV', 11], ['Follow a recipe', 10], ['Talk on the phone', 8], ['Make a mess', 6], ['Burn something', 4]],
  ['Name a kitchen appliance.', ['Microwave', 24], ['Oven / Stove', 21], ['Refrigerator', 18], ['Toaster', 12], ['Blender', 9], ['Air fryer', 7], ['Dishwasher', 5], ['Coffee maker', 4]],
  ['Name a food that comes on a stick.', ['Corn dog', 34], ['Popsicle', 22], ['Kebab', 14], ['Caramel apple', 10], ['Lollipop', 8], ['Cake pop', 5], ['Fudge bar', 4], ['Cotton candy', 3]],
  ['Name a drink that comes in a can.', ['Soda', 38], ['Beer', 29], ['Energy drink', 13], ['Sparkling water', 9], ['Iced tea', 5], ['Juice', 3], ['Cold brew', 3]],
  ["Name something you'd see on a restaurant table.", ['Salt and pepper', 29], ['Napkins', 20], ['Silverware', 16], ['Menus', 12], ['Ketchup', 9], ['Water glasses', 7], ['A candle', 4], ['Sugar packets', 3]],
  ['Name a food people either love or hate.', ['Pineapple on pizza', 24], ['Olives', 16], ['Cilantro', 14], ['Mushrooms', 13], ['Black licorice', 11], ['Sushi', 9], ['Blue cheese', 7], ['Mayo', 6]],
  ['Name something you buy at a bakery.', ['Bread', 26], ['Cake', 22], ['Donuts', 17], ['Cookies', 13], ['Cupcakes', 9], ['Croissants', 6], ['Pie', 4], ['Bagels', 3]]
];

const SCREEN2 = [
  ['Name a Disney movie.', ['The Lion King', 24], ['Frozen', 21], ['Aladdin', 12], ['Toy Story', 11], ['Moana', 10], ['Beauty and the Beast', 9], ['Cinderella', 7], ['Finding Nemo', 6]],
  ['Name a TV show everyone has seen.', ['Friends', 26], ['The Office', 22], ['Game of Thrones', 12], ['Seinfeld', 10], ['Breaking Bad', 9], ['The Simpsons', 8], ['Stranger Things', 7], ['SpongeBob', 6]],
  ['Name a famous singer.', ['Taylor Swift', 26], ['Beyoncé', 17], ['Michael Jackson', 15], ['Elvis', 11], ['Drake', 9], ['Adele', 8], ['Rihanna', 7], ['Justin Bieber', 7]],
  ['Name something you see in every action movie.', ['Explosions', 29], ['A car chase', 24], ['A fight scene', 15], ['Guns', 11], ['A villain', 8], ['A helicopter', 5], ['Slow-motion walk', 5], ['One-liners', 3]],
  ['Name a movie monster.', ['Godzilla', 26], ['King Kong', 21], ['Frankenstein', 15], ['Dracula', 13], ['Jaws', 9], ['The Mummy', 6], ['Werewolf', 5], ['Alien', 5]],
  ['Name a job TV characters always seem to have.', ['Doctor', 29], ['Cop / Detective', 27], ['Lawyer', 17], ['Teacher', 8], ['Firefighter', 7], ['Chef', 5], ['Bartender', 4], ['Reporter', 3]],
  ['Name something people do during commercials.', ['Check their phone', 31], ['Get a snack', 24], ['Use the bathroom', 21], ['Skip them', 11], ['Change the channel', 6], ['Talk', 4], ['Mute the TV', 3]],
  ['Name a kind of TV show.', ['Sitcom', 22], ['Reality', 19], ['Drama', 16], ['News', 12], ['Game show', 10], ['Cartoon', 8], ['Crime show', 7], ['Talk show', 6]],
  ['Name an award show.', ['The Oscars', 38], ['The Grammys', 25], ['The Emmys', 13], ['Golden Globes', 10], ['MTV VMAs', 6], ['The Tonys', 4], ['BET Awards', 2], ["Kids' Choice Awards", 2]],
  ['Name a video game everyone knows.', ['Mario', 27], ['Fortnite', 18], ['Minecraft', 16], ['Call of Duty', 12], ['Pac-Man', 9], ['Grand Theft Auto', 7], ['Tetris', 6], ['Pokémon', 5]],
  ['Name a book that became a movie.', ['Harry Potter', 34], ['The Hunger Games', 17], ['Twilight', 13], ['Lord of the Rings', 12], ['The Notebook', 8], ['Jurassic Park', 6], ['It', 5], ['The Great Gatsby', 5]],
  ['Name something a rock star does on stage.', ['Plays guitar', 26], ['Jumps around', 18], ['Smashes a guitar', 15], ['Sings', 13], ['Crowd surfs', 10], ['Yells at the crowd', 8], ['Takes off their shirt', 6], ['Throws a guitar pick', 4]],
  ['Name a social media app.', ['TikTok', 27], ['Instagram', 26], ['Facebook', 17], ['Snapchat', 11], ['X / Twitter', 9], ['YouTube', 6], ['Reddit', 2], ['Pinterest', 2]],
  ['Name something that happens in every romantic comedy.', ['They hate each other first', 22], ['A big misunderstanding', 19], ['An airport chase', 15], ['The big kiss', 14], ['A makeover', 10], ['Best friend gives advice', 8], ['A wedding', 7], ['A rain scene', 5]],
  ['Name a famous animal from the movies or TV.', ['Lassie', 22], ['Scooby-Doo', 19], ['Beethoven', 13], ['Toto', 12], ['Air Bud', 11], ['Simba', 9], ['Free Willy', 8], ['Marley', 6]],
  ['Name a talent show act.', ['Singing', 34], ['Dancing', 21], ['Magic', 15], ['Comedy', 11], ['Juggling', 7], ['Playing an instrument', 6], ['Acrobatics', 4], ['Ventriloquist', 2]],
  ['Name something you need for movie night at home.', ['Popcorn', 34], ['A good movie', 19], ['A blanket', 15], ['A couch', 10], ['Snacks', 9], ['Drinks', 6], ['The remote', 4], ['Dim lights', 3]],
  ['Name a famous wizard or witch.', ['Harry Potter', 37], ['Gandalf', 19], ['Merlin', 12], ['Dumbledore', 11], ['The Wicked Witch', 8], ['Hermione', 6], ['Doctor Strange', 4], ['Sabrina', 3]],
  ['Name a famous movie couple.', ['Jack and Rose', 31], ['Romeo and Juliet', 20], ['Shrek and Fiona', 12], ['Han and Leia', 11], ['Noah and Allie', 8], ['Danny and Sandy', 7], ['Bella and Edward', 6], ['Mickey and Minnie', 5]],
  ['Name a talk show host.', ['Jimmy Fallon', 27], ['Jimmy Kimmel', 19], ['Oprah', 16], ['Ellen', 13], ['Stephen Colbert', 9], ['Conan', 7], ['David Letterman', 5], ['Jay Leno', 4]]
];

const HISTORY2 = [
  ["Name something that didn't exist 30 years ago.", ['Smartphones', 34], ['Social media', 21], ['Streaming', 13], ['Electric cars', 9], ['Wi-Fi everywhere', 8], ['GPS on your phone', 6], ['Drones', 5], ['Smartwatches', 4]],
  ['Name a famous general or military leader.', ['George Washington', 26], ['Napoleon', 22], ['Julius Caesar', 13], ['Patton', 11], ['Alexander the Great', 10], ['Eisenhower', 7], ['Ulysses Grant', 6], ['Robert E. Lee', 5]],
  ['Name a way people traveled before cars.', ['Horse', 38], ['Wagon / Carriage', 21], ['Train', 16], ['Walking', 11], ['Ship', 8], ['Stagecoach', 4], ['Bicycle', 2]],
  ['Name a famous document.', ['The Constitution', 34], ['Declaration of Independence', 27], ['The Bible', 13], ['Bill of Rights', 10], ['Magna Carta', 8], ['Emancipation Proclamation', 4], ['Gettysburg Address', 4]],
  ["Name a place you'd go on a history field trip.", ['A museum', 37], ['Washington, D.C.', 16], ['A battlefield', 12], ['An old mission', 10], ['The state capitol', 9], ['A historic house', 7], ['A fort', 5], ['A cemetery', 4]],
  ['Name something the Vikings are known for.', ['Longships', 26], ['Horned helmets', 24], ['Raiding', 17], ['Beards', 10], ['Axes', 8], ['Norse gods', 7], ['Sailing far', 5], ['Shields', 3]],
  ['Name a famous woman from history.', ['Cleopatra', 21], ['Rosa Parks', 19], ['Joan of Arc', 14], ['Amelia Earhart', 12], ['Harriet Tubman', 11], ['Queen Elizabeth', 9], ['Marie Curie', 8], ['Anne Frank', 6]],
  ['Name something a knight had.', ['Armor', 29], ['Sword', 24], ['Horse', 16], ['Shield', 11], ['Lance', 9], ['Helmet', 5], ['A squire', 4], ['A code of honor', 2]],
  ['Name something from the 1950s.', ['Diners', 19], ['Poodle skirts', 18], ['Rock and roll', 17], ['Elvis', 14], ['Classic cars', 12], ['Drive-in movies', 9], ['Jukeboxes', 7], ['Black-and-white TV', 4]],
  ['Name something from the 1980s.', ['Big hair', 24], ['Neon colors', 17], ['MTV', 14], ['Arcade games', 12], ['Leg warmers', 10], ['Cassette tapes', 9], ['Mullets', 8], ['Walkman', 6]],
  ['Name a famous disaster from history.', ['The Titanic', 34], ['Pompeii', 17], ['The Hindenburg', 12], ['Chernobyl', 11], ['Great Chicago Fire', 8], ['San Francisco earthquake', 7], ['The Black Death', 6], ['The Dust Bowl', 5]],
  ["Name something people used to wear that we don't now.", ['Corsets', 22], ['Powdered wigs', 21], ['Top hats', 15], ['Togas', 12], ['Armor', 10], ['Bonnets', 8], ['Hoop skirts', 7], ['Pocket watches', 5]],
  ['Name something a caveman had.', ['A club', 27], ['Fire', 24], ['A cave', 17], ['A spear', 12], ['Animal skins', 9], ['Stone tools', 6], ['Cave paintings', 3], ['A wheel', 2]],
  ['Name a famous city from the ancient world.', ['Rome', 36], ['Athens', 21], ['Troy', 11], ['Babylon', 9], ['Pompeii', 8], ['Alexandria', 6], ['Jerusalem', 5], ['Sparta', 4]],
  ['Name a chore kids had 100 years ago.', ['Milking cows', 24], ['Chopping wood', 21], ['Fetching water', 16], ['Feeding the animals', 13], ['Washing clothes by hand', 10], ['Working the fields', 8], ['Collecting eggs', 5], ['Sweeping floors', 3]],
  ['Name a famous outlaw or gangster.', ['Jesse James', 24], ['Al Capone', 23], ['Billy the Kid', 19], ['Bonnie and Clyde', 15], ['Butch Cassidy', 7], ['Robin Hood', 5], ['Blackbeard', 4], ['John Dillinger', 3]],
  ['Name a famous line from a speech.', ['"I have a dream"', 38], ['"Four score..."', 16], ['"Give me liberty"', 12], ['"Ask not..."', 10], ['"One small step"', 9], ['"We shall fight"', 6], ['"Tear down this wall"', 5], ['"I came, I saw"', 4]],
  ["Name something you'd see in an old black-and-white photo.", ['Nobody smiling', 26], ['Old cars', 19], ['Hats', 15], ['Long dresses', 12], ['Horses', 9], ['Soldiers', 8], ['Big families', 7], ['Mustaches', 4]],
  ['Name something the ancient Greeks gave us.', ['The Olympics', 31], ['Democracy', 22], ['Philosophy', 13], ['Mythology', 12], ['Theater', 8], ['Geometry', 6], ['Columns', 5], ['The marathon', 3]],
  ['Name a famous American building or monument.', ['Statue of Liberty', 31], ['The White House', 22], ['Mount Rushmore', 14], ['Lincoln Memorial', 10], ['Empire State Building', 8], ['Golden Gate Bridge', 7], ['Washington Monument', 5], ['The Alamo', 3]]
];

const ANIMALS2 = [
  ['Name an animal that lives where it is freezing cold.', ['Polar bear', 37], ['Penguin', 31], ['Seal', 11], ['Walrus', 8], ['Arctic fox', 5], ['Whale', 4], ['Reindeer', 2], ['Snowy owl', 2]],
  ['Name a dog breed.', ['Labrador', 22], ['German shepherd', 17], ['Golden retriever', 16], ['Bulldog', 11], ['Poodle', 10], ['Chihuahua', 9], ['Pit bull', 8], ['Husky', 7]],
  ['Name an animal with horns or antlers.', ['Deer', 24], ['Bull', 21], ['Rhino', 15], ['Goat', 13], ['Moose', 11], ['Ram', 7], ['Elk', 5], ['Buffalo', 4]],
  ['Name an animal that stars in kids\' movies.', ['Lion', 21], ['Fish', 17], ['Dog', 14], ['Mouse', 13], ['Elephant', 10], ['Bear', 9], ['Deer', 8], ['Panda', 8]],
  ["Name something you'd find in a pet store.", ['Dog food', 22], ['Fish tanks', 19], ['Toys', 14], ['Leashes and collars', 12], ['Hamsters', 10], ['Birds', 9], ['Cat litter', 8], ['Treats', 6]],
  ["Name an animal that's slow.", ['Turtle', 38], ['Sloth', 30], ['Snail', 17], ['Koala', 6], ['Slug', 4], ['Manatee', 3], ['Panda', 2]],
  ['Name an animal people ride.', ['Horse', 51], ['Camel', 15], ['Elephant', 13], ['Donkey', 9], ['Bull', 5], ['Pony', 4], ['Ostrich', 3]],
  ['Name something a cat loves.', ['Naps', 22], ['Catnip', 19], ['Boxes', 16], ['Being petted', 12], ['Laser pointers', 11], ['Tuna', 9], ['Sunny spots', 7], ['String', 4]],
  ['Name an animal that eats bugs.', ['Frog', 26], ['Bird', 22], ['Spider', 16], ['Lizard', 12], ['Anteater', 10], ['Bat', 8], ['Chicken', 4], ['Fish', 2]],
  ['Name a reason a dog barks.', ["Someone's at the door", 31], ['Other dogs', 18], ['It wants food', 13], ['Squirrels', 11], ['It wants to go out', 10], ['The mail carrier', 8], ['Strangers', 6], ["It's bored", 3]],
  ["Name an animal you'd see in the desert.", ['Snake', 26], ['Camel', 22], ['Lizard', 16], ['Scorpion', 13], ['Coyote', 9], ['Roadrunner', 6], ['Tortoise', 5], ['Vulture', 3]],
  ['Name an animal with spots.', ['Leopard', 24], ['Cheetah', 22], ['Dalmatian', 19], ['Giraffe', 13], ['Ladybug', 9], ['Cow', 6], ['Hyena', 4], ['Fawn', 3]],
  ['Name a kind of bird.', ['Eagle', 19], ['Robin', 15], ['Parrot', 14], ['Pigeon', 12], ['Owl', 11], ['Blue jay', 10], ['Crow', 10], ['Penguin', 9]],
  ["Name an animal that's hard to keep as a pet.", ['Monkey', 22], ['Snake', 19], ['Tiger', 15], ['Horse', 12], ['Parrot', 10], ['Pig', 9], ['Raccoon', 7], ['Alligator', 6]],
  ['Name something a vet does.', ['Gives shots', 33], ['Checks teeth', 14], ['Weighs the pet', 13], ['Surgery', 12], ['Listens to the heart', 10], ['Trims nails', 8], ['Takes a temperature', 6], ['Gives treats', 4]],
  ['Name an animal people think is cute.', ['Puppy', 26], ['Kitten', 23], ['Panda', 14], ['Bunny', 11], ['Koala', 9], ['Otter', 7], ['Penguin', 6], ['Hedgehog', 4]],
  ['Name an animal that lives underground.', ['Mole', 24], ['Rabbit', 19], ['Gopher', 15], ['Worm', 13], ['Ant', 11], ['Groundhog', 8], ['Prairie dog', 6], ['Badger', 4]],
  ['Name an animal that comes out at night.', ['Owl', 28], ['Bat', 26], ['Raccoon', 14], ['Possum', 9], ['Coyote', 8], ['Cat', 6], ['Skunk', 5], ['Firefly', 4]],
  ['Name something annoying a puppy does.', ['Chews everything', 31], ['Pees inside', 26], ['Barks', 12], ['Bites', 10], ['Cries at night', 8], ['Jumps on people', 7], ['Digs holes', 4], ['Steals socks', 2]],
  ["Name an animal that's bigger than a car.", ['Elephant', 39], ['Whale', 24], ['Giraffe', 12], ['Hippo', 8], ['Rhino', 7], ['Dinosaur', 5], ['Moose', 3], ['Shark', 2]]
];

const KIDS2 = [
  ['Name the best thing at an amusement park.', ['Roller coasters', 37], ['Cotton candy', 13], ['Ferris wheel', 12], ['Water rides', 11], ['Winning prizes', 9], ['Bumper cars', 8], ['Churros', 6], ['Meeting characters', 4]],
  ['Name a school subject.', ['Math', 31], ['Reading', 19], ['Science', 17], ['Art', 11], ['P.E.', 9], ['History', 6], ['Music', 4], ['Spelling', 3]],
  ["Name something you'd find in a toy box.", ['Dolls', 19], ['Toy cars', 18], ['LEGO', 17], ['Stuffed animals', 16], ['Action figures', 11], ['Balls', 8], ['Blocks', 6], ['Puzzles', 5]],
  ['Name a fruit.', ['Apple', 27], ['Banana', 24], ['Strawberry', 15], ['Orange', 12], ['Grapes', 9], ['Watermelon', 7], ['Pineapple', 3], ['Blueberry', 3]],
  ['Name something you do in the summer.', ['Swim', 34], ['Go on vacation', 17], ['Play outside', 14], ['Eat ice cream', 11], ['Go to camp', 9], ['Sleep in', 7], ['Ride bikes', 5], ['Go to the beach', 3]],
  ['Name something that flies.', ['Airplane', 28], ['Bird', 26], ['Butterfly', 12], ['Helicopter', 11], ['Kite', 8], ['Bee', 6], ['Superman', 5], ['Balloon', 4]],
  ['Name something you wear in the winter.', ['Coat', 34], ['Gloves', 19], ['Beanie', 17], ['Scarf', 12], ['Boots', 10], ['Sweater', 5], ['Snow pants', 3]],
  ['Name something you see in the sky.', ['The sun', 27], ['Clouds', 21], ['The moon', 17], ['Stars', 15], ['Birds', 8], ['Airplanes', 6], ['A rainbow', 4], ['Kites', 2]],
  ['Name a shape.', ['Circle', 31], ['Square', 26], ['Triangle', 21], ['Rectangle', 9], ['Star', 6], ['Heart', 4], ['Oval', 2], ['Diamond', 1]],
  ['Name a board game or card game kids play.', ['Monopoly', 22], ['Uno', 20], ['Candy Land', 14], ['Go Fish', 11], ['Checkers', 10], ['Sorry!', 9], ['Connect 4', 8], ['Chutes and Ladders', 6]],
  ['Name a sound an animal makes.', ['Woof', 28], ['Meow', 26], ['Moo', 17], ['Oink', 10], ['Quack', 8], ['Roar', 5], ['Neigh', 4], ['Baa', 2]],
  ['Name something in a classroom.', ['Desks', 28], ['Whiteboard', 21], ['The teacher', 14], ['Books', 11], ['Pencils', 9], ['Computers', 7], ['A clock', 6], ['Backpacks', 4]],
  ['Name something you do at a sleepover.', ['Stay up late', 29], ['Watch movies', 22], ['Eat snacks', 16], ['Play games', 12], ['Tell scary stories', 9], ['Pillow fight', 6], ['Build a fort', 4], ['Prank someone', 2]],
  ["Name something you're not allowed to do in class.", ['Talk', 29], ['Use your phone', 19], ['Chew gum', 15], ['Run', 11], ['Eat', 9], ['Sleep', 8], ['Pass notes', 5], ['Yell', 4]],
  ["Name something that's cold.", ['Ice', 27], ['Snow', 24], ['Ice cream', 21], ['The freezer', 9], ['Winter', 7], ['A popsicle', 6], ['Cold water', 3], ['A snowman', 3]],
  ['Name something that makes you laugh.', ['Jokes', 27], ['Funny videos', 21], ['Tickling', 15], ['Farts', 13], ['My friends', 9], ['Cartoons', 7], ['Silly faces', 5], ['My dog', 3]],
  ['Name something you see at the circus.', ['Clowns', 33], ['Elephants', 17], ['Acrobats', 14], ['Lions and tigers', 11], ['Tightrope walker', 9], ['A juggler', 7], ['The big tent', 5], ['Popcorn', 4]],
  ['Name something kids do at a restaurant while waiting for food.', ['Color the menu', 27], ['Play on a phone', 24], ['Talk', 14], ['Sip their drink', 11], ['Eat the bread', 10], ['Play with the straw', 7], ['Go to the bathroom', 4], ['Wiggle around', 3]],
  ['Name a dinosaur.', ['T. rex', 46], ['Triceratops', 17], ['Stegosaurus', 11], ['Velociraptor', 10], ['Brontosaurus', 7], ['Pterodactyl', 6], ['Spinosaurus', 3]],
  ['Name something kids say to their parents a lot.', ['"I\'m hungry"', 27], ['"I\'m bored"', 22], ['"Can I have...?"', 15], ['"Are we there yet?"', 12], ['"Five more minutes"', 9], ['"I love you"', 7], ['"It wasn\'t me"', 5], ['"Why?"', 3]]
];

const LATE2 = [
  ['Name something people do on a night out with friends.', ['Drink', 33], ['Dance', 19], ['Gossip', 14], ['Take pictures', 10], ['Get late-night food', 9], ['Flirt', 7], ['Karaoke', 5], ['Lose somebody', 3]],
  ['Name a bad place to go on a first date.', ['The movies', 22], ["Their parents' house", 19], ['A fast food place', 16], ['A wedding', 12], ['The gym', 10], ['A funeral', 8], ['A strip club', 8], ["Their ex's party", 5]],
  ["Name something people do when they're hungover at work.", ['Hide at their desk', 24], ['Chug coffee', 22], ['Wear sunglasses', 13], ['Nap in the car', 11], ['Call in sick', 10], ['Eat greasy food', 9], ['Pretend to be busy', 7], ['Leave early', 4]],
  ['Name something you find in your pocket the morning after.', ['Receipts', 26], ["A stranger's number", 19], ['Loose cash', 15], ["Someone else's lighter", 9], ['A wristband', 9], ['Gum', 8], ['A drink ticket', 7], ['A bar napkin', 7]],
  ['Name something couples do when they first move in together.', ['Argue about decorating', 22], ['Buy furniture', 19], ['Split the chores', 15], ['Fight over closet space', 13], ['Discover bad habits', 11], ['Throw a party', 8], ['Share passwords', 7], ['Get a pet', 5]],
  ['Name a sign a date is going well.', ['Lots of laughing', 28], ['Eye contact', 19], ['Losing track of time', 15], ['A kiss', 13], ['Planning a second date', 11], ['Touching your arm', 7], ['Phones stay away', 4], ['Staying for dessert', 3]],
  ['Name something people do at a bachelor or bachelorette party.', ['Drink', 31], ['Go to a club', 17], ['Wear matching shirts', 12], ['Embarrass the bride/groom', 12], ['Go to Vegas', 10], ['Take shots', 8], ['Hire a dancer', 6], ['Play dares', 4]],
  ['Name an excuse for not going home with someone.', ['Work in the morning', 31], ['My friend needs me', 19], ['Have to feed my dog', 13], ['Not feeling well', 12], ["I'm seeing someone", 10], ['Too tired', 8], ["My roommate's home", 4], ['We just met', 3]],
  ['Name something people do after a breakup.', ['Eat ice cream', 21], ['Cry', 19], ['Go out drinking', 15], ['Hit the gym', 12], ['Download a dating app', 11], ['Cut their hair', 9], ['Stalk the ex online', 8], ['Text the ex', 5]],
  ["Name something you shouldn't post after a few drinks.", ['Selfies', 23], ['Rants', 21], ['Anything about your ex', 17], ['Videos of yourself', 12], ['Hot takes', 10], ['Song lyrics', 7], ['Your location', 6], ['A proposal', 4]],
  ['Name something people buy online after a few drinks.', ['Clothes', 22], ['Food delivery', 21], ['Concert tickets', 13], ['Shoes', 11], ['Plane tickets', 10], ['Gadgets', 9], ['Workout gear', 8], ['As-seen-on-TV junk', 6]],
  ['Name a wedding disaster.', ['Rain', 21], ['Someone objects', 15], ['The cake falls', 14], ['A drunk speech', 13], ['The dress rips', 12], ["The DJ doesn't show", 10], ['Lost rings', 9], ['A fight', 6]],
  ['Name something people fib to their partner about.', ['How much they spent', 31], ['Where they were', 17], ['Liking their cooking', 13], ['Their exes', 12], ["Who they're texting", 10], ['"I\'m fine"', 8], ['Liking their friends', 5], ['Loving the gift', 4]],
  ["Name a place people hide at a party when they're avoiding someone.", ['The bathroom', 34], ['The kitchen', 19], ['Outside', 17], ['By the snacks', 10], ['Behind a friend', 8], ['In their phone', 6], ['The car', 4], ['Upstairs', 2]],
  ['Name a honeymoon destination.', ['Hawaii', 31], ['Paris', 15], ['The Bahamas', 12], ['Italy', 11], ['Cancún', 10], ['Bora Bora', 9], ['Las Vegas', 7], ['Jamaica', 5]],
  ['Name something a bartender hears all night.', ['"One more"', 24], ['"Put it on my tab"', 19], ['"Make it strong"', 16], ['Bad pickup lines', 12], ['Sob stories', 11], ['"Do you know who I am?"', 8], ['"What\'s good here?"', 6], ['"Is this free?"', 4]],
  ['Name something people do in a hot tub.', ['Drink', 29], ['Make out', 24], ['Relax', 18], ['Talk', 11], ['Skinny dip', 8], ['Play music', 5], ['Splash', 3], ['Fall asleep', 2]],
  ['Name a reason someone gets ghosted.', ['Came on too strong', 26], ['Bad first date', 21], ['Boring texter', 15], ['They met someone else', 13], ['Too clingy', 10], ['A weird comment', 7], ['Talked about the ex', 5], ['Bad kisser', 3]],
  ['Name something couples do on a lazy night in.', ['Watch a show', 31], ['Order takeout', 24], ['Cuddle', 15], ['Drink wine', 10], ['Fall asleep early', 8], ['Cook together', 6], ['Play video games', 4], ['Scroll their phones', 2]],
  ['Name a drink that gets people in trouble.', ['Tequila', 37], ['Whiskey', 16], ['Vodka', 14], ['Long Island iced tea', 10], ['Jägermeister', 8], ['Wine', 6], ['Rum', 5], ['Moonshine', 4]]
];

// ---- 1.10 (Thanksgiving 2026): a second helping for every pack, plus three new packs.
const GENERAL2 = [
  ['Name something people lose all the time.', ['Keys', 34], ['Phone', 22], ['Wallet', 13], ['Sunglasses', 10], ['TV remote', 9], ['Socks', 6], ['Chargers', 4], ['Their temper', 2]],
  ['Name something you\'d find in a grandparent\'s house.', ['Old photos', 26], ['Hard candy', 20], ['A recliner', 15], ['Knickknacks', 12], ['A chiming clock', 9], ['Plastic on the couch', 8], ['A landline', 6], ['Quilts', 4]],
  ['Name something people do when they\'re home alone.', ['Watch TV', 27], ['Sing / Dance', 21], ['Walk around in underwear', 17], ['Nap', 12], ['Eat junk food', 10], ['Talk to themselves', 7], ['Clean', 4], ['Snoop', 2]],
  ['Name a reason people wake up in the middle of the night.', ['Bathroom', 38], ['A noise', 19], ['A bad dream', 15], ['Thirsty', 9], ['Too hot or cold', 8], ['The kids', 6], ['The pet', 5]],
  ['Name something that\'s embarrassing to trip over.', ['Your own feet', 32], ['The curb', 21], ['A stair', 18], ['Nothing at all', 12], ['A cord', 8], ['The dog', 5], ['A rug', 4]],
  ['Name something people pretend to understand.', ['Taxes', 24], ['Wine', 18], ['Politics', 15], ['The stock market', 14], ['Art', 10], ['Football rules', 8], ['Crypto', 7], ['Their car', 4]],
  ['Name something you do when you walk into a room and forget why.', ['Just stand there', 31], ['Walk back out', 25], ['Retrace your steps', 18], ['Look around', 11], ['Grab something else', 8], ['Open the fridge', 5], ['Laugh', 2]],
  ['Name something people say when they answer the phone.', ['Hello', 52], ['Hey', 17], ['What\'s up', 11], ['Yeah?', 7], ['Who\'s this?', 6], ['Their name', 4], ['Talk to me', 3]],
  ['Name something that\'s always at the bottom of a purse or backpack.', ['Crumbs', 24], ['Loose change', 21], ['Old receipts', 18], ['Pens', 12], ['Gum / Mints', 10], ['Lip balm', 7], ['Hair ties', 5], ['A mystery wrapper', 3]],
  ['Name something people do in an elevator.', ['Stare at the numbers', 33], ['Look at their phone', 27], ['Stand silently', 14], ['Make small talk', 10], ['Press the button again', 8], ['Check the mirror', 5], ['Hum', 3]],
  ['Name something people do to stay awake.', ['Drink coffee', 41], ['Energy drink', 16], ['Splash cold water', 12], ['Blast music', 10], ['Open a window', 8], ['Slap their face', 6], ['Chew gum', 4], ['Walk around', 3]],
  ['Name something people collect.', ['Stamps', 20], ['Coins', 19], ['Sneakers', 14], ['Trading cards', 14], ['Records', 10], ['Magnets', 8], ['Mugs', 8], ['Toys / Figures', 7]],
  ['Name a place where you always end up waiting.', ['The doctor\'s office', 31], ['The DMV', 26], ['The airport', 14], ['A restaurant', 10], ['The drive-thru', 8], ['The pharmacy', 6], ['Theme park lines', 5]],
  ['Name something you\'d be surprised to find in your bed.', ['A spider / bug', 30], ['A snake', 18], ['A stranger', 16], ['Crumbs', 12], ['Money', 9], ['The dog', 8], ['The remote', 4], ['A sock', 3]],
  ['Name something people do when they think they\'re being followed.', ['Walk faster', 33], ['Look back', 22], ['Call someone', 16], ['Cross the street', 12], ['Duck into a store', 9], ['Grab their keys', 5], ['Run', 3]],
  ['Name something a neighbor does that drives you crazy.', ['Loud music', 27], ['Mows at dawn', 18], ['Barking dog', 17], ['Parks in your spot', 14], ['Never returns things', 9], ['Fireworks', 7], ['Snoops', 5], ['Leaves trash cans out', 3]]
];

const SPORTS3 = [
  ['Name something a fan does when their team is losing.', ['Yell at the TV', 31], ['Leave early', 21], ['Blame the ref', 17], ['Drink more', 12], ['Turn it off', 9], ['Blame the coach', 6], ['Switch seats for luck', 4]],
  ['Name a reason an athlete might retire.', ['Injury', 38], ['Age', 27], ['Family', 11], ['Made enough money', 9], ['Lost the passion', 7], ['Got cut', 5], ['A scandal', 3]],
  ['Name something you\'d find in a golfer\'s bag.', ['Clubs', 30], ['Balls', 26], ['Tees', 18], ['A glove', 11], ['A towel', 6], ['Snacks / Drinks', 5], ['Scorecard', 4]],
  ['Name a sport where you need good balance.', ['Gymnastics', 29], ['Surfing', 21], ['Skateboarding', 14], ['Ice skating', 13], ['Snowboarding', 10], ['Skiing', 7], ['Yoga', 4], ['Paddleboarding', 2]],
  ['Name something people do during the seventh-inning stretch.', ['Sing', 41], ['Stand up and stretch', 24], ['Get a beer', 14], ['Use the bathroom', 11], ['Get food', 7], ['Leave', 3]],
  ['Name a famous quarterback.', ['Tom Brady', 38], ['Patrick Mahomes', 21], ['Peyton Manning', 13], ['Joe Montana', 9], ['Aaron Rodgers', 7], ['Brett Favre', 5], ['Drew Brees', 4], ['Dan Marino', 3]],
  ['Name a sport your grandma could beat you at.', ['Bowling', 28], ['Golf', 22], ['Shuffleboard / Bocce', 16], ['Pickleball', 13], ['Darts', 8], ['Croquet', 7], ['Cornhole', 4], ['Pool', 2]],
  ['Name a reason a kid quits a sport.', ['Not fun anymore', 27], ['Never gets to play', 22], ['Too much practice', 15], ['Mean coach', 13], ['Got hurt', 10], ['Friends quit', 8], ['Found another sport', 5]],
  ['Name something you see at the Olympics opening ceremony.', ['Flags', 30], ['The torch', 28], ['Athletes marching', 17], ['Fireworks', 11], ['Dancers', 7], ['Singers', 4], ['Drones', 3]],
  ['Name something a boxer does before a fight.', ['Trash talk', 26], ['Weigh in', 21], ['Stare down the opponent', 16], ['Shadow box', 13], ['Pray', 9], ['Tape their hands', 8], ['Jump rope', 5], ['Listen to music', 2]],
  ['Name a game people play at a backyard party.', ['Cornhole', 31], ['Volleyball', 18], ['Badminton', 14], ['Horseshoes', 11], ['Catch / Football', 10], ['Wiffle ball', 8], ['Spikeball', 5], ['Croquet', 3]],
  ['Name something a player would hate to forget on game day.', ['Cleats / Shoes', 31], ['Uniform / Jersey', 24], ['Water bottle', 14], ['Mouthguard', 10], ['Glove / Stick / Racket', 9], ['Pads', 7], ['Lucky socks', 3], ['A snack', 2]]
];

const CARS3 = [
  ['Name something people sing along to in the car.', ['The radio', 30], ['Their playlist', 22], ['Oldies / Throwbacks', 16], ['Country', 10], ['Disney songs', 9], ['Rap', 8], ['Show tunes', 5]],
  ['Name a reason your car insurance goes up.', ['An accident', 37], ['Speeding ticket', 28], ['A teen driver', 14], ['New car', 8], ['A DUI', 7], ['Moved to the city', 4], ['Filed a claim', 2]],
  ['Name something a passenger does that annoys the driver.', ['Backseat driving', 29], ['Changes the music', 20], ['Feet on the dash', 14], ['Falls asleep', 11], ['Eats messy food', 9], ['Slams the door', 7], ['Gasps at everything', 6], ['Messes with the AC', 4]],
  ['Name something people name their car.', ['Betsy', 29], ['Baby', 16], ['The Beast', 15], ['Old Faithful', 11], ['Bessie', 9], ['Lightning', 8], ['The Tank', 7], ['Herbie', 5]],
  ['Name something you\'d do if you got a flat tire.', ['Call for help / AAA', 34], ['Change it', 28], ['Call a family member', 15], ['Panic', 9], ['Swear', 7], ['Use fix-a-flat', 4], ['Walk', 3]],
  ['Name a first car people drove in high school.', ['Honda Civic', 25], ['Toyota Corolla / Camry', 19], ['An old truck', 15], ['Ford Mustang / Focus', 12], ['Mom\'s minivan', 11], ['Jeep', 8], ['VW Beetle', 6], ['Grandma\'s Buick', 4]],
  ['Name something people keep in the center console.', ['Napkins', 22], ['Loose change', 20], ['Phone charger', 17], ['Gum / Mints', 13], ['Sunglasses', 10], ['Hand sanitizer', 8], ['Pens', 6], ['Chapstick', 4]],
  ['Name a place you\'d hate to break down.', ['The freeway', 30], ['The desert', 22], ['A bad neighborhood', 14], ['A bridge or tunnel', 12], ['The middle of nowhere', 11], ['An intersection', 7], ['The mountains', 4]],
  ['Name something that\'s scary for a new driver.', ['Merging on the freeway', 29], ['Parallel parking', 25], ['Left turns', 13], ['Driving at night', 11], ['Rain / Snow', 9], ['Roundabouts', 6], ['Big trucks', 4], ['Cops', 3]],
  ['Name something dads say on a road trip.', ['"We\'re making good time"', 27], ['"Don\'t make me turn around"', 24], ['"Should\'ve gone before we left"', 17], ['"I\'m not stopping again"', 11], ['"I know a shortcut"', 9], ['"Don\'t touch the AC"', 7], ['"We\'re not lost"', 5]]
];

const HOLIDAYS3 = [
  ['Name something people do on Black Friday.', ['Shop', 36], ['Sleep in', 18], ['Eat leftovers', 16], ['Wait in line', 10], ['Shop online', 9], ['Put up the tree', 7], ['Fight over a TV', 4]],
  ['Name something people do the day after Christmas.', ['Return gifts', 29], ['Shop the sales', 19], ['Eat leftovers', 17], ['Sleep in', 13], ['Play with new stuff', 10], ['Clean up', 7], ['Travel home', 5]],
  ['Name a reason someone is late to a holiday dinner.', ['Traffic', 30], ['Still cooking their dish', 18], ['The kids', 14], ['Stopped at the store', 13], ['Another family\'s dinner', 10], ['Overslept', 8], ['Got lost', 4], ['Work', 3]],
  ['Name something families fight about during the holidays.', ['Politics', 28], ['Whose house to go to', 19], ['Money / Gifts', 15], ['The cooking', 11], ['The TV remote', 9], ['Old grudges', 8], ['Board games', 6], ['Who\'s driving', 4]],
  ['Name something on a kid\'s Christmas list.', ['Video games', 27], ['A phone', 17], ['A bike', 13], ['LEGO', 12], ['A puppy', 11], ['Dolls / Action figures', 9], ['Money', 6], ['Sneakers', 5]],
  ['Name something you\'d find at a white elephant gift exchange.', ['A candle', 22], ['A mug', 19], ['Booze', 16], ['A gag gift', 14], ['A gift card', 11], ['A blanket', 8], ['Socks', 6], ['Lottery tickets', 4]],
  ['Name something people give up for Lent.', ['Chocolate / Sweets', 31], ['Alcohol', 18], ['Soda', 13], ['Social media', 12], ['Fast food', 9], ['Meat', 8], ['Swearing', 5], ['Coffee', 4]],
  ['Name a holiday smell.', ['A Christmas tree / Pine', 27], ['Turkey', 20], ['Cinnamon', 16], ['Pumpkin pie', 13], ['Cookies baking', 11], ['Peppermint', 6], ['A fireplace', 5], ['Ham', 2]],
  ['Name something on an ugly Christmas sweater.', ['Reindeer', 26], ['Lights', 18], ['Santa', 16], ['Snowmen', 12], ['Tinsel / Pom-poms', 10], ['A Christmas tree', 9], ['Bells', 6], ['A cat', 3]],
  ['Name a reason kids love summer break.', ['No school', 38], ['Sleeping in', 19], ['The pool / beach', 15], ['No homework', 10], ['Vacation', 8], ['Staying up late', 6], ['Camp', 4]],
  ['Name something people do on Super Bowl Sunday besides watch the game.', ['Eat', 32], ['Watch the commercials', 25], ['Drink', 15], ['Watch the halftime show', 12], ['Bet / Squares', 9], ['Nap', 4], ['Talk through it', 3]],
  ['Name something parents do on Halloween night once the kids are asleep.', ['Steal their candy', 44], ['Watch a scary movie', 21], ['Go to a party', 14], ['Have a drink', 9], ['Blow out the pumpkins', 7], ['Go to bed', 5]],
  ['Name something people do with leftover Halloween candy.', ['Eat it all', 35], ['Take it to work', 23], ['Freeze it', 12], ['Hide it from the kids', 11], ['Bake with it', 8], ['Donate it', 7], ['Throw it out', 4]]
];

const FOOD3 = [
  ['Name something people order at a steakhouse.', ['Steak / Ribeye', 35], ['Baked potato', 18], ['Filet mignon', 12], ['Salad', 10], ['Wine', 9], ['Lobster / Surf and turf', 8], ['Mac and cheese', 5], ['Creamed spinach', 3]],
  ['Name a food that\'s hard to eat on a date.', ['Ribs', 25], ['Spaghetti', 22], ['Wings', 17], ['Corn on the cob', 11], ['Tacos', 9], ['A big burger', 8], ['Crab legs', 5], ['Soup', 3]],
  ['Name something people put on toast.', ['Butter', 34], ['Jam / Jelly', 22], ['Avocado', 16], ['Peanut butter', 12], ['Eggs', 7], ['Cinnamon sugar', 4], ['Honey', 3], ['Nutella', 2]],
  ['Name a food people microwave.', ['Popcorn', 29], ['Leftovers', 24], ['Frozen dinners', 14], ['Pizza', 10], ['Hot Pockets', 8], ['Ramen / Cup noodles', 7], ['Bacon', 5], ['A potato', 3]],
  ['Name something people eat straight out of the container.', ['Ice cream', 36], ['Peanut butter', 17], ['Chips', 13], ['Pickles', 9], ['Cookie dough', 8], ['Leftover takeout', 7], ['Frosting', 6], ['Yogurt', 4]],
  ['Name a food you\'d find at a potluck.', ['Potato salad', 22], ['Casserole', 20], ['Deviled eggs', 13], ['Chips and dip', 12], ['Pasta salad', 11], ['Meatballs', 9], ['Brownies', 8], ['Fried chicken', 5]],
  ['Name something that comes with a kids\' meal.', ['A toy', 37], ['Fries', 24], ['A drink / Juice box', 14], ['Chicken nuggets', 11], ['Apple slices', 8], ['A burger', 4], ['Crayons', 2]],
  ['Name a flavor of chips.', ['BBQ', 29], ['Sour cream and onion', 22], ['Salt and vinegar', 13], ['Nacho cheese', 12], ['Plain / Original', 9], ['Cool ranch', 8], ['Flamin\' hot', 5], ['Jalapeño', 2]],
  ['Name a kind of soup.', ['Chicken noodle', 34], ['Tomato', 22], ['Clam chowder', 11], ['Broccoli cheddar', 9], ['French onion', 8], ['Minestrone', 7], ['Vegetable', 5], ['Potato', 4]],
  ['Name something people put in a cooler.', ['Beer', 34], ['Ice', 24], ['Soda', 15], ['Water', 11], ['Sandwiches', 7], ['Fruit', 4], ['Hot dogs / Meat', 3], ['Juice boxes', 2]],
  ['Name something that makes a meal feel fancy.', ['Candles', 24], ['Cloth napkins', 19], ['Wine', 18], ['Tiny portions', 12], ['Too many forks', 10], ['A tablecloth', 8], ['Parsley on top', 5], ['A French name', 4]],
  ['Name a breakfast cereal.', ['Cheerios', 24], ['Frosted Flakes', 19], ['Lucky Charms', 16], ['Froot Loops', 11], ['Cinnamon Toast Crunch', 11], ['Cap\'n Crunch', 8], ['Raisin Bran', 6], ['Corn Flakes', 5]]
];

const SCREEN3 = [
  ['Name a TV family everyone knows.', ['The Simpsons', 30], ['The Kardashians', 14], ['The Brady Bunch', 13], ['The Dunphys (Modern Family)', 11], ['The Addams Family', 10], ['The Tanners (Full House)', 9], ['The Griffins', 7], ['The Flintstones', 6]],
  ['Name a show people rewatch over and over.', ['The Office', 31], ['Friends', 26], ['Seinfeld', 11], ['Parks and Recreation', 9], ['Grey\'s Anatomy', 7], ['Breaking Bad', 6], ['New Girl', 5], ['The Sopranos', 5]],
  ['Name a movie line everybody quotes.', ['"I\'ll be back"', 24], ['"May the Force be with you"', 21], ['"Here\'s Johnny!"', 12], ['"You can\'t handle the truth!"', 12], ['"I\'m the king of the world!"', 10], ['"Houston, we have a problem"', 8], ['"There\'s no place like home"', 8], ['"Show me the money!"', 5]],
  ['Name a karaoke song.', ['Don\'t Stop Believin\'', 31], ['Sweet Caroline', 19], ['Bohemian Rhapsody', 15], ['I Will Survive', 10], ['Livin\' on a Prayer', 9], ['Friends in Low Places', 7], ['Dancing Queen', 5], ['Baby Got Back', 4]],
  ['Name a famous TV dad.', ['Homer Simpson', 29], ['Phil Dunphy', 14], ['Danny Tanner', 13], ['Al Bundy', 9], ['Tim Taylor', 9], ['Uncle Phil', 9], ['Mike Brady', 9], ['Peter Griffin', 8]],
  ['Name something a movie hero does that would never work in real life.', ['Outrun an explosion', 28], ['Jump between buildings', 19], ['Dodge bullets', 16], ['Hack a computer in seconds', 13], ['Walk away from a crash', 10], ['Disarm a bomb', 8], ['Beat up ten guys', 6]],
  ['Name something you\'d see in a Western.', ['Horses', 28], ['Cowboy hats', 19], ['A saloon', 16], ['A shootout', 15], ['A sheriff', 9], ['Tumbleweeds', 7], ['Cactus', 4], ['A train robbery', 2]],
  ['Name a famous movie robot.', ['R2-D2', 28], ['The Terminator', 22], ['WALL-E', 15], ['C-3PO', 13], ['Optimus Prime', 9], ['HAL 9000', 6], ['Baymax', 4], ['The Iron Giant', 3]],
  ['Name a boy band or girl group.', ['*NSYNC', 24], ['Backstreet Boys', 23], ['One Direction', 16], ['Spice Girls', 13], ['BTS', 9], ['Destiny\'s Child', 7], ['Jonas Brothers', 5], ['New Kids on the Block', 3]],
  ['Name a movie set in space.', ['Star Wars', 39], ['Interstellar', 14], ['Alien', 11], ['Apollo 13', 10], ['Guardians of the Galaxy', 9], ['Star Trek', 8], ['Gravity', 5], ['The Martian', 4]],
  ['Name something people do when their favorite show gets canceled.', ['Complain online', 31], ['Start a new show', 25], ['Rewatch it', 16], ['Sign a petition', 11], ['Cry', 8], ['Cancel the subscription', 6], ['Read fan theories', 3]],
  ['Name a place where a sitcom is set.', ['An apartment', 26], ['A bar', 19], ['An office', 18], ['A family home', 16], ['A coffee shop', 9], ['A school', 6], ['A hospital', 4], ['A police station', 2]]
];

const HISTORY3 = [
  ['Name something that makes you think of the 1970s.', ['Disco', 34], ['Bell-bottoms', 21], ['Hippies', 12], ['Afros', 9], ['Vietnam', 8], ['Watergate', 7], ['Star Wars', 5], ['Lava lamps', 4]],
  ['Name something that makes you think of the 1990s.', ['Grunge / Nirvana', 18], ['Friends / Seinfeld', 16], ['Boy bands', 15], ['Dial-up internet', 14], ['Beanie Babies', 11], ['Game Boy / Tamagotchi', 10], ['The Fresh Prince', 9], ['Blockbuster', 7]],
  ['Name something a pioneer packed in a covered wagon.', ['Food / Flour', 29], ['Guns', 17], ['Blankets', 14], ['Tools', 13], ['Water barrels', 11], ['Pots and pans', 8], ['Clothes', 5], ['The family Bible', 3]],
  ['Name a Founding Father.', ['George Washington', 36], ['Benjamin Franklin', 22], ['Thomas Jefferson', 18], ['Alexander Hamilton', 9], ['John Adams', 8], ['James Madison', 4], ['John Hancock', 3]],
  ['Name something a Civil War soldier carried.', ['A musket / rifle', 33], ['A bayonet / sword', 18], ['A canteen', 14], ['A flag', 10], ['Letters from home', 9], ['A blanket', 7], ['Hardtack / rations', 6], ['A drum', 3]],
  ['Name something Abraham Lincoln is known for.', ['Freeing the slaves', 31], ['The top hat', 20], ['The Gettysburg Address', 15], ['The beard', 11], ['Being honest', 9], ['Being tall', 6], ['Being on the penny', 5], ['Ford\'s Theatre', 3]],
  ['Name something people believed long ago that turned out to be wrong.', ['The Earth is flat', 39], ['The Sun circles the Earth', 21], ['Bloodletting cures you', 11], ['Witches cause bad luck', 9], ['Tomatoes are poisonous', 7], ['Lead can turn to gold', 7], ['Smoking is healthy', 6]],
  ['Name a famous empire.', ['Roman', 39], ['British', 18], ['Mongol', 12], ['Ottoman', 9], ['Persian', 7], ['Aztec', 6], ['Egyptian', 5], ['Byzantine', 4]],
  ['Name something everybody knows about the Titanic.', ['It sank', 30], ['The iceberg', 28], ['Jack and Rose', 15], ['Not enough lifeboats', 12], ['The band played on', 6], ['"Unsinkable"', 6], ['The door', 3]],
  ['Name something kids used at school 50 years ago.', ['A chalkboard', 30], ['Pencil and paper', 18], ['Encyclopedias', 13], ['A typewriter', 12], ['A lunch pail', 9], ['A slide rule', 7], ['A film projector', 6], ['The card catalog', 5]],
  ['Name a job in a medieval village.', ['Blacksmith', 31], ['Farmer', 22], ['Baker', 13], ['Knight', 10], ['Priest', 8], ['Miller', 7], ['Jester', 5], ['Executioner', 4]],
  ['Name something people remember about the moon landing.', ['Neil Armstrong', 30], ['"One small step"', 23], ['The flag', 18], ['Apollo 11', 11], ['Buzz Aldrin', 8], ['The footprints', 5], ['Moon rocks', 3], ['Watching it on TV', 2]]
];

const ANIMALS3 = [
  ['Name something a dog does when you come home.', ['Wags its tail', 34], ['Jumps on you', 26], ['Barks', 15], ['Licks you', 11], ['Brings a toy', 6], ['Runs in circles', 5], ['Pees', 3]],
  ['Name an animal you\'d find in a backyard.', ['Squirrel', 30], ['Birds', 24], ['Rabbit', 13], ['Raccoon', 9], ['Lizard', 7], ['Possum', 6], ['Deer', 6], ['Skunk', 5]],
  ['Name an animal that\'s smarter than it looks.', ['Pig', 23], ['Octopus', 19], ['Crow', 16], ['Rat', 12], ['Dolphin', 10], ['Raccoon', 9], ['Parrot', 7], ['Goat', 4]],
  ['Name something a cat knocks off a table.', ['A glass / cup', 37], ['A pen', 14], ['A plant / vase', 14], ['Your phone', 12], ['Keys', 9], ['The remote', 7], ['Jewelry', 4], ['A candle', 3]],
  ['Name an animal with a funny name.', ['Platypus', 22], ['Blobfish', 16], ['Aardvark', 15], ['Wombat', 12], ['Booby', 11], ['Narwhal', 9], ['Kookaburra', 8], ['Dik-dik', 7]],
  ['Name a famous cartoon cat.', ['Garfield', 32], ['Tom', 24], ['Sylvester', 14], ['Felix', 9], ['The Cat in the Hat', 8], ['Hello Kitty', 6], ['Puss in Boots', 5], ['The Cheshire Cat', 2]],
  ['Name an animal that lays eggs.', ['Chicken', 40], ['Turtle', 13], ['Snake', 11], ['Duck', 10], ['Fish', 9], ['Platypus', 7], ['Alligator', 6], ['Frog', 4]],
  ['Name something people dress their pets in.', ['A sweater', 33], ['A Halloween costume', 22], ['A bandana', 15], ['A raincoat', 9], ['Booties', 8], ['A bow tie', 6], ['Pajamas', 4], ['A hat', 3]],
  ['Name an animal you\'d see in a nature documentary.', ['Lion', 26], ['Penguin', 19], ['Shark', 13], ['Elephant', 11], ['Polar bear', 10], ['Wildebeest', 8], ['Whale', 8], ['Cheetah', 5]],
  ['Name a reason to take a pet to the vet.', ['Shots', 31], ['It\'s sick', 24], ['It ate something', 16], ['Limping / Injury', 11], ['Checkup', 8], ['Fleas / Ticks', 5], ['Teeth', 3], ['Nail trim', 2]],
  ['Name an animal that would be terrible at hide-and-seek.', ['Elephant', 29], ['Giraffe', 27], ['Peacock', 12], ['Flamingo', 10], ['Skunk', 8], ['Rooster', 6], ['Hippo', 5], ['Zebra', 3]],
  ['Name something people call their pet besides its name.', ['Baby', 26], ['Buddy', 21], ['Good boy / Good girl', 18], ['Sweetie', 10], ['Fluffy', 8], ['Stinky', 7], ['Bubba', 6], ['Monster', 4]]
];

const KIDS3 = [
  ['Name something you build with.', ['LEGO', 37], ['Blocks', 21], ['Sand', 13], ['Pillows and blankets', 10], ['Sticks', 7], ['Cardboard boxes', 6], ['Snow', 4], ['Play-Doh', 2]],
  ['Name something you do on a snow day.', ['Build a snowman', 30], ['Go sledding', 26], ['Snowball fight', 17], ['Drink hot chocolate', 12], ['Stay in pajamas', 7], ['Watch movies', 5], ['Make snow angels', 3]],
  ['Name something that\'s round.', ['A ball', 38], ['The sun', 13], ['A pizza', 12], ['A wheel', 11], ['The moon', 9], ['A cookie', 7], ['A clock', 6], ['An orange', 4]],
  ['Name something grown-ups always say no to.', ['Candy before dinner', 26], ['Staying up late', 23], ['A puppy', 15], ['More screen time', 14], ['Dessert first', 8], ['A school-night sleepover', 7], ['Soda', 4], ['Skipping the bath', 3]],
  ['Name something you need to make a sandwich.', ['Bread', 39], ['Peanut butter', 17], ['Jelly', 12], ['Cheese', 11], ['Ham / Turkey', 10], ['A knife', 5], ['Lettuce', 3], ['Mayo', 3]],
  ['Name a character from a cartoon movie.', ['Elsa', 22], ['Mickey Mouse', 21], ['Woody', 14], ['Moana', 11], ['Buzz Lightyear', 10], ['Simba', 9], ['Nemo', 7], ['Stitch', 6]],
  ['Name something that\'s green.', ['Grass', 32], ['Frogs', 16], ['Trees / Leaves', 15], ['Broccoli', 11], ['A green light', 8], ['Slime', 7], ['Money', 6], ['The Grinch', 5]],
  ['Name something you\'d pack for sleepaway camp.', ['Sleeping bag', 27], ['Flashlight', 20], ['Bug spray', 13], ['Clothes', 12], ['Toothbrush', 9], ['Sunscreen', 8], ['A stuffed animal', 7], ['Snacks', 4]],
  ['Name something you do at the dentist.', ['Open wide', 33], ['Get your teeth cleaned', 25], ['Rinse and spit', 14], ['Get X-rays', 9], ['Pick a prize', 8], ['Get a new toothbrush', 6], ['Cry', 5]],
  ['Name something that\'s fun to jump on or in.', ['A trampoline', 31], ['Puddles', 24], ['A pool', 17], ['A pile of leaves', 12], ['The bed', 9], ['A bounce house', 5], ['Snow', 2]],
  ['Name a pet you\'d love to have.', ['Dog', 36], ['Cat', 22], ['Bunny', 10], ['Hamster', 9], ['Horse / Pony', 8], ['Fish', 6], ['Lizard', 5], ['Monkey', 4]],
  ['Name something that\'s loud.', ['Fireworks', 26], ['Thunder', 22], ['A fire truck', 15], ['A drum', 11], ['A baby crying', 9], ['A lion\'s roar', 7], ['A vacuum', 6], ['A leaf blower', 4]]
];

const LATE3 = [
  ['Name something that happens on a guys\' or girls\' trip that stays on the trip.', ['Flirting with a stranger', 24], ['Drinking too much', 22], ['The strip club', 15], ['Gambling losses', 13], ['Skinny-dipping', 9], ['A kiss', 8], ['A tattoo', 6], ['Dancing on a table', 3]],
  ['Name something that\'s a total mood killer.', ['The phone ringing', 22], ['The kids walking in', 21], ['Bad breath', 17], ['Talking about the ex', 12], ['The dog watching', 9], ['A leg cramp', 8], ['Mom calling', 7], ['Passing gas', 4]],
  ['Name something people do in the back row of a movie theater.', ['Make out', 46], ['Sleep', 15], ['Sneak in drinks', 13], ['Text', 11], ['Talk', 8], ['Eat loud snacks', 5], ['Put their feet up', 2]],
  ['Name an excuse people give when they get caught staring.', ['"I zoned out"', 28], ['"I like your shirt"', 22], ['"I thought I knew you"', 19], ['"There\'s something on your face"', 13], ['"I was looking past you"', 10], ['"I wasn\'t staring"', 8]],
  ['Name something a couple does more of after ten years of marriage.', ['Sleep', 27], ['Argue', 19], ['Watch TV', 18], ['Talk about the kids', 12], ['Go to bed early', 9], ['Finish each other\'s sentences', 7], ['Pass gas in front of each other', 5], ['Eat at home', 3]],
  ['Name something people do at the office party that they regret on Monday.', ['Drink too much', 31], ['Hit on a coworker', 22], ['Dance', 15], ['Tell off the boss', 13], ['Overshare', 9], ['Sing karaoke', 6], ['Use the photocopier', 4]],
  ['Name something people bring out to spice up date night.', ['Wine', 31], ['Candles', 17], ['Lingerie', 16], ['Chocolate', 12], ['Massage oil', 9], ['A playlist', 7], ['Flowers', 5], ['A babysitter', 3]],
  ['Name a pet name people call their partner.', ['Babe / Baby', 43], ['Honey', 19], ['Sweetie', 12], ['Boo', 8], ['Love', 7], ['Daddy / Mama', 5], ['Sugar', 3], ['Pookie', 3]],
  ['Name something people do when they sneak in late.', ['Take off their shoes', 28], ['Tiptoe', 25], ['Leave the lights off', 17], ['Shush themselves', 9], ['Raid the fridge', 8], ['Trip over something', 7], ['Sleep on the couch', 6]],
  ['Name a place people get a tattoo and regret it later.', ['Lower back', 31], ['Neck', 17], ['Face', 14], ['Ring finger', 11], ['Chest', 9], ['Ankle', 7], ['Butt', 7], ['Knuckles', 4]],
  ['Name a job people fantasize about dating.', ['Firefighter', 27], ['Doctor / Nurse', 20], ['Bartender', 13], ['Athlete', 11], ['Pilot', 9], ['Cop', 8], ['Personal trainer', 7], ['Musician', 5]],
  ['Name something you\'d find in a nightstand drawer.', ['Condoms', 24], ['A book', 16], ['Lotion', 15], ['Chargers', 12], ['Medicine', 11], ['A flashlight', 8], ['Tissues', 7], ['Something with batteries', 7]],
  ['Name something people do after one too many glasses of wine at Thanksgiving.', ['Overshare', 26], ['Bring up politics', 21], ['Fall asleep', 17], ['Cry', 11], ['Tell the old stories', 10], ['Start an argument', 8], ['Flirt with an in-law', 4], ['Sing', 3]],
  ['Name a reason thin walls are a problem.', ['Hearing the neighbors\' "fun"', 34], ['Loud TV', 17], ['Arguments', 15], ['Snoring', 13], ['Music', 10], ['A crying baby', 7], ['Phone calls', 4]],
  ['Name something people say to get out of a second date.', ['"I\'m really busy"', 29], ['"I\'m not ready for anything"', 22], ['"Let\'s just be friends"', 18], ['"I got back with my ex"', 11], ['"I\'m moving"', 8], ['Nothing at all', 7], ['"It\'s not you, it\'s me"', 5]]
];

// Thanksgiving & Family: the dinner table, the relatives and the leftovers.
const FAMILY = [
  ['Name something everyone fights over at Thanksgiving dinner.', ['The last roll', 22], ['The drumstick', 20], ['Politics', 17], ['The good seat', 12], ['The TV remote', 11], ['The last slice of pie', 10], ['Who does the dishes', 5], ['The wishbone', 3]],
  ['Name something people do after Thanksgiving dinner.', ['Nap', 36], ['Watch football', 24], ['Eat pie', 14], ['Do the dishes', 10], ['Unbutton their pants', 7], ['Go for a walk', 5], ['Play games', 4]],
  ['Name something that goes wrong when cooking a turkey.', ['It\'s dry', 32], ['Still frozen', 23], ['Burned', 16], ['Undercooked', 12], ['Left the giblet bag in', 8], ['It caught fire', 5], ['Dropped it', 4]],
  ['Name a Thanksgiving food people only pretend to like.', ['Cranberry sauce', 31], ['Yams with marshmallows', 18], ['Green bean casserole', 17], ['Brussels sprouts', 12], ['Dry turkey', 9], ['Giblet gravy', 7], ['Jell-O salad', 4], ['Mincemeat pie', 2]],
  ['Name something you\'re thankful for.', ['Family', 38], ['Health', 21], ['Friends', 13], ['Food', 9], ['A job', 7], ['A home', 6], ['Pets', 4], ['The day off', 2]],
  ['Name someone who always shows up to Thanksgiving.', ['Grandma', 27], ['The uncle with opinions', 19], ['The cousins', 15], ['Someone\'s new date', 13], ['The aunt who talks a lot', 11], ['The neighbor', 6], ['The family dog', 5], ['A random plus-one', 4]],
  ['Name something the kids\' table has that the grown-ups\' table doesn\'t.', ['Mac and cheese / Nuggets', 22], ['Plastic cups', 21], ['Spilled drinks', 16], ['Fun', 14], ['Crayons', 10], ['Paper plates', 8], ['Juice boxes', 6], ['No politics', 3]],
  ['Name something an uncle does at every family gathering.', ['Tells the same stories', 26], ['Tells bad jokes', 22], ['Falls asleep on the couch', 17], ['Talks politics', 13], ['Drinks too much', 9], ['Mans the grill', 6], ['Pulls a quarter from your ear', 4], ['Asks about your job', 3]],
  ['Name something Grandma always says.', ['"Have you eaten?"', 26], ['"You\'ve gotten so big"', 22], ['"Take some home"', 16], ['"When are you getting married?"', 12], ['"Give me a hug"', 9], ['"In my day…"', 8], ['"Put on a sweater"', 5], ['"You look thin"', 2]],
  ['Name a kind of pie.', ['Pumpkin', 30], ['Apple', 26], ['Pecan', 15], ['Cherry', 9], ['Key lime', 6], ['Blueberry', 5], ['Sweet potato', 5], ['Chocolate cream', 4]],
  ['Name something people do while waiting for the turkey.', ['Snack', 28], ['Watch the parade or the game', 25], ['Drink', 15], ['Hover in the kitchen', 11], ['Set the table', 9], ['Play games', 6], ['Catch up', 4], ['Complain they\'re hungry', 2]],
  ['Name something you\'d see in the Thanksgiving Day parade.', ['Giant balloons', 37], ['Floats', 22], ['Marching bands', 16], ['Santa', 11], ['Singers lip-syncing', 6], ['Dancers', 5], ['Clowns', 3]],
  ['Name a reason you\'d loosen your belt.', ['Ate too much', 61], ['Gained weight', 14], ['Sitting down', 10], ['It\'s too tight', 8], ['Long car ride', 4], ['The pants shrank', 3]],
  ['Name something people do with Thanksgiving leftovers.', ['Make a sandwich', 36], ['Eat them for days', 18], ['Send them home with guests', 16], ['Make soup', 11], ['Freeze them', 9], ['Midnight snack', 6], ['Make a casserole', 4]],
  ['Name something families do together on a holiday.', ['Eat', 30], ['Play board games', 19], ['Watch football', 14], ['Watch a movie', 12], ['Take a family photo', 9], ['Go for a walk', 6], ['Argue', 6], ['Play cards', 4]],
  ['Name something that gets passed around the dinner table.', ['Mashed potatoes', 22], ['Rolls', 20], ['Gravy', 18], ['Salt and pepper', 14], ['Butter', 10], ['The turkey', 8], ['Gossip', 5], ['A cold', 3]],
  ['Name something a host says when guests arrive.', ['"Come on in"', 27], ['"Let me take your coat"', 20], ['"Can I get you a drink?"', 18], ['"You made it!"', 13], ['"Shoes off, please"', 9], ['"Excuse the mess"', 8], ['"You shouldn\'t have"', 5]],
  ['Name something a little kid does at a family dinner.', ['Refuses to eat', 26], ['Crawls under the table', 19], ['Spills a drink', 17], ['Says something embarrassing', 14], ['Cries', 10], ['Feeds the dog', 8], ['Falls asleep', 4], ['Plays with the food', 2]],
  ['Name a game that ends in a family argument.', ['Monopoly', 51], ['Uno', 14], ['Scrabble', 9], ['Poker / Cards', 8], ['Charades', 6], ['Risk', 5], ['Trivial Pursuit', 4], ['Sorry!', 3]],
  ['Name something Dad does while "watching" the game.', ['Falls asleep', 41], ['Yells at the TV', 23], ['Eats', 13], ['Checks his phone', 9], ['Coaches from the couch', 8], ['Drinks a beer', 6]],
  ['Name something you\'d see in an old family photo album.', ['Bad haircuts', 25], ['Baby pictures', 23], ['Wedding photos', 15], ['Old cars', 10], ['Ugly outfits', 10], ['Relatives you don\'t know', 8], ['Vacations', 6], ['Mustaches', 3]],
  ['Name something Mom reminds you to do no matter how old you are.', ['Call her', 26], ['Wear a jacket', 21], ['Eat something', 15], ['Drive safe', 14], ['Go to the doctor', 9], ['Say thank you', 6], ['Get some sleep', 5], ['Text when you get home', 4]],
  ['Name something people say they\'ll do after the big meal but never do.', ['Go for a walk', 30], ['Do the dishes', 23], ['Start a diet', 19], ['Skip dessert', 12], ['Play football outside', 8], ['Stay awake', 5], ['Leave early', 3]],
  ['Name something grown siblings still fight about.', ['Who Mom likes best', 24], ['Money', 20], ['Who hosts the holidays', 15], ['Childhood grudges', 13], ['Politics', 11], ['Who looks after the parents', 9], ['The inheritance', 5], ['Board games', 3]],
  ['Name something that\'s stuffed.', ['A turkey', 35], ['A teddy bear', 19], ['A pepper', 12], ['A pillow', 9], ['Pizza crust', 8], ['An olive', 7], ['Your stomach', 6], ['A suitcase', 4]],
  ['Name a fall activity.', ['Apple picking', 20], ['The pumpkin patch', 20], ['Jumping in leaves', 17], ['Football', 14], ['A hayride', 10], ['A corn maze', 8], ['A bonfire', 7], ['Carving pumpkins', 4]]
];

// Work & School.
const WORK = [
  ['Name something people do in a meeting instead of paying attention.', ['Check their phone', 33], ['Doodle', 21], ['Daydream', 16], ['Answer emails', 12], ['Watch the clock', 8], ['Snack', 5], ['Shop online', 3], ['Fall asleep', 2]],
  ['Name something people take home from work.', ['Pens', 37], ['Printer paper', 14], ['Toilet paper', 11], ['Snacks / Coffee', 11], ['Sticky notes', 9], ['Stress', 8], ['A stapler', 6], ['Someone\'s lunch', 4]],
  ['Name something people write in a work email that really means something else.', ['"Per my last email"', 31], ['"Just circling back"', 20], ['"Thanks in advance"', 14], ['"As discussed"', 11], ['"Friendly reminder"', 10], ['"Let\'s take this offline"', 8], ['"Hope this helps"', 6]],
  ['Name something a substitute teacher has to deal with.', ['Kids switching names', 27], ['Nobody listens', 24], ['Paper airplanes', 14], ['"Our teacher lets us"', 13], ['Kids on phones', 9], ['Begging for a movie', 8], ['Bathroom requests', 5]],
  ['Name something people do on their lunch break.', ['Eat', 34], ['Scroll their phone', 21], ['Run errands', 13], ['Take a walk', 11], ['Nap in the car', 8], ['Work anyway', 6], ['Gossip', 4], ['Go to the gym', 3]],
  ['Name a job people think is easy but isn\'t.', ['Teacher', 24], ['Server', 21], ['Stay-at-home parent', 15], ['Cashier', 11], ['Nurse', 10], ['Farmer', 7], ['Lifeguard', 6], ['Truck driver', 6]],
  ['Name an excuse for not doing your homework.', ['The dog ate it', 34], ['Left it at home', 21], ['I was sick', 13], ['The printer broke', 12], ['Didn\'t know it was due', 8], ['I had practice', 6], ['My sibling ruined it', 4], ['The internet was out', 2]],
  ['Name something you\'d find on an office desk.', ['A computer', 26], ['A coffee mug', 19], ['Family photos', 16], ['Pens', 12], ['A stapler', 8], ['Sticky notes', 8], ['A plant', 6], ['A candy dish', 5]],
  ['Name something people do on a video call when the camera is off.', ['Eat', 24], ['Stay in pajamas', 21], ['Do chores', 15], ['Scroll their phone', 14], ['Lie in bed', 10], ['Use the bathroom', 7], ['Walk the dog', 5], ['Nap', 4]],
  ['Name something teachers take away from students.', ['Phones', 43], ['Gum / Candy', 14], ['Toys', 13], ['Notes', 10], ['Hats', 7], ['Earbuds', 6], ['Trading cards', 5], ['A slingshot', 2]],
  ['Name a reason someone gets fired.', ['Always late', 24], ['Stealing', 21], ['Not doing the work', 16], ['Fighting with the boss', 12], ['Sleeping on the job', 9], ['Something they posted', 8], ['Lying', 6], ['Drinking at work', 4]],
  ['Name something everyone remembers about high school.', ['Prom', 23], ['Their friends', 18], ['Football games', 14], ['A favorite teacher', 12], ['Cafeteria food', 10], ['Their locker', 8], ['Graduation', 8], ['Their first car', 7]],
  ['Name something you\'d see in a school cafeteria.', ['Trays', 23], ['Pizza', 19], ['Milk cartons', 17], ['Lunch ladies', 14], ['Long tables', 11], ['Tater tots', 7], ['A vending machine', 5], ['Mystery meat', 4]],
  ['Name something people do on their last day at a job.', ['Say goodbye', 26], ['Pack up the desk', 24], ['Eat cake', 14], ['Slack off', 13], ['Turn in their keys', 9], ['Take some supplies', 6], ['Tell off the boss', 5], ['Send a farewell email', 3]],
  ['Name a class everybody liked.', ['Gym', 30], ['Art', 19], ['Lunch', 14], ['Music / Band', 11], ['Recess', 9], ['Shop', 7], ['Drama', 5], ['Cooking / Home ec', 5]],
  ['Name something the boss says that makes everyone groan.', ['"Quick meeting"', 26], ['"We need you Saturday"', 22], ['"Team-building exercise"', 16], ['"Got a minute?"', 13], ['"Mandatory fun"', 8], ['"We\'re like a family"', 8], ['"No raises this year"', 7]]
];

// Travel & Vacation.
const TRAVEL = [
  ['Name something people forget to pack.', ['Toothbrush', 30], ['Phone charger', 25], ['Underwear', 13], ['Socks', 9], ['Deodorant', 8], ['Swimsuit', 6], ['Medication', 5], ['Pajamas', 4]],
  ['Name something annoying on an airplane.', ['A crying baby', 30], ['A seat kicker', 20], ['No legroom', 15], ['The seat in front reclining', 11], ['A chatty neighbor', 9], ['Delays', 7], ['An armrest hog', 5], ['Smelly food', 3]],
  ['Name something people take from a hotel room.', ['Shampoo / Soap', 38], ['Towels', 19], ['Pens / Notepad', 13], ['The robe', 10], ['Slippers', 7], ['Coffee / Tea', 6], ['Hangers', 4], ['A pillow', 3]],
  ['Name a city tourists love.', ['New York', 26], ['Paris', 19], ['Las Vegas', 14], ['London', 11], ['Rome', 9], ['Orlando', 8], ['Tokyo', 7], ['San Diego', 6]],
  ['Name something people buy at the airport.', ['Water', 26], ['Snacks', 22], ['A magazine or book', 14], ['Coffee', 13], ['A neck pillow', 9], ['Headphones / Charger', 7], ['Souvenirs', 5], ['Gum', 4]],
  ['Name something people do on a cruise.', ['Eat', 31], ['Drink', 20], ['Sunbathe', 14], ['Gamble', 11], ['Swim', 8], ['See a show', 7], ['Shore excursions', 5], ['Get seasick', 4]],
  ['Name something you see at a theme park.', ['Roller coasters', 28], ['Long lines', 24], ['Costumed characters', 13], ['Overpriced food', 12], ['Crying kids', 8], ['Strollers', 6], ['Churros', 5], ['Matching family shirts', 4]],
  ['Name something that ruins a vacation.', ['Bad weather', 30], ['Getting sick', 21], ['Lost luggage', 14], ['A canceled flight', 12], ['Sunburn', 8], ['Fighting with family', 7], ['A bad hotel', 5], ['A lost wallet or passport', 3]],
  ['Name something tourists do that locals hate.', ['Stop in the middle of the sidewalk', 24], ['Take photos of everything', 21], ['Drive slow', 17], ['Ask for directions', 11], ['Wear fanny packs', 9], ['Block the escalator', 8], ['Crowd the beach', 6], ['Complain about prices', 4]],
  ['Name a souvenir people bring home.', ['T-shirt', 28], ['Magnet', 21], ['Keychain', 16], ['Shot glass', 12], ['Postcard', 8], ['Mug', 6], ['Snow globe', 5], ['Seashells', 4]],
  ['Name something that\'s in every hotel room.', ['A bed', 23], ['A TV', 20], ['Tiny shampoo', 15], ['A mini fridge', 12], ['A Bible', 9], ['An ironing board', 8], ['A safe', 7], ['A coffee maker', 6]],
  ['Name something people do the minute they get home from vacation.', ['Unpack', 24], ['Do laundry', 21], ['Sleep in their own bed', 19], ['Shower', 12], ['Check the mail', 9], ['Pick up the pet', 7], ['Order food', 5], ['Look at the photos', 3]],
  ['Name a country people dream of visiting.', ['Italy', 24], ['Japan', 17], ['France', 14], ['Australia', 12], ['Greece', 10], ['Ireland', 9], ['Mexico', 7], ['Egypt', 7]],
  ['Name something you do at a rest stop.', ['Use the bathroom', 43], ['Stretch', 18], ['Buy snacks', 15], ['Walk the dog', 9], ['Nap', 7], ['Check the map', 5], ['Switch drivers', 3]],
  ['Name something people post from vacation.', ['Sunset / Beach photos', 30], ['Their feet by the pool', 18], ['Food pictures', 17], ['Selfies', 14], ['The plane wing', 9], ['Drinks', 7], ['The hotel view', 5]],
  ['Name something that\'s different in another country.', ['The language', 31], ['The food', 21], ['The money', 15], ['Which side they drive on', 12], ['The outlets', 8], ['The toilets', 6], ['Tipping', 4], ['The time zone', 3]]
];

// More Fast Money.
const FAST2 = [
  ['Name a side dish.', ['Mashed potatoes', 34], ['Fries', 21], ['Salad', 15], ['Mac and cheese', 12], ['Stuffing', 9], ['Coleslaw', 5], ['Rice', 4]],
  ['Name something you put whipped cream on.', ['Pumpkin pie', 46], ['Hot chocolate', 19], ['Ice cream sundae', 14], ['Strawberries', 9], ['Waffles / Pancakes', 8], ['Coffee', 4]],
  ['Name a color of fall leaves.', ['Orange', 37], ['Red', 31], ['Yellow', 22], ['Brown', 8], ['Gold', 2]],
  ['How many people are at your Thanksgiving table?', ['10', 26], ['12', 22], ['8', 19], ['6', 13], ['15', 11], ['20', 9]],
  ['Name something you put gravy on.', ['Mashed potatoes', 51], ['Turkey', 24], ['Biscuits', 11], ['Stuffing', 8], ['Fries', 4], ['Everything', 2]],
  ['Name a family member.', ['Mom', 36], ['Dad', 22], ['Grandma', 14], ['Brother', 10], ['Sister', 9], ['Uncle', 5], ['Cousin', 4]],
  ['Name a bird people eat.', ['Chicken', 49], ['Turkey', 36], ['Duck', 9], ['Goose', 3], ['Quail', 2], ['Pheasant', 1]],
  ['Name something you carve.', ['Turkey', 41], ['Pumpkin', 34], ['Wood', 13], ['Ham', 6], ['Ice', 3], ['A roast', 3]],
  ['Name a utensil.', ['Fork', 46], ['Spoon', 28], ['Knife', 21], ['Spatula', 3], ['Chopsticks', 2]],
  ['Name a football team.', ['Cowboys', 29], ['Chiefs', 16], ['49ers', 13], ['Patriots', 12], ['Packers', 10], ['Eagles', 8], ['Chargers', 7], ['Raiders', 5]],
  ['Name something you sit on.', ['Chair', 44], ['Couch', 31], ['Stool', 8], ['Bench', 7], ['The floor', 5], ['A bed', 5]],
  ['Name a nut.', ['Peanut', 31], ['Almond', 22], ['Walnut', 15], ['Cashew', 14], ['Pecan', 12], ['Pistachio', 6]],
  ['Name a hot drink.', ['Coffee', 51], ['Tea', 22], ['Hot chocolate', 20], ['Apple cider', 5], ['Hot toddy', 2]],
  ['Name a board game.', ['Monopoly', 46], ['Scrabble', 13], ['Clue', 11], ['Checkers', 9], ['Chess', 8], ['Sorry!', 7], ['Life', 6]],
  ['What time do you eat dinner?', ['6', 41], ['7', 26], ['5', 17], ['8', 11], ['9', 3], ['4', 2]],
  ['Name something in a salad.', ['Lettuce', 46], ['Tomato', 21], ['Cucumber', 11], ['Croutons', 9], ['Dressing', 7], ['Carrots', 4], ['Cheese', 2]],
  ['Name something you wear on your head.', ['Hat', 58], ['Beanie', 12], ['Helmet', 9], ['Headband', 8], ['Sunglasses', 6], ['Crown', 4], ['Wig', 3]],
  ['Name a month in the fall.', ['October', 44], ['November', 31], ['September', 25]],
  ['Name a kind of potato dish.', ['Mashed', 38], ['French fries', 26], ['Baked', 18], ['Scalloped', 7], ['Hash browns', 6], ['Tater tots', 5]],
  ['Name a tree.', ['Oak', 28], ['Pine', 25], ['Maple', 18], ['Palm', 12], ['Apple', 9], ['Birch', 5], ['Willow', 3]],
  ['How many slices of pie is too many?', ['3', 37], ['4', 24], ['2', 18], ['5', 12], ['There is no such thing', 6], ['10', 3]],
  ['Name something that makes you sleepy.', ['Turkey', 28], ['A big meal', 24], ['Wine', 14], ['A boring movie', 12], ['Medicine', 9], ['Warm milk', 7], ['A long drive', 6]],
  ['Name a number between 1 and 10.', ['7', 34], ['3', 16], ['5', 14], ['8', 11], ['4', 9], ['2', 8], ['9', 8]],
  ['Name a car brand.', ['Ford', 26], ['Toyota', 24], ['Honda', 17], ['Chevy', 14], ['Tesla', 9], ['BMW', 6], ['Jeep', 4]],
  ['Name a pizza chain.', ['Domino\'s', 33], ['Pizza Hut', 28], ['Little Caesars', 17], ['Papa John\'s', 14], ['Round Table', 5], ['Costco', 3]],
  ['Name something you find in a couch.', ['Loose change', 41], ['The remote', 27], ['Crumbs', 16], ['Pens', 6], ['A sock', 5], ['Toys', 5]],
  ['Name a relative you see once a year.', ['Cousin', 34], ['Uncle', 23], ['Aunt', 20], ['Grandparents', 12], ['In-laws', 7], ['Great-aunt', 4]],
  ['Name a color of M&M.', ['Red', 27], ['Blue', 23], ['Green', 19], ['Yellow', 14], ['Brown', 10], ['Orange', 7]],
  ['Name something you spread on a roll.', ['Butter', 71], ['Jam', 11], ['Honey', 8], ['Gravy', 5], ['Cream cheese', 3], ['Mayo', 2]],
  ['Name a place people watch the big game.', ['Living room', 46], ['A bar', 24], ['A friend\'s house', 14], ['The stadium', 11], ['The garage', 3], ['Their phone', 2]],
  ['How many hours does it take to cook a turkey?', ['4', 37], ['3', 23], ['5', 19], ['6', 11], ['2', 6], ['8', 4]],
  ['Name a dessert topping.', ['Whipped cream', 43], ['Chocolate syrup', 19], ['Sprinkles', 15], ['Ice cream', 11], ['Caramel', 7], ['A cherry', 5]]
];

function build(list, prefix, pack) {
  return list.map((row, i) => ({
    id: prefix + (i + 1),
    pack: pack || null,
    text: row[0],
    answers: row.slice(1).map(([text, pts]) => ({ text, pts }))
  }));
}

// Question packs the host can switch on in the lobby.
// Ids: one letter per pack ("c" is reserved for the host's own questions, "f" for Fast Money).
const PACKS = [
  { id: 'general', name: 'General', blurb: 'A bit of everything.', adult: false, questions: build(GENERAL.concat(GENERAL2), 'm', 'general') },
  { id: 'sports', name: 'Sports', blurb: 'Games, fans and gym excuses.', adult: false, questions: build(SPORTS.concat(SPORTS2, SPORTS3), 's', 'sports') },
  { id: 'cars', name: 'Cars', blurb: 'Driving, drivers and what breaks.', adult: false, questions: build(CARS.concat(CARS2, CARS3), 'k', 'cars') },
  { id: 'family', name: 'Thanksgiving & Family', blurb: 'Turkey, relatives and the leftovers.', adult: false, questions: build(FAMILY, 't', 'family') },
  { id: 'holidays', name: 'Holidays', blurb: 'Christmas to the Fourth of July.', adult: false, questions: build(HOLIDAYS.concat(HOLIDAYS2, HOLIDAYS3), 'h', 'holidays') },
  { id: 'food', name: 'Food & Drink', blurb: 'Eating out, snacks and bar orders.', adult: false, questions: build(FOOD.concat(FOOD2, FOOD3), 'd', 'food') },
  { id: 'screen', name: 'Movies, TV & Music', blurb: 'Pop culture.', adult: false, questions: build(SCREEN.concat(SCREEN2, SCREEN3), 'e', 'screen') },
  { id: 'history', name: 'History', blurb: 'Kings, wars, inventions and the old days.', adult: false, questions: build(HISTORY.concat(HISTORY2, HISTORY3), 'y', 'history') },
  { id: 'animals', name: 'Animals', blurb: 'Pets, zoo animals and bugs.', adult: false, questions: build(ANIMALS.concat(ANIMALS2, ANIMALS3), 'a', 'animals') },
  { id: 'kids', name: 'Kids', blurb: 'Easy ones written for younger players.', adult: false, questions: build(KIDS.concat(KIDS2, KIDS3), 'j', 'kids') },
  { id: 'work', name: 'Work & School', blurb: 'Bosses, meetings, homework and the cafeteria.', adult: false, questions: build(WORK, 'w', 'work') },
  { id: 'travel', name: 'Travel & Vacation', blurb: 'Airports, hotels, road trips and tourists.', adult: false, questions: build(TRAVEL, 'v', 'travel') },
  { id: 'late', name: 'Late Night', blurb: 'Adults only: dating, drinking, bad decisions.', adult: true, questions: build(LATE.concat(LATE2, LATE3), 'n', 'late') }
];

module.exports = {
  packs: PACKS,
  main: [].concat(...PACKS.map(p => p.questions)),
  fast: build(FAST.concat(FAST2), 'f')
};
