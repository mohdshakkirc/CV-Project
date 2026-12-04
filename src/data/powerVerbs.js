// POWER VERBS, grouped by category.
//
// How to edit:
//  - Every verb is in the past tense, with Indian English spelling (Organised, Analysed).
//  - To add a verb, type it in quotes inside the right list, followed by a comma.
//  - To add a category, copy one whole block (name: [ ... ],) and rename it.
//  - A verb may appear in two categories if it truly belongs to both.
//
// Used by: the verb dropdown in the Point Builder, the "swap the starting verb" fixes
// in the Line Fitter, and the "starts with an action verb" check in the Quality Checker.

const powerVerbs = {
  Leadership: [
    'Led', 'Spearheaded', 'Headed', 'Directed', 'Orchestrated', 'Steered', 'Championed',
    'Chaired', 'Captained', 'Mobilised', 'Galvanised', 'Pioneered', 'Drove', 'Oversaw',
    'Supervised', 'Navigated', 'Represented', 'Rallied', 'Empowered', 'Unified',
    'Shepherded', 'Presided', 'Commanded', 'Inspired', 'Instituted',
  ],
  Management: [
    'Managed', 'Coordinated', 'Administered', 'Organised', 'Planned', 'Scheduled',
    'Handled', 'Allocated', 'Delegated', 'Monitored', 'Ran', 'Prioritised', 'Facilitated',
    'Controlled', 'Owned', 'Conducted', 'Hosted', 'Arranged', 'Assigned', 'Recruited',
    'Hired', 'Curated', 'Regulated', 'Staffed',
  ],
  Analysis: [
    'Analysed', 'Assessed', 'Evaluated', 'Examined', 'Audited', 'Benchmarked', 'Diagnosed',
    'Forecasted', 'Modelled', 'Quantified', 'Mapped', 'Measured', 'Calculated', 'Estimated',
    'Interpreted', 'Identified', 'Validated', 'Scrutinised', 'Segmented', 'Profiled',
    'Tracked', 'Synthesised', 'Inspected', 'Computed', 'Detected', 'Uncovered',
    'Pinpointed', 'Mined', 'Dissected', 'Reviewed',
  ],
  Improvement: [
    'Improved', 'Enhanced', 'Optimised', 'Streamlined', 'Accelerated', 'Boosted',
    'Increased', 'Reduced', 'Cut', 'Lowered', 'Minimised', 'Maximised', 'Strengthened',
    'Upgraded', 'Revamped', 'Overhauled', 'Refined', 'Restructured', 'Transformed',
    'Revitalised', 'Modernised', 'Simplified', 'Standardised', 'Centralised',
    'Consolidated', 'Expedited', 'Rectified', 'Resolved', 'Re-engineered', 'Elevated',
    'Doubled', 'Tripled', 'Halved', 'Saved', 'Recovered', 'Reorganised', 'Rationalised',
  ],
  Creation: [
    'Created', 'Designed', 'Developed', 'Built', 'Launched', 'Established', 'Founded',
    'Co-founded', 'Initiated', 'Introduced', 'Conceptualised', 'Devised', 'Formulated',
    'Engineered', 'Crafted', 'Drafted', 'Produced', 'Authored', 'Invented', 'Generated',
    'Originated', 'Incubated', 'Prototyped', 'Framed', 'Shaped', 'Architected',
    'Assembled', 'Formed', 'Composed', 'Customised',
  ],
  Teaching: [
    'Taught', 'Trained', 'Mentored', 'Coached', 'Tutored', 'Educated', 'Instructed',
    'Guided', 'Advised', 'Counselled', 'Enabled', 'Upskilled', 'Onboarded', 'Briefed',
    'Demonstrated', 'Lectured', 'Nurtured', 'Familiarised', 'Groomed', 'Sensitised',
  ],
  Communication: [
    'Presented', 'Pitched', 'Negotiated', 'Persuaded', 'Convinced', 'Influenced',
    'Articulated', 'Communicated', 'Collaborated', 'Liaised', 'Partnered', 'Engaged',
    'Consulted', 'Publicised', 'Advocated', 'Interviewed', 'Moderated', 'Mediated',
    'Wrote', 'Edited', 'Reported', 'Documented', 'Summarised', 'Addressed', 'Networked',
    'Showcased', 'Corresponded', 'Campaigned', 'Recommended', 'Proposed',
  ],
  Achievement: [
    'Achieved', 'Attained', 'Accomplished', 'Secured', 'Won', 'Earned', 'Exceeded',
    'Surpassed', 'Outperformed', 'Delivered', 'Completed', 'Ranked', 'Topped', 'Awarded',
    'Received', 'Clinched', 'Bagged', 'Scored', 'Qualified', 'Selected', 'Shortlisted',
    'Recognised', 'Felicitated', 'Honoured', 'Placed', 'Captured',
  ],
  'Sales & Growth': [
    'Sold', 'Acquired', 'Expanded', 'Grew', 'Converted', 'Closed', 'Upsold', 'Cross-sold',
    'Prospected', 'Penetrated', 'Scaled', 'Monetised', 'Marketed', 'Promoted',
    'Diversified', 'Retained', 'Cultivated', 'Targeted', 'Tapped', 'Positioned', 'Branded',
  ],
  Finance: [
    'Budgeted', 'Valued', 'Reconciled', 'Invested', 'Raised', 'Priced', 'Financed',
    'Funded', 'Underwrote', 'Appraised', 'Projected', 'Costed', 'Hedged', 'Disbursed',
    'Recouped', 'Structured',
  ],
  Operations: [
    'Executed', 'Implemented', 'Deployed', 'Operated', 'Processed', 'Dispatched',
    'Procured', 'Sourced', 'Maintained', 'Installed', 'Ensured', 'Supplied', 'Distributed',
    'Shipped', 'Fulfilled', 'Commissioned', 'Localised',
  ],
  'Research & Technical': [
    'Researched', 'Explored', 'Surveyed', 'Studied', 'Experimented', 'Investigated',
    'Compiled', 'Gathered', 'Discovered', 'Programmed', 'Coded', 'Automated', 'Configured',
    'Debugged', 'Integrated', 'Migrated', 'Scripted', 'Visualised', 'Digitised', 'Tested',
    'Published',
  ],
};

export default powerVerbs;
