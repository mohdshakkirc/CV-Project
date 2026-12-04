// Small form building blocks shared by the tabs.

export function NumberField({ label, value, onChange, step = 1, min, max, suffix, hint, id }) {
  const inputId = id || `f-${label.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <div>
      <label htmlFor={inputId} className="label">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={inputId}
          type="number"
          inputMode="decimal"
          className="input"
          value={value}
          step={step}
          min={min}
          max={max}
          onChange={(e) => onChange(e.target.value)}
        />
        {suffix && <span className="shrink-0 text-sm text-slate-500">{suffix}</span>}
      </div>
      {hint && <p className="hint mt-1">{hint}</p>}
    </div>
  );
}

export function SectionTitle({ children, sub }) {
  return (
    <div className="mb-3">
      <h2 className="text-base font-semibold text-slate-900">{children}</h2>
      {sub && <p className="mt-0.5 text-sm text-slate-600">{sub}</p>}
    </div>
  );
}
