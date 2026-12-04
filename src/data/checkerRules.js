// Extra word lists used by the Quality Checker. Write everything in lower case.

const checkerRules = {
  // Words that count as "a number" even without digits ("doubled sales", "ranked first").
  numberWords: [
    'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'twenty', 'thirty', 'forty', 'fifty', 'hundred', 'hundreds',
    'thousand', 'thousands', 'lakh', 'lakhs', 'crore', 'crores', 'million', 'billion',
    'dozen', 'dozens', 'half', 'double', 'doubled', 'triple', 'tripled', 'halved',
    'first', 'second', 'third',
  ],

  // Opening words that look like verbs but are weak. A point starting with one of these
  // is NOT counted as starting with an action verb.
  weakStarters: [
    'responsible', 'helped', 'helping', 'worked', 'working', 'involved', 'assisted',
    'assisting', 'participated', 'participating', 'tasked', 'learnt', 'learned', 'got',
    'did', 'attended', 'exposed', 'was', 'were',
  ],

  // Irregular past-tense verbs and their present form, used for the tense checks.
  // Every verb in powerVerbs.js that does not end in "ed" must be listed here.
  irregularPast: {
    led: 'lead', drove: 'drive', oversaw: 'oversee', ran: 'run', built: 'build',
    taught: 'teach', wrote: 'write', won: 'win', sold: 'sell', upsold: 'upsell',
    'cross-sold': 'cross-sell', grew: 'grow', underwrote: 'underwrite', cut: 'cut',
    set: 'set', made: 'make', took: 'take', undertook: 'undertake', gave: 'give',
    began: 'begin', brought: 'bring', bought: 'buy', sought: 'seek', spoke: 'speak',
    thought: 'think', kept: 'keep', held: 'hold', upheld: 'uphold', found: 'find',
    chose: 'choose', saw: 'see', went: 'go', did: 'do', got: 'get', put: 'put',
    spent: 'spend', sent: 'send', struck: 'strike', stood: 'stand', understood: 'understand',
    overcame: 'overcome', broke: 'break', drew: 'draw', fought: 'fight', lent: 'lend',
    paid: 'pay', laid: 'lay', beat: 'beat', became: 'become', felt: 'feel', heard: 'hear',
    knew: 'know', left: 'leave', lost: 'lose', told: 'tell', met: 'meet', rose: 'rise',
    learnt: 'learn', dealt: 'deal', forecast: 'forecast', shot: 'shoot',
  },

  // MIXED TENSE INSIDE ONE POINT
  // After "and", "&" or a comma, the tool looks for a second verb and compares its tense
  // with the opening verb ("Led a team and manage the budget").
  //
  // A verb followed by one of these words (or a number) is surely a second action.
  objectStarters: [
    'a', 'an', 'the', 'our', 'their', 'its', 'his', 'her', 'all', 'new', 'over', 'more',
    'key', 'each', 'every', 'multiple', 'several', 'end-to-end', 'inr', 'rs', 'rs.',
  ],
  // Words that are also common nouns ("budget of INR 2 Cr", "market share"). These only
  // count as a second verb when an object word above follows them.
  alsoNouns: [
    'lead', 'head', 'plan', 'model', 'market', 'report', 'budget', 'forecast', 'cut',
    'research', 'survey', 'test', 'audit', 'map', 'track', 'price', 'cost', 'value', 'fund',
    'source', 'process', 'design', 'launch', 'increase', 'decrease', 'drive', 'export',
    'import', 'profile', 'target', 'brand', 'project', 'record', 'document', 'contract',
    'campaign', 'edit', 'review', 'study', 'pitch', 'partner', 'network', 'host', 'mentor',
    'coach', 'guide', 'interview', 'present', 'release', 'check', 'control', 'support',
    'scale', 'schedule', 'staff', 'chair', 'captain', 'champion', 'pilot', 'structure',
    'finance', 'quote', 'rank', 'score', 'place', 'award', 'transfer', 'deal', 'list',
    'train', 'service', 'code', 'script', 'segment', 'benchmark', 'frame', 'shape', 'form',
    'draft', 'post', 'update', 'upgrade', 'rally', 'return', 'result', 'mine', 'outreach',
    'sale', 'sales', 'ship', 'set', 'run', 'win', 'tap', 'saving', 'savings', 'build',
  ],
  // Small linking words. A verb followed by one of these is not treated as a second action.
  functionWords: [
    'of', 'for', 'to', 'in', 'on', 'at', 'by', 'with', 'from', 'and', 'or', 'as', 'into',
    'across', 'via', 'per', 'through', 'under', 'between', 'within', 'during', 'team',
    'teams', 'process', 'processes',
  ],
};

export default checkerRules;
