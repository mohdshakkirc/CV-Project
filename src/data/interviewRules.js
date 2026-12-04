// INTERVIEW QUESTION RULES used by the Interview Prep tab.
//
// Each rule has:
//   id         a unique name. Saved answers are attached to it, so do not rename an id
//              once students have answered (change the questions freely).
//   group      the heading shown above its questions
//   when       which points it applies to. Use ONE of these:
//                { always: true }                     every point
//                { noFigure: true }                   points with no digits at all
//                { figure: ['percent', 'multiplier'] } once for each figure of these kinds
//                                                     (kinds: percent, multiplier, money,
//                                                     time, rank, count)
//                { verbs: ['Led', 'Managed'] }        the point opens with one of these verbs
//                { categories: ['Analysis'] }         the opening verb is in this category
//                                                     of powerVerbs.js
//                { words: ['dashboard', 'report'] }   the point has a word starting with one
//                                                     of these ("negotiat" matches
//                                                     "negotiated" and "negotiation")
//                { tool: true }                       the point names a tool from tools.js
//   questions  the questions. These placeholders are filled in:
//                {figure}  the figure, e.g. "18%"
//                {tool}    the tool, e.g. "Power BI"
//                {word}    the word from the rule's list, e.g. "dashboard"
//                {verb}    the opening verb, e.g. "Led"

const interviewRules = [
  // ---- Figures ----
  {
    id: 'figure-change',
    group: 'Your numbers',
    when: { figure: ['percent', 'multiplier'] },
    questions: [
      'How did you measure the {figure}? What data did it come from?',
      'What was the starting figure, and over what period did it change?',
      'How much of the {figure} was due to your work, and how much to other factors?',
    ],
  },
  {
    id: 'figure-money',
    group: 'Your numbers',
    when: { figure: ['money'] },
    questions: [
      'How did you calculate {figure}?',
      'Was {figure} actually realised, or is it a projection?',
    ],
  },
  {
    id: 'figure-time',
    group: 'Your numbers',
    when: { figure: ['time'] },
    questions: ['How did you track the {figure}, and what affected it most?'],
  },
  {
    id: 'figure-rank',
    group: 'Your numbers',
    when: { figure: ['rank'] },
    questions: ['How many were competing for {figure}, and what set you apart?'],
  },
  {
    id: 'figure-count',
    group: 'Your numbers',
    when: { figure: ['count'] },
    questions: ['Where does the figure “{figure}” come from, and how would you back it up?'],
  },
  {
    id: 'no-figure',
    group: 'Your numbers',
    when: { noFigure: true },
    questions: ['Can you put a number on the result? How would you show it made a difference?'],
  },

  // ---- Opening verb ----
  {
    id: 'lead',
    group: 'Your role',
    when: {
      verbs: [
        'Led', 'Managed', 'Headed', 'Spearheaded', 'Supervised', 'Captained', 'Directed',
        'Coordinated', 'Oversaw', 'Chaired', 'Steered', 'Orchestrated', 'Mobilised',
      ],
    },
    questions: [
      'How big was the team, and what did each person do?',
      'Tell me about a disagreement in the team. How did you handle it?',
      'How did you deal with someone who was not pulling their weight?',
    ],
  },
  {
    id: 'management',
    group: 'Your role',
    when: { categories: ['Management', 'Operations'] },
    questions: ['How did you plan the work, and what did you have to juggle or drop?'],
  },
  {
    id: 'analysis',
    group: 'Your role',
    when: { categories: ['Analysis', 'Research & Technical'] },
    questions: [
      'What data did you use, and how did you check it was reliable?',
      'What was your single most important finding?',
    ],
  },
  {
    id: 'improvement',
    group: 'Your role',
    when: { categories: ['Improvement'] },
    questions: ['What did things look like before, and what exactly changed after your work?'],
  },
  {
    id: 'creation',
    group: 'Your role',
    when: { categories: ['Creation'] },
    questions: ['What was the hardest part of building it?', 'Who uses it now, and is it still running?'],
  },
  {
    id: 'persuasion',
    group: 'Your role',
    when: { categories: ['Communication', 'Sales & Growth'] },
    questions: ['Who was the hardest person to convince, and how did you win them over?'],
  },
  {
    id: 'achievement',
    group: 'Your role',
    when: { categories: ['Achievement'] },
    questions: ['What did you do differently from the others?'],
  },
  {
    id: 'teaching',
    group: 'Your role',
    when: { categories: ['Teaching'] },
    questions: ['How did you know your training or mentoring actually worked?'],
  },

  // ---- Tools ----
  {
    id: 'tool',
    group: 'Tools',
    when: { tool: true },
    questions: [
      'Why did you choose {tool}? What else did you consider?',
      'What exactly did you do in {tool}?',
    ],
  },

  // ---- Topics ----
  {
    id: 'topic-dashboard',
    group: 'The work itself',
    when: { words: ['dashboard', 'report', 'tracker'] },
    questions: ['Who used the {word}, and what decisions changed because of it?'],
  },
  {
    id: 'topic-model',
    group: 'The work itself',
    when: { words: ['model', 'forecast', 'valuation', 'DCF'] },
    questions: ['Walk me through the key assumptions in your {word}.', 'How did you test that it was right?'],
  },
  {
    id: 'topic-research',
    group: 'The work itself',
    when: { words: ['survey', 'interview', 'respondent', 'focus group', 'research'] },
    questions: ['How did you choose who to ask, and how many?', 'What surprised you most in the answers?'],
  },
  {
    id: 'topic-negotiation',
    group: 'The work itself',
    when: { words: ['negotiat', 'vendor', 'supplier'] },
    questions: ['What was the other side’s position, and how did you move them?'],
  },
  {
    id: 'topic-marketing',
    group: 'The work itself',
    when: { words: ['campaign', 'social media', 'followers', 'brand', 'engagement', 'launch'] },
    questions: ['How did you measure whether it worked?', 'What would you change if you ran it again?'],
  },
  {
    id: 'topic-sales',
    group: 'The work itself',
    when: { words: ['sales', 'revenue', 'client', 'customer', 'leads'] },
    questions: ['Who were the customers, and how did you reach them?'],
  },
  {
    id: 'topic-cost',
    group: 'The work itself',
    when: { words: ['cost', 'saving', 'saved', 'budget'] },
    questions: ['Were the savings one-time or recurring? Who signed off on them?'],
  },
  {
    id: 'topic-process',
    group: 'The work itself',
    when: { words: ['process', 'SOP', 'automat', 'streamlin', 'workflow'] },
    questions: ['Walk me through the process before and after your change.'],
  },
  {
    id: 'topic-event',
    group: 'The work itself',
    when: { words: ['event', 'fest', 'summit', 'conclave', 'workshop'] },
    questions: ['What went wrong on the day, and how did you handle it?'],
  },
  {
    id: 'topic-competition',
    group: 'The work itself',
    when: { words: ['competition', 'case challenge', 'hackathon', 'finalist', 'winner'] },
    questions: ['How many teams took part, and what was your winning idea?'],
  },
  {
    id: 'topic-recommendation',
    group: 'The work itself',
    when: { words: ['recommend', 'proposed', 'strategy'] },
    questions: ['Which of your recommendations were actually put in place?'],
  },

  // ---- Every point ----
  {
    id: 'general',
    group: 'General',
    when: { always: true },
    questions: [
      'What exactly was your role, and what did others do?',
      'What was the biggest challenge, and how did you get past it?',
      'What would you do differently if you did it again?',
    ],
  },
];

export default interviewRules;
