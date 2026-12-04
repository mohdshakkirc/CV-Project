import { useMemo } from 'react';
import { KEYS, useLocalStorage } from './lib/storage.js';
import { DEFAULT_SETTINGS, withDefaults } from './lib/settings.js';
import { createCanvasMeasurer, isFontAvailable } from './lib/measure.js';
import { getLineLimits } from './lib/fit.js';
import TemplateSettings from './components/TemplateSettings.jsx';
import LineFitter, { EMPTY_DRAFT } from './components/LineFitter.jsx';
import QualityChecker from './components/QualityChecker.jsx';
import PointBuilder from './components/PointBuilder.jsx';
import InterviewPrep from './components/InterviewPrep.jsx';
import { cleanPoint } from './lib/text.js';

// Tabs in the order a student uses them.
const TABS = [
  { id: 'settings', label: 'Template' },
  { id: 'builder', label: 'Point Builder' },
  { id: 'fitter', label: 'Line Fitter' },
  { id: 'checker', label: 'Quality Check' },
  { id: 'interview', label: 'Interview Prep' },
];

export default function App() {
  const [storedSettings, setSettings] = useLocalStorage(KEYS.settings, DEFAULT_SETTINGS);
  const [points, setPoints] = useLocalStorage(KEYS.points, []);
  const [draft, setDraft] = useLocalStorage(KEYS.fitterDraft, EMPTY_DRAFT);
  const [activeTab, setActiveTab] = useLocalStorage(KEYS.activeTab, 'settings');

  // Everything that depends on the template, worked out once and shared with every tab.
  const settings = useMemo(() => withDefaults(storedSettings), [storedSettings]);
  const measure = useMemo(
    () => createCanvasMeasurer(settings.fontName, settings.fontSizePt),
    [settings.fontName, settings.fontSizePt],
  );
  const fontAvailable = useMemo(() => isFontAvailable(settings.fontName), [settings.fontName]);
  const limits = useMemo(() => getLineLimits(settings, measure), [settings, measure]);
  const template = { settings, measure, limits, fontAvailable };

  const tab = TABS.some((t) => t.id === activeTab) ? activeTab : 'settings';

  // Opens a point in the Line Fitter from another tab. pointId links it to a saved point.
  function openInFitter(text, pointId = null) {
    const open = cleanPoint(draft.text);
    if (open && open !== text && !window.confirm('The Line Fitter already has a point open. Replace it?')) return;
    setDraft({ text, editingId: pointId, history: [] });
    setActiveTab('fitter');
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 pt-5 pb-3">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">SIP CV Point Studio</h1>
          <p className="mt-1 text-sm text-slate-600">
            Write, fit and defend single-line points for your one SIP CV.
          </p>
        </div>
        <nav className="mx-auto max-w-3xl overflow-x-auto px-4" aria-label="Sections">
          <ul className="flex gap-1">
            {TABS.map((t, i) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap ${
                    tab === t.id
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                  aria-current={tab === t.id ? 'page' : undefined}
                >
                  {i + 1}. {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5">
        {tab === 'settings' && <TemplateSettings template={template} setSettings={setSettings} />}
        {tab === 'builder' && (
          <PointBuilder
            template={template}
            points={points}
            setPoints={setPoints}
            onOpenInFitter={openInFitter}
            onGoTo={(id) => {
              setActiveTab(id);
              window.scrollTo({ top: 0 });
            }}
          />
        )}
        {tab === 'fitter' && (
          <LineFitter
            template={template}
            draft={draft}
            setDraft={setDraft}
            points={points}
            setPoints={setPoints}
            onOpenSettings={() => setActiveTab('settings')}
          />
        )}
        {tab === 'checker' && (
          <QualityChecker template={template} points={points} setPoints={setPoints} onOpenInFitter={openInFitter} />
        )}
        {tab === 'interview' && <InterviewPrep points={points} />}
      </main>

      <footer className="mx-auto max-w-3xl px-4 pb-8 text-xs text-slate-500">
        Your CV stays in this browser. Nothing is uploaded or sent anywhere; all checks run as fixed rules on your
        device.
      </footer>
    </div>
  );
}
