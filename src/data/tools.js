// TOOLS AND PLATFORMS the Interview Prep tab looks for, to ask "Why did you choose it?".
//
// How to edit: add the name exactly as it is written on a CV. Matching is case-sensitive,
// so "Excel" is found but "excel at" is not, and "Notion" is found but "a notion" is not.
// Single letters such as "R" are left out because they match too much.

const tools = [
  // Spreadsheets and office
  'Excel', 'Google Sheets', 'PowerPoint', 'VBA', 'Macros',
  // Analytics and BI
  'Power BI', 'Tableau', 'Looker', 'Qlik', 'Alteryx', 'Google Analytics', 'Mixpanel',
  'Amplitude', 'Hotjar', 'SPSS', 'Stata', 'Minitab', 'MATLAB', 'EViews', 'SAS',
  // Programming and data
  'Python', 'SQL', 'MySQL', 'PostgreSQL', 'Snowflake', 'BigQuery', 'Pandas', 'Jupyter',
  'JavaScript', 'Java', 'C++', 'React', 'Node.js', 'AWS', 'Azure', 'Google Cloud',
  'ChatGPT',
  // Business systems
  'SAP', 'Oracle', 'Salesforce', 'HubSpot', 'Zoho', 'Tally', 'Workday', 'Darwinbox',
  'Jira', 'Asana', 'Trello', 'Notion', 'Zapier', 'Power Automate', 'Power Apps',
  // Finance data
  'Bloomberg', 'Capitaline', 'Prowess', 'CMIE', 'Refinitiv', 'Capital IQ',
  // Design and marketing
  'Figma', 'Canva', 'Miro', 'Adobe', 'Photoshop', 'Illustrator', 'WordPress', 'Shopify',
  'Mailchimp', 'SEMrush', 'Ahrefs', 'Google Ads', 'Meta Ads', 'Instagram', 'LinkedIn',
  'YouTube', 'WhatsApp',
  // Engineering
  'AutoCAD', 'SolidWorks', 'ANSYS', 'Primavera',
];

export default tools;
