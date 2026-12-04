// RULES FOR REMOVING ARTICLES (the, a, an) in the Line Fitter.
//
// The tool never removes:
//  - the first word of a point
//  - a capitalised "The" or "A" in the middle of a point (usually part of a name,
//    such as "The Economic Times", or a grade, such as "Grade A")
//  - an article that touches a full stop or hyphen ("a.m.", "A-grade")
// The lists below add more "keep" cases. Write everything in lower case.

const articleRules = {
  articles: ['the', 'a', 'an'],

  // Keep the article when it comes right AFTER one of these words ("twice a week").
  keepAfter: ['once', 'twice', 'thrice', 'times', 'per', 'half', 'such', 'what', 'quite', 'many'],

  // Keep the article when it comes right BEFORE one of these words ("a few", "a lot",
  // "6 hours a week", "within a month").
  keepBefore: [
    'few', 'little', 'lot', 'bit', 'while', 'couple',
    'day', 'week', 'fortnight', 'month', 'quarter', 'semester', 'term', 'year', 'hour', 'minute',
  ],

  // Keep any article that is part of these fixed phrases.
  keepPhrases: [
    'state of the art',
    'of the year',
    'of the month',
    'of the quarter',
    'of the match',
    'of the tournament',
    'on the job',
    'on the ground',
    'in the loop',
    'all the way',
    'at the same time',
    'on the other hand',
    'as a result',
    'for the first time',
    'in a row',
    'at a time',
    'on a daily basis',
    'on a weekly basis',
    'on a monthly basis',
    'on a quarterly basis',
    'on a regular basis',
  ],
};

export default articleRules;
