// SHORT FORMS and symbols that CVs commonly accept. Used by the Line Fitter.
//
// Each entry:
//   from          the long form (matching ignores capitals)
//   to            the short form, written exactly as it should appear
//   numberBefore  true = only use when a number comes just before it ("20 percent")
//   numberAfter   true = only use when a number comes just after it ("approximately 30")
//   glue          true = remove the space next to that number ("20 percent" -> "20%")
//   expandWhenShort  true = when a point is too SHORT, also offer the reverse ("&" -> "and")

const shortForms = [
  // ---- Symbols ----
  { from: 'and', to: '&', expandWhenShort: true },
  { from: 'percent', to: '%', numberBefore: true, glue: true },
  { from: 'per cent', to: '%', numberBefore: true, glue: true },
  { from: 'percentage points', to: 'pp', numberBefore: true },
  { from: 'approximately', to: '~', numberAfter: true, glue: true },
  { from: 'versus', to: 'vs' },
  { from: 'for example', to: 'e.g.' },
  { from: 'et cetera', to: 'etc.' },

  // ---- Money and quantities (Indian usage) ----
  { from: 'rupees', to: 'INR' },
  { from: 'thousand', to: 'K', numberBefore: true, glue: true },
  { from: 'lakhs', to: 'L', numberBefore: true, glue: true },
  { from: 'lakh', to: 'L', numberBefore: true, glue: true },
  { from: 'crores', to: 'Cr', numberBefore: true },
  { from: 'crore', to: 'Cr', numberBefore: true },
  { from: 'million', to: 'Mn', numberBefore: true },
  { from: 'billion', to: 'Bn', numberBefore: true },

  // ---- Number words ----
  { from: 'two', to: '2' },
  { from: 'three', to: '3' },
  { from: 'four', to: '4' },
  { from: 'five', to: '5' },
  { from: 'six', to: '6' },
  { from: 'seven', to: '7' },
  { from: 'eight', to: '8' },
  { from: 'nine', to: '9' },
  { from: 'ten', to: '10' },
  { from: 'eleven', to: '11' },
  { from: 'twelve', to: '12' },

  // ---- Time and growth ----
  { from: 'year-on-year', to: 'YoY' },
  { from: 'year on year', to: 'YoY' },
  { from: 'month-on-month', to: 'MoM' },
  { from: 'month on month', to: 'MoM' },
  { from: 'quarter-on-quarter', to: 'QoQ' },
  { from: 'week-on-week', to: 'WoW' },
  { from: 'year-to-date', to: 'YTD' },
  { from: 'financial year', to: 'FY' },
  { from: 'end-to-end', to: 'E2E' },

  // ---- Business terms ----
  { from: 'key performance indicators', to: 'KPIs' },
  { from: 'key performance indicator', to: 'KPI' },
  { from: 'standard operating procedures', to: 'SOPs' },
  { from: 'standard operating procedure', to: 'SOP' },
  { from: 'return on investment', to: 'ROI' },
  { from: 'profit and loss', to: 'P&L' },
  { from: 'research and development', to: 'R&D' },
  { from: 'mergers and acquisitions', to: 'M&A' },
  { from: 'fast moving consumer goods', to: 'FMCG' },
  { from: 'fast-moving consumer goods', to: 'FMCG' },
  { from: 'business-to-business', to: 'B2B' },
  { from: 'business to business', to: 'B2B' },
  { from: 'business-to-consumer', to: 'B2C' },
  { from: 'business to consumer', to: 'B2C' },
  { from: 'direct-to-consumer', to: 'D2C' },
  { from: 'micro, small and medium enterprises', to: 'MSMEs' },
  { from: 'small and medium enterprises', to: 'SMEs' },
  { from: 'customer relationship management', to: 'CRM' },
  { from: 'enterprise resource planning', to: 'ERP' },
  { from: 'go-to-market', to: 'GTM' },
  { from: 'turnaround time', to: 'TAT' },
  { from: 'turn around time', to: 'TAT' },
  { from: 'stock keeping units', to: 'SKUs' },
  { from: 'stock keeping unit', to: 'SKU' },
  { from: 'net promoter score', to: 'NPS' },
  { from: 'average order value', to: 'AOV' },
  { from: 'customer acquisition cost', to: 'CAC' },
  { from: 'lifetime value', to: 'LTV' },
  { from: 'monthly active users', to: 'MAUs' },
  { from: 'daily active users', to: 'DAUs' },
  { from: 'annual recurring revenue', to: 'ARR' },
  { from: 'gross merchandise value', to: 'GMV' },
  { from: 'click-through rate', to: 'CTR' },
  { from: 'search engine optimisation', to: 'SEO' },
  { from: 'proof of concept', to: 'PoC' },
  { from: 'minimum viable product', to: 'MVP' },
  { from: 'point of sale', to: 'PoS' },
  { from: 'request for proposal', to: 'RFP' },
  { from: 'discounted cash flow', to: 'DCF' },
  { from: 'compound annual growth rate', to: 'CAGR' },
  { from: 'total addressable market', to: 'TAM' },
  { from: 'corporate social responsibility', to: 'CSR' },
  { from: 'non-governmental organisations', to: 'NGOs' },
  { from: 'non-governmental organisation', to: 'NGO' },
  { from: 'human resources', to: 'HR' },
  { from: 'information technology', to: 'IT' },
  { from: 'artificial intelligence', to: 'AI' },
  { from: 'machine learning', to: 'ML' },

  // ---- Roles and organisations ----
  { from: 'chief executive officer', to: 'CEO' },
  { from: 'chief financial officer', to: 'CFO' },
  { from: 'chief operating officer', to: 'COO' },
  { from: 'chief technology officer', to: 'CTO' },
  { from: 'managing director', to: 'MD' },
  { from: 'vice president', to: 'VP' },
  { from: 'department', to: 'Dept.' },
  { from: 'government', to: 'Govt.' },
  { from: 'international', to: 'Intl.' },
];

export default shortForms;
