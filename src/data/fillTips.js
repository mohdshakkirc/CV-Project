// TIPS shown in the Line Fitter when a point is too SHORT to fill its line.
// The tool never adds words for you here; these are reminders of what to add.
// Edit, add or remove lines freely.

const fillTips = {
  // Shown only when the point has no number in it.
  noNumber:
    'Add a figure: by how much, how many, or over what period? Use your real number, never an estimate you cannot defend.',

  // Always shown.
  general: [
    'Add scale: team size, number of users, stores, cities or the INR value involved.',
    'Add a time period: "in 6 weeks", "over 2 quarters", "within 10 days".',
    'Add the result: what changed because of your work, and for whom.',
    'Add the tool or method you used, if it makes the point stronger.',
  ],
};

export default fillTips;
