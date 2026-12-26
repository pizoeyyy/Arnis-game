// Run with node tests/campaign.test.js
const assert = require('node:assert/strict');
const Bout = require('../js/bout');
const Rivals = require('../js/rivals');
const Campaign = require('../js/campaign');

const storage = new Map();
global.localStorage = {
  getItem: key => storage.get(key),
  setItem: (key, value) => storage.set(key, value)
};

function advanceTo(game, phase) {
  for (let i = 0; i < 150 && game.phase !== phase; i++) Bout.step(game);
  assert.equal(game.phase, phase);
}

// Start at the contact frame and let the game settle simultaneous hits and reset the line.
function touch(game, by, simultaneous = false) {
  advanceTo(game, 'fight');
  game.first = {by, m: 'abot', n: 0, d: simultaneous};
  advanceTo(game, 'halt');
}

function round(match, winner) {
  const game = Bout.create({untimed: true});
  for (let n = 0; n < 4; n++) {
    touch(game, 0);
    touch(game, 1);
  }
  touch(game, 1, true);
  assert.deepEqual(game.score, [4, 4]);
  assert.equal(game.over, null);
  touch(game, winner);
  advanceTo(game, 'over');
  assert.equal(game.over.w, winner);
  assert.equal(game.score[winner], 5);
  Campaign.finishRound(match, game);
}

const untimed = Bout.create({untimed: true});
touch(untimed, 0);
for (let frame = 0; frame < Bout.RULE.time * 60 + 200; frame++) Bout.step(untimed);
assert.equal(untimed.phase, 'fight');
assert.deepEqual(untimed.score, [1, 0]);

const timed = Bout.create();
touch(timed, 0);
advanceTo(timed, 'fight');
timed.clock = 1;
Bout.step(timed);
assert.equal(timed.over.w, 0);

const loss = Campaign.create(0);
round(loss, 1);
round(loss, 1);
assert.equal(loss.winner, 1);
assert.equal(Campaign.progress(), 0);
assert.equal(Campaign.count, 20);

for (let index = 0; index < Campaign.count; index++) {
  const match = Campaign.create(index);
  assert.ok(Rivals.LIST.some(r => r.id === match.opponent));
  assert.ok(Rivals.LEVELS.some(l => l.id === match.level));
  assert.ok(match.chapter && match.title && match.story);
  round(match, 0);
  assert.equal(match.winner, undefined);
  if (index % 2) {
    round(match, 1);
    assert.deepEqual(match.wins, [1, 1]);
    assert.equal(match.winner, undefined);
  }
  assert.equal(Campaign.progress(), index);
  round(match, 0);
  assert.equal(match.winner, 0);
  assert.deepEqual(match.wins, [2, index % 2]);
  assert.equal(Campaign.progress(), index + 1);
}

const replay = Campaign.create(0);
round(replay, 0);
round(replay, 0);
assert.equal(Campaign.progress(), 20);
assert.deepEqual([...storage.values()], ['20']);
console.log('Campaign passes. All 20 bouts, five touches, simultaneous hits, timeout, best of three and replay.');
