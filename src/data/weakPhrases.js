// WEAK PHRASES flagged by the Quality Checker, each with a short tip.
//
// How to edit:
//  - Each line is   'phrase in lower case': 'tip shown to the student',
//  - Matching ignores capitals and only matches whole words
//    ("many" will not match inside "Germany").
//  - Longer phrases win over shorter ones that sit inside them.

const weakPhrases = {
  // ---- Duty words instead of achievements ----
  'responsible for': 'Say what you did instead, e.g. “Managed”, “Owned”, “Led”.',
  'in charge of': 'Use “Led”, “Managed” or “Headed”.',
  'duties included': 'List an achievement, not a duty.',
  'tasked with': 'Say what you achieved, not what you were asked to do.',
  'was given': 'Say what you did with it.',

  // ---- Hiding your own role ----
  helped: 'Show your own part: “Built”, “Drafted”, “Analysed”.',
  helping: 'Show your own part: “Built”, “Drafted”, “Analysed”.',
  assisted: 'Name your own contribution instead of “assisted”.',
  assisting: 'Name your own contribution instead of “assisting”.',
  'worked on': 'Say what you did: “Built”, “Designed”, “Analysed”.',
  'worked with': 'Say what you achieved together, e.g. “Partnered with”.',
  'worked as': 'Lead with an achievement in the role, not the job title.',
  'working on': 'Say what you did: “Built”, “Designed”, “Analysed”.',
  'involved in': 'Name your exact role and action.',
  'was involved': 'Name your exact role and action.',
  'participated in': 'Say what you contributed, or the result.',
  'took part in': 'Say what you contributed, or the result.',
  'part of': 'Say what you did as part of it.',
  'member of': 'Say what you did as a member.',
  'played a role in': 'Name the role and the result.',
  'played a key role': 'Name the role and the result.',
  'contributed to': 'Say exactly what you contributed and what it led to.',
  'dealt with': 'Use “Resolved”, “Handled” or “Managed”.',

  // ---- Learning instead of doing ----
  'exposure to': 'Say what you did with it.',
  'gained exposure': 'Say what you did, not what you saw.',
  'got exposure': 'Say what you did, not what you saw.',
  learnt: 'Show what you did with what you learnt.',
  learned: 'Show what you did with what you learned.',
  'familiar with': 'Show use, not familiarity.',
  'knowledge of': 'Show use, not knowledge.',
  'tried to': 'Say what you achieved.',
  'attempted to': 'Say what you achieved.',

  // ---- Vague amounts (give the real number) ----
  various: 'Be specific: how many, and which ones?',
  several: 'Give the exact number.',
  many: 'Give the exact number.',
  numerous: 'Give the exact number.',
  some: 'Give the exact number.',
  'a lot of': 'Give the exact number.',
  'lots of': 'Give the exact number.',
  etc: 'End the list cleanly; “etc.” looks unfinished.',
  'and so on': 'End the list cleanly.',

  // ---- Filler and self-praise ----
  successfully: 'Drop it; the result shows the success.',
  effectively: 'Drop it, or show it with a number.',
  efficiently: 'Show efficiency with a number instead.',
  'hard-working': 'Show it with a result instead.',
  'team player': 'Show it with a result instead.',
  'detail-oriented': 'Show it with a result instead.',
  'passionate about': 'Show it with a result instead.',
  got: 'Use a stronger verb: “Secured”, “Won”, “Earned”.',
  did: 'Use a specific verb.',

  // ---- Pronouns ----
  my: 'Drop “my”; CV points skip pronouns.',
  we: 'Say what YOU did.',
  our: 'Say what YOU did.',
};

export default weakPhrases;
