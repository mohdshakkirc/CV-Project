// Default template settings. A student changes these on the Template tab;
// their own values are saved in the browser and override these.

export const DEFAULT_SETTINGS = {
  fontName: 'Times New Roman',
  fontSizePt: 10,
  unit: 'cm', // 'cm' or 'in'
  lineWidth: 15, // usable width of one bullet line, margin to margin
  bulletIndent: 0.5, // space taken by the bullet symbol and its gap
  charMin: 90,
  charMax: 100,
  wordMin: '', // optional
  wordMax: '', // optional
  minFillPercent: 90, // a point using less of the line than this is "too short"
  calibrationText: '',
  useCalibration: false,
};

/** Fills in any missing settings (for example after an update adds a new setting). */
export function withDefaults(stored) {
  return { ...DEFAULT_SETTINGS, ...(stored || {}) };
}
