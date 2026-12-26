# Arnis sparring

A 3D arnis sparring game for phones, played in the browser. Best of three rounds, five touches to win a round. Press **Solo** to fight a rival, or **Multiplayer** to send a friend a link and fight them.

## Controls

| Move | Buttons | Keyboard (as it comes) |
|---|---|---|
| Longjump | Longjump twice (once is a feint) | L |
| Extended longjump | Longjump, flick → | J |
| Bagsak | Bagsak | K |
| Abot | Bagsak, flick → | → + K |
| Kamay | Bagsak, flick ↑ | ↑ + K |
| Dukot | Bagsak, flick ↓ | ↓ + K |
| Block | Block | O |
| Skip | → → then Bagsak, Longjump or Block | same |
| Backstep | Backstep, or ← ← | Space, or ← ← |
| Sidestep | ↑ ↑ or ↓ ↓ | same |
| Backstep block | Backstep, then Block, or hold it | Space, then O |
| Double backstep | Backstep twice, or ← ← ← | Space twice, or ← ← ← |
| Pause (solo) | The pause button | P |

Controls in the menu, or the two buttons under the court, open your own set-up. It is kept on that device:

- **Keys** (computer): two keys for every action, with a key of its own for abot, kamay, dukot, skip and sidestep if you want one. A key that is already in use changes places with the one it replaces.
- **Button layout** (phone): drag the arrows, the four buttons, pause and the full screen button anywhere, make each one 70% to 160% of its usual size, and make them all more see-through. Buttons that overlap are pointed out. The layout is kept separately for a narrow, upright view.

A bout against a rival waits while the set-up is open. Against a friend it has to be done before the match.

## Rounds

Up to three rounds; whoever wins two first wins the bout. A round goes to 5 points or 1:45, and the next one starts by itself about four seconds after the last touch. Stamina is not refilled between rounds: both fighters get only the short breath they get after any point (18), and the ceiling of the bar, which drops as they fight, stays where it is. Score, clock and first-point advantage start again each round.

## What beats what up close

Abot goes in under a bagsak. Kamay takes the hand an abot brings, if it is thrown as the abot starts. Bagsak stops a longjump. A bagsak that finds nobody leaves the weight too far forward: a longjump has time to land, and a block or a backstep out of it comes late, so it has to be timed.

## After a longjump

A longjump or an extended longjump ends the attack. Only a block can follow until the feet are back, and blocking is no shortcut to the next attack. A block that stops something still opens a counter. An abot, kamay or dukot that misses can still flow into a longjump.

## Backstep

The head pulls away first and most of the ground is covered in the first few frames. The first of the two back taps already counts as the start of the step. Stepping as a longjump's dash begins makes it fall short; an abot has to be read beforehand; an extended longjump follows. Block can be added during the step.

The step stays short enough to answer from. The counter dashes as far as the gap that is left, and can be pressed during the step: it waits for the miss. Whoever was stepped away from gets a block up 10 frames late. A counter thrown within about a quarter of a second lands; a slow one can be blocked.

## Walang malinaw

When both strikes land together (within 2 frames, a thirtieth of a second) nobody scores. Both go back to their lines and fight on. A longjump and an extended longjump are equals: whichever lands first scores.

## Skip block

Double tap forward, then Block. It stops a longjump and an extended longjump and opens a counter. Catching a strike costs 1.6 times what a standing block pays, on top of the 7 for the skip.

## Block

Up in 3 frames. If nothing hits it, it needs 20 frames (a third of a second) before it can go up again, so blocking every feint leaves a gap for the real strike. A block that stopped something is ready again at once.

## Stamina

A full longjump costs 21, an extended one 25, a one-tap counter 15, a backstep 7 and a double backstep 14.

Below about a third of the bar a fighter is out of breath: every strike heaves back first, lands late (an abot takes 12 frames fresh, 22 when it starts, 37 on an empty bar) and takes longer to recover, and the block comes up late. Reach stays the same. Standing still brings it back.

## Difficulty

Easy, Normal, Hard or Expert, picked in the menu. It changes how fast a rival reacts and how well they read you. It never changes their speed, reach or stamina, and it doesn't apply to matches by link.

## Graphics

Auto, Light or High, on the main menu. Auto uses simpler fighters and shadows on phones, lowers the sharpness if frames run late, and starts in Light next time if that wasn't enough. After a match the menu shows the frame rate, the script time per frame and the graphics chip.

## Sound

Every effect is in one file, `snd/fx.bin`: the length of an index, the index (name, start, size, volume), then short mp3 clips. A name that ends in a number is one take of a sound with several. The announcer's clips go in `snd/voice.bin` in the same form; its switch in the menu only shows when that file is there. The voice is made with [ElevenLabs](https://elevenlabs.io) (voice Brian, model Eleven v4) on its free plan, which allows non-commercial use only and asks for "elevenlabs.io" in the title: keep the credit in the page title and on the main menu, and move to a paid plan or another voice before the game earns any money. The hits are layered from made noise and real recordings by [Kenney](https://kenney.nl) (impact sounds and RPG audio, CC0). Nothing plays before the first touch, because browsers don't allow it.

## Playing a friend

Presses go straight from phone to phone. Each phone guesses the frames it hasn't heard about yet and shows hits at once; only the score waits for both to agree, and a wrong guess is taken back. Your own press acts after 1 frame, or 2 to 3 on a slow line. An invited phone connects first and builds the 3D after.

Either phone can hold the room: if the page that made it is closed, whoever opens the link next takes it over. Both pages have to be on the screen for a match to start. The lobby says which problem it is: the friend's page is asleep, the two networks won't connect, or the matchmaking service can't be reached.

Phones connect straight to each other. Some networks, mobile data above all, don't allow that, and then the presses need a relay (a TURN server). PeerJS no longer runs a free one, so there is none at the moment: add one to `RELAY` at the top of `js/link.js`.

## Putting it online

It is a plain web page with nothing to build. In the repository's Settings, open Pages, choose "Deploy from a branch", then the branch and the `/ (root)` folder.

Browsers keep files for a while. After changing anything in `js/`, raise the `?v=` number on the script lines in `index.html`, so nobody plays with half old and half new files.

## How a match by link works

The two phones connect directly to each other (WebRTC). The free PeerJS service introduces them, then only button presses are sent. Both phones run the same rules, guess the other player's next presses, and correct themselves when the real ones arrive. Because the connection is direct, the two players' devices learn each other's IP address.

## Files

- `js/bout.js` the rules, with no drawing. `js/rivals.js` the computer fighters.
- `js/duel.js` keeps two phones in step. `js/link.js` connects them.
- `js/moves.js`, `fighter.js`, `cast.js`, `stage.js`, `court.js`, `world.js` poses, characters and drawing.
- `js/faces.js`, `heads.js`, `headdata.js` the painted faces, the hair and the head they go on. `img/` the pictures on the select screen.
- `js/sound.js` effects and the announcer.
- `js/controls.js` keys and the button layout.
- `js/game.js` buttons, menus and the main loop.

## Tests

    node tests/rules.test.js
    node tests/duel.test.js
    npm i --no-save playwright peer
    node tests/touch.test.js land a      # land or turned, a or b
    node tests/sound.test.js             # every line and effect the game asks for
    node tests/rooms.test.js             # links opened twice, in the wrong order, or by a phone that slept
    node tests/online.test.js 60 5       # lag in ms, percent of packets lost
