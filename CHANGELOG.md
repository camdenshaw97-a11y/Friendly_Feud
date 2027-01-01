# Friend Feud: what changed, and when

Every change to the game gets an entry here, newest first. The version number is the same one
shown in small print on the TV's start screen and on the phone join screen, so you can tell at a
glance which version a screen is running.

Times are Pacific. The code in brackets is the GitHub commit for that change: on GitHub, open
**Commits** and click it to see exactly which lines changed, or to get the game back to how it
was at that point.

## 1.21 · January 1, 2027

- The launcher's "Manage running games" panel can now watch this game: with the admin PIN it opens the TV's
  view of a room, without sound and without any controls. A watcher doesn't count as a TV or a player.

## 1.20 · January 1, 2027

- Game Night's launcher can now end a game that was left running. With the admin PIN, its "Manage running
  games" panel lists the rooms open here and ends any of them. Every TV and phone in an ended room shows
  "This game was ended" and forgets it, so the room can't come back by itself. Saved games are kept.
- The same panel shows who is connected right now, by name.

## 1.19 · December 26, 2026

- Fixed: the walkthrough card no longer covers the bottom of the menu, How to play or the admin panel on the host's phone.

## 1.18 · December 26, 2026

**A walkthrough for first-time hosts**
- The TV now walks people through the start, one step at a time: the host scans in first and taps "I’m the host", then everyone else joins a team,
  and it says who has to tap start. It leaves by itself when the game starts.
- On phones, a card asks "Are you the host?" and then says what to do next, with a start button when
  the game is ready.
- "Skip the walkthrough" (TV) and "Hide" (phone) are remembered. A small button brings it back.
- Opening the TV page on a phone now offers to set that phone up as the TV, full screen, from Game Night.
- It is the same file, guide.js, in every game. It only reads the lobby and presses its buttons.

## 1.17 · December 26, 2026

**A new look, admin controls and a recap, to match the newer games**
- New look on the TV and the phones: a strike-in-lights logo, chunky outlined cards, a colour for each team, and a new text font (Outfit). The scoreboard lobby now shows how a round works and what tonight's game is set to.
- Every phone has a top bar with the room code, **?** (How to play) and **≡** (the menu). The lobby has side-by-side team boxes, a tile for each setting (the host taps one to change it), and a QR code and link to share.
- **Admin controls** (≡, then Admin controls) unlock with the same PIN as the newer games. Pause, undo, skip a question, call the game, end it, fix a score, move, rename or kick a player, block a name, or make someone else the host, which gets a game going again if the host's phone dies. The PIN is `ADMIN_PIN` on the server (Render, Environment). Without it the panel stays locked.
- **Pause**, for the host or an admin. The Fast Money clock stops and picks up where it was.
- **Round by round** at the end: every question, who took it, how, and for how many points.
- "Are you sure?" questions are now part of the game instead of the browser's own pop-ups.
- Shared code: `admin.js` (server) and `party.js` (phones), the same files in each of the earlier games. `npm test` checks them.

## 1.16 · December 23, 2026

- **Black Pack** (new pack, 36 questions): "Name a dish you only eat if you know who made it." Food, family, church, hair, music, TV and sayings, with just a little history. It is written to be funny and playable for the whole table, whoever is sitting at it.
- Like every pack except General, it is off until the host switches it on. The bank is now 650 questions.

## 1.15 · December 19, 2026

- **Phones only.** No TV needed any more. On the join screen, type your name and tap **No TV? Start a phones-only game**: that phone starts the room and joins it, and everyone else joins with its code as usual.
- In a phones-only game every phone gets a **Board** button that shows the TV screen right on the phone, full size and turned sideways. The phone that started the game sees the real TV screen there, so its settings and buttons work; everyone else sees a view-only copy with the sound off.
- The starting phone keeps the TV screen running out of sight, so the room keeps its big-screen controls, sound and backup: a refresh, or a server restart, brings the game back from that phone.
- A game started on a TV works exactly as before; the Board button only shows in phones-only games.
- Shared code: `phones.js` (the same file in every TV-led game), a few lines in `tv.html` (`?frame=own|view`), and a `phones` flag on the room in `server.js`.

## 1.14 · December 17, 2026

- **Player profiles.** A phone with a Game Night profile now shows a "Play as" switch on the join screen: Guest (the default) or the player's own profile. Phones without a profile get a small "Track your stats" link to the hub.
- When a game ends, the results of everyone who played as their profile are saved to their stats on the Game Night hub (win or loss, score, and a few numbers from this game). Guests and bots are never saved, and nothing is sent when nobody played as a profile.
- Saving needs `RESULTS_KEY` on Render (the `game-night-profiles` env group). Without it the game plays exactly as before.
- Shared code: `profiles.js` (the server side) and the "Game Night profiles" block at the end of `common.js`. Master copies live in the Game-Night repo under `profiles/`.

## 1.13 · December 17, 2026

**Back to Game Night**
- Every phone and TV page now has a way back to the Game Night page (friendgamenight.onrender.com) to switch games. It is the same in every game on Game Night.
- Phone: a small house button next to the room code at the top while you're in a game, and in the top-left corner on the join screen.
- TV: a "Game Night" tab at the top. It fades away after a few seconds so it stays off the screen, and comes back when you move the mouse.
- If the page is in a room it asks first ("Switch games?"), since leaving takes this phone out of the game, or takes the big screen away. On the join screen it goes straight back.

## 1.12 · December 11, 2026

**Phones**
- A new screen now always opens at its top. Before, the scroll from the join page (or from the phone's keyboard) carried over after joining, so the top of the lobby or the game (your name, the room code) could open cut off.

**Join a game list**
- The Game Night page's "Join a game" list no longer offers a room that everyone has left. The `/rooms` list now counts only the phones connected right now, and leaves off a room with no phone and no TV open. Before, a finished or abandoned game stayed on the list, with its old player count, for up to 45 minutes.

## 1.11 · December 11, 2026

**Join from the Game Night page**
- Every room code now starts with this game's own letter, **F** (for example FKMT). The other
  three letters are still random. That first letter is how the Game Night page
  (friendgamenight.onrender.com) knows which game a code belongs to, so a friend can tap
  "Join a game" there, type the code, and land in this room without being sent this game's link.
- New `/rooms` address: lists the rooms open right now (code, how many people are in, and whether
  the game has started; no names) for that "Join a game" button. Only the Game Night page may read
  it from another site. Rooms quiet for 45 minutes are left off the list.
- Nothing else changed: same rules, same screens.

## 1.10 · November 26, 2026 (Thanksgiving)

**184 new questions and three new packs**
- **Thanksgiving & Family** (new pack, 26 questions): the turkey, the relatives, the kids' table,
  the leftovers. "Name something an uncle does at every family gathering."
- **Work & School** (new, 16) and **Travel & Vacation** (new, 16).
- **Every existing pack got more**: General +16 (86), Sports +12, Cars +10, Holidays +13, Food &
  Drink +12, Movies/TV/Music +12, History +12, Animals +12, Kids +12, Late Night +15.
- **Fast Money** has 32 more quick ones (72 in all), several of them about the dinner table.
- The bank is now 614 questions (it was 430). Anything a little inappropriate is in **Late Night**
  only, which is still off until the host switches it on and still wears its 18+ tag.
- The old questions keep their places, so the TV's memory of what you have already played still
  holds; the new ones simply have not been seen yet.
- Nothing else changed: same rules, same screens.

## 1.9 · November 17, 2026, 12:20 am

**A new look on every screen**
- The whole game has been redrawn: the TV scoreboard, the player phones and the host phone. Same
  navy, gold and red, same tall lettering, but flat and clean instead of shiny: the heavy bevels,
  glows and double gold frames are gone, and so are the spinning rays behind everything.
- **New logo.** FRIEND FEUD is now stacked lettering (FEUD in gold) with a red strike tile beside
  it, replacing the tilted oval badge. It is on the TV start screen, the lobby, the phone join
  screen and the browser tab.
- **The board.** Answers flip to bright blue with their points on a gold block, so the numbers
  read from across the room. The frame keeps its blinking marquee bulbs.
- **TV start screen** has the logo big on the left with the instructions and the Start button
  beside it, under a row of bulbs.
- **Phones.** Bigger PLAY and START THE GAME buttons, the bank in the top bar is a solid gold
  block, switches turn gold when on (they were green), and the buzzer is a flat red button.
- **Chat.** MY TEAM and EVERYONE are two solid tabs. Everyone is off-white (it was orange), so the
  two channels still never look alike.
- **Host phone.** The question card, answer list, STRIKE button and menu are restyled to match;
  the layout that keeps everything on one screen is unchanged.
- Nothing about how the game plays has changed: same rules, same wording, same buttons in the
  same places, same sounds and animations.

## 1.8 · October 12, 2026, 2:30 pm  [9a70993]

**A game now survives a server restart**
- Until now the whole game lived in the server's memory, so if the hosting company restarted the
  server mid-game (the free plan says it may, at any time), the game was gone. Now the scoreboard
  quietly keeps a copy of the game. If the server comes back having forgotten everything, the
  scoreboard hands the copy back and play carries on: same room code, teams, scores, strikes,
  revealed answers, chats, settings, and even Undo.
- **What everyone sees:** every screen says "Reconnecting…" while the server is away (on the free
  plan that can be about a minute). Then the TV shows **WE'RE BACK! RIGHT WHERE WE LEFT OFF**,
  phones show a short "We're back" note, and nobody has to type anything or tap anything.
- **Phones wait instead of leaving.** A phone that gets back before the scoreboard says "Hang
  tight. Bringing your game back…" and keeps its seat, for up to 10 minutes. If the scoreboard
  takes longer than that, phones go to the join screen with the code and name already filled in,
  and one tap on PLAY puts each person back in their own seat once the game is back.
- **Fast Money clock:** it stands still while the server is away. It comes back with the time it
  had left, plus 5 seconds for everyone to reconnect.
- **Not carried over:** the optional answer countdown if one was running (start it again), and a
  "press the new key" prompt for keyboard buzzers (tap Change again).
- **What it can't do:** the copy lives in the browser showing the scoreboard. If that computer or
  browser is closed for good, the game can't be brought back. A second screen watching the same
  game doesn't hold a copy; it waits for the main one.
- **An update in the middle of a game no longer ends it.** The scoreboard and phones reload
  themselves onto the new version and go straight back into the game. Because the scoreboard
  page was reloaded, the browser may keep it silent until someone clicks it or presses a key; a
  small note at the bottom of the TV says so when that happens.
- For a few seconds after a game is brought back, nobody can take a seat by typing another
  player's name: each seat is kept for the phone that was sitting in it.
- The copy is locked. The scoreboard holds it but can't read the answers in it, and the server
  only accepts a copy that it made itself for that same scoreboard.

**Small things**
- New page `/uptime` shows when the server last started, to tell at a glance whether it restarted.
- Pages only reload themselves for a real new version, not because the host's "waking up" page
  answered instead of the game.

## 1.7.2 · October 12, 2026, 12:55 pm  [7bf0fc9]

**A second walkthrough video, for the rest of the year**
- There are now two unlisted video pages. The first is the Christmas one from 1.7.1, and its link
  works exactly as before. The new one is the same walkthrough with nothing seasonal in it:
  everyday questions (pizza toppings, not Christmas trees), ordinary team names, no snow, and
  "Game night, anyone?" in place of "Christmas game night?" on the last screen.
- Like the first, the new page has no link from the game, an address ending in a random code,
  a note to search engines not to list it, and a preview picture when the link is pasted into a
  text or an email.
- The game itself is unchanged.

## 1.7.1 · October 12, 2026, 12:35 pm  [671d3d3]

**A private page for the walkthrough video**
- The 70-second walkthrough video (a holiday game played start to finish, with captions) now lives
  on the site, on a page of its own. Send someone the link and they can watch it in their browser:
  nothing to download, and it plays on phones.
- **The page is unlisted.** Nothing in the game links to it, the address ends in a random code,
  and it asks search engines not to list it. Pasting the link into a text or an email shows a
  preview picture with the game's name.
- Behind the scenes, the server learned to send a video in pieces as the viewer watches or skips
  around. iPhones won't play a video from a site that can't do that.
- The game itself is unchanged.

## 1.7 · October 12, 2026, 10:25 am  [56be504]

**Keyboard buzzers**
- New switch in the host's lobby, under Game settings: **Keyboard buzzers**. It is off until you
  turn it on. With it on, each team has one key on the keyboard of the computer showing the
  scoreboard, and pressing it buzzes in for whoever is up in the face-off for that team.
- **Pick the keys.** Each team's key is listed under the switch (they start as **A** for the team
  on the left and **L** for the team on the right). Tap **Change**, and the TV asks for a key: the
  next key pressed on its keyboard becomes that team's buzzer. Letters, numbers, Space, Enter, the
  arrows and the number pad all work. The two teams can't share a key, and if nothing is pressed
  for 20 seconds the old key stays.
- **The same switch is in the in-game Menu**, at the top, so keyboard buzzers can be turned off (or
  back on, or given different keys) in the middle of a game.
- The TV shows each team's key in the lobby and beside its score during a face-off. Phones show it
  under the buzzer, and the host's phone shows it next to the two names while the buzzers are live.
- Phone buzzers keep working while keyboard buzzers are on, and a keyboard buzz counts toward
  Fastest buzzer the same way a phone buzz does.
- Only the computer that started the room can buzz from its keyboard, so nobody can open the
  scoreboard on their own laptop and buzz from there. If the host is on a computer, the host's own
  keyboard works too.
- A team's key takes priority over the TV's F, M and B shortcuts while keyboard buzzers are on.
  Shift, Ctrl, Alt, Tab, Escape and the F1 to F12 keys can't be buzzers.

## 1.6 · October 11, 2026, 9:25 pm  [fdf86e6]

**Fast Money: tools for the host**
- **Change an answer after the buzzer.** When the clock stops, every answer that hasn't been
  revealed yet has a **Change** button on the host's phone. Tap it to fill in an answer the clock
  beat you to, swap a wrong tap for the right one, mark it "not on the list", or clear it. Once an
  answer has been revealed on the TV it is locked (Undo still works). Player two still can't be
  given an answer player one already said.
- **Put time back on the clock.** **+5 sec** sits beside the host's clock while it runs and adds
  five seconds per tap. If the clock runs out with a question still unanswered, and nothing has
  been revealed yet, **Put 5 seconds back on the clock** restarts it on the first unanswered
  question.

**Awards and stats**
- Fixed: the awards never appeared for anyone whose TV page had been open since before the update.
  A page that stays open keeps running the old version of the game, even after "Start a new game".
  Every screen now checks which version is current whenever it connects, and reloads itself if it
  is out of date, so this can't happen again.
- With Fast Money on, the awards used to show only on the winner screen, for the few seconds
  before Fast Money started. They still show there, and now the TV also ends the night on a
  closing screen: the winners, the final score, the Fast Money result and the awards.
- Each phone now shows **that player's own game**, not a copy of the TV: answers on the board,
  points added, strikes and best buzz time, with a badge for any award they won. It shows on the
  winner screen and again after Fast Money.

## 1.5.1 · October 11, 2026, 8:30 pm  [ba1bb39]

- The TV's music is now a real recording: **"Private Eye" by Kevin MacLeod** (incompetech.com),
  used under the Creative Commons Attribution 3.0 licence. It plays in the lobby and on the winner
  screen when Music is on. The built-in funk tune stays as the fallback, and the built-in horn
  fanfare still opens each round.
- The credit shows in the TV lobby while the recording plays, and is in the README.
- Recordings loop from where the music starts to where it ends, so silence at either end of a
  file isn't played each time round. (This track has about six seconds of it.)

## 1.5 · October 11, 2026, 7:45 pm  [5fc6fc9]

**End-of-game awards**
- The winner screen on the TV now shows up to three awards under the winning team: **MVP** (most
  answers put on the board, with their points), **Fastest buzzer** (quickest real buzz, in
  seconds) and **Most strikes**.
- Phones list the same awards under the board, and anyone who earned one gets a short message.
- Answers and strikes are credited to whoever was answering. Steals are a team effort and count
  for nobody. Undo takes them back off the record, a false start that the host resets doesn't
  count as a buzz, and a buzz the host calls by hand isn't timed.

**Music**
- Optional music on the TV while people join and again on the winner screen. It never plays over
  a round.
- It is **off until you turn it on**: the "Music" button in the TV lobby, or the **B** key. The TV
  remembers the choice. **M** still mutes everything.
- **Use a real recording:** put a file named `lobby.mp3` in the repo and the TV plays that,
  turned down to a sensible background level. An optional `fanfare.mp3` plays at the start of
  each round. Only add music you have the right to use (the repo is public).
- **Built-in tune:** with no recording, the TV plays an original 70s-style funk groove made in the
  browser: busy bass line, horn section, clav, handclaps and cowbell. It varies from pass to pass,
  so it takes over a minute to repeat. With music on, each round opens with a two-second horn
  fanfare in place of the short chime.

**Small things**
- Version number on the TV start screen and the phone join screen.
- This change log.

## 1.4 · October 11, 2026, 6:21 pm  [3b1a705]

**Motion and polish**
- Phones: buttons sink and spring back, switches slide, the answer-timer picker and the chat tabs
  have a highlight that glides between options, screens fade across, and the host menu, host chat
  and question editor slide up and back down.
- Phones: names pop into team cards, chat messages slide in, scores count up, and the two
  face-off players get a "YOU'RE IN!" or "TOO SLOW!" card. Players also see a quick card at the
  start of each round and "YOU WON!" at the end.
- TV: a "ROUND 2 · DOUBLE POINTS" band sweeps across before each round, points fly from the bank
  to the winning team, strikes land with a red flash and a jolt, and names pop into the lobby
  with a sound.
- Phones hold a round's points for the same beat as the TV, so nobody's phone shows the new score
  before the points land.
- PLAY and "Start a new game" show that they're working, and explain the wait while the server
  wakes up.
- Fixed: the Fast Money player pickers on the host phone reset whenever anyone sent a chat
  message.
- Devices set to "reduce motion" get the same game without the movement.

## 1.3.1 · October 11, 2026, 4:46 pm  [bd3f378]

- All nine themed packs go from 20 to 40 questions each (430 questions in total with General).

## 1.3 · October 11, 2026, 3:55 pm  [ef527f7]

- New question packs: History, Animals and Kids.
- The host can rename either team, in the lobby and from the Menu during a game. A name the host
  sets sticks.
- No repeated questions within a game, or from one game to the next in the same room, until every
  question in the chosen packs has been used.
- Join screen restyled to match the rest of the game.
- Icons sit dead centre in their buttons, and answers on the phone's mini scoreboard line up the
  same way as on the TV.
- The TV always shows the join QR code during a game, so anyone who drops can scan back in.

## 1.2.2 · October 11, 2026, 1:58 pm  [66fbd29]

- Chats are wiped at the start of every new game: team chats, the everyone chat and the host's.

## 1.2.1 · October 11, 2026, 1:37 pm  [b653103]

- Host phone: everything fits on one screen. Strike and the bottom row stay pinned, and the answer
  buttons get slimmer on shorter phones.

## 1.2 · October 11, 2026, 1:20 pm  [8d88829]

- The host picks the number of rounds, 1 to 15. Points go single, double, triple, then start over.
- Board size follows the points: 6 to 8 answers on single, 5 to 7 on double, 4 to 6 on triple.

## 1.1 · October 11, 2026, 12:27 pm  [df206e4]

- Chat has two tabs: My Team (private) and Everyone (both teams and the host).
- The question stays hidden on every screen until the face-off is won, so nobody can buzz early
  just to read it.
- Optional answer timer the host can start during a turn. It buzzes at zero; the host decides
  what happens next.
- Boards no longer always have 8 answers.
- Question packs: General, Sports, Cars, Holidays, Food & Drink, Movies TV & Music, Late Night.

## 1.0.2 · October 11, 2026, 11:38 am  [52194ae]

- On a computer, the main address shows a "Show the scoreboard here" button, so there's no need
  to type /tv.

## 1.0.1 · October 11, 2026, 11:25 am  [2bb148d]

- Fixed "Not found" on Render: the game now runs with all its files in one folder, the way they
  were uploaded to GitHub.

## 1.0 · October 11, 2026, 11:16 am  [3b39bd2]

- First version: TV scoreboard, phones join with a 4-letter room code, two teams and a host,
  face-off buzzers, strikes, pass or play, steals, double and triple rounds, team chat, your own
  questions, and Fast Money.
