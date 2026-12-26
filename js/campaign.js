// The player is Khelsy throughout the school season. Each chapter has four bouts.
const Campaign = (() => {
  const chapters = [
    'School tryouts', 'Inter-school friendlies', 'District qualifiers',
    'Regional pools', 'Regional knockouts'
  ];
  const bouts = [
    {
      opponent: 'ceejay', level: 'easy', title: 'Two spots',
      story: 'Coach has two spots on the team. Jell lends you a roll of blue tape for your stick. “Keep it, Khelsy. Ceejay likes to jump in. Let him come to you.”'
    },
    {
      opponent: 'cate', level: 'easy', title: 'One tap',
      story: 'Cate twitches forward and you throw up your guard. She grins. From the sideline Jell calls out, “Wait for the second tap!”'
    },
    {
      opponent: 'jasmin', level: 'easy', title: 'Under the stick',
      story: 'Jasmin sets her stick high over her shoulder. You watched her stop three longjumps like that this morning. An abot could slip underneath.'
    },
    {
      opponent: 'jell', level: 'normal', title: 'Last two standing',
      story: 'Coach writes both your names on the team sheet. Jell steps across the line. “One more, for the captain’s spot. You know my backstep. Can you catch it?”'
    },
    {
      opponent: 'jello', level: 'normal', title: 'Away colors',
      story: 'First bus ride as captain. Jello spots the frayed tape on your grip. “That hand comes out a long way when you feint.” He’s already looking for a kamay.'
    },
    {
      opponent: 'carl', level: 'normal', title: 'The quiet court',
      story: 'Kuya Carl stands just outside your reach. Jell taps your shoulder before you bow in. “He’s waiting for you to miss. Make him take the first step.”'
    },
    {
      opponent: 'vj', level: 'normal', title: 'The borrowed stick',
      story: 'Kuya VJ borrows a stick and shrugs. “Ay, hindi ako marunong.” Then he skips across half the gap in a blink. Give yourself room to backstep.'
    },
    {
      opponent: 'jell', level: 'normal', title: 'The bus bet',
      story: 'One bout left before the bus goes home. Jell offers you the window seat if you win. Last time she backed away. Today she’s practicing the second palo of her extended longjump.'
    },
    {
      opponent: 'ceejay', level: 'normal', title: 'The district draw',
      story: 'The bracket goes up. Ceejay has been copying your opener since tryouts. He gives you a little wave, then takes your exact stance.'
    },
    {
      opponent: 'jasmin', level: 'normal', title: 'Quarterfinal',
      story: 'Jasmin’s first swing misses during warmup. The second catches her partner stepping back. Jell leans over the rail. “Block both. Then go.”'
    },
    {
      opponent: 'jello', level: 'hard', title: 'One ticket left',
      story: 'Win your semifinal and you qualify for regionals. Jell is still fighting on the other mat. Jello steps up, eyes fixed on your leading hand.'
    },
    {
      opponent: 'carl', level: 'hard', title: 'District final',
      story: 'Jell wraps your grip before the medal bout. “I got through on the other mat. You take the title.” Kuya Carl waits at the line. Pace yourself.'
    },
    {
      opponent: 'cate', level: 'hard', title: 'Separate pools',
      story: 'You and Jell draw different pools at regionals. You can only meet in the final. Across the mat, Cate gives you the same little twitch from tryouts.'
    },
    {
      opponent: 'vj', level: 'hard', title: 'A step ahead',
      story: 'Kuya VJ skips in behind his guard during warmup. You hear Coach over the crowd. “Look down. He’s leaving his foot open for dukot.”'
    },
    {
      opponent: 'ceejay', level: 'hard', title: 'Mirror match',
      story: 'Ceejay has a notebook full of your matches. The page with your name on it is covered in arrows. Time to change how you start an exchange.'
    },
    {
      opponent: 'carl', level: 'hard', title: 'Top of the pool',
      story: 'Beat Kuya Carl and you win your pool. He remembers the district final. This time he’s waiting for the counter after your block.'
    },
    {
      opponent: 'jasmin', level: 'hard', title: 'Round of 16',
      story: 'The other mats go quiet. Jasmin rolls her wrist and lifts her stick. Jell calls from the tunnel, “You’ve seen that wind-up before, Captain.”'
    },
    {
      opponent: 'jello', level: 'expert', title: 'Quarterfinal',
      story: 'Jello points at your blue tape. “Still the same grip?” You tuck the loose end in. He scores on open hands. Keep him at the end of your reach.'
    },
    {
      opponent: 'vj', level: 'expert', title: 'Semifinal',
      story: 'A roar from the next court. Jell made it. Kuya VJ steps into your line of sight. “You still have to get past me.” Watch for his skip, then answer the miss.'
    },
    {
      opponent: 'jell', level: 'expert', title: 'Regional final',
      story: 'Jell tears the last strip from the blue roll and winds it around your grip. “Same bet as before, Khelsy. Winner gets the window.” She takes a familiar step back.'
    }
  ];

  const ending = 'Jell hangs the gold medal around your neck. On the ride home you slide over to the window. She’s asleep on your shoulder before the bus leaves the gym.';
  const key = 'arnis-campaign-v1';
  let cleared = 0;
  let saved = true;

  function progress() {
    try {
      const count = Number(localStorage.getItem(key));
      if (Number.isInteger(count) && count > cleared && count <= bouts.length) cleared = count;
    } catch {
      saved = false;
    }
    return cleared;
  }

  function create(index) {
    const bout = bouts[index];
    return {
      ...bout, index, chapter: chapters[Math.floor(index / 4)],
      wins: [0, 0], rounds: [], memory: {habit: [], fakes: []}
    };
  }

  function finishRound(match, game) {
    const {w} = game.over;
    match.rounds.push({score: [...game.score], w, log: game.log});
    match.wins[w]++;
    if (match.wins[w] === 2) {
      match.winner = w;
      if (w === 0 && match.index === progress()) {
        cleared++;
        try {
          localStorage.setItem(key, String(cleared));
          saved = true;
        } catch {
          saved = false;
        }
      }
    }
  }

  return {create, finishRound, progress, count: bouts.length, ending, get saved() {return saved}};
})();
if (typeof module !== 'undefined') module.exports = Campaign;
