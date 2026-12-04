import { useMemo, useState } from 'react';
import { findFigures, qaSheet, questionsFor } from '../lib/interview.js';
import { downloadText } from '../lib/exportText.js';
import { KEYS, useLocalStorage } from '../lib/storage.js';
import { SectionTitle } from './Fields.jsx';
import VoiceField from './VoiceField.jsx';

const PROOF_TIP = 'Keep the email, report, dashboard screenshot or certificate that shows this figure.';

/** The point with each figure marked and a "Keep proof for this" tag after it. */
function ProofText({ text, figures }) {
  const parts = [];
  let pos = 0;
  figures.forEach((f, i) => {
    if (f.start > pos) parts.push(<span key={`t${i}`}>{text.slice(pos, f.start)}</span>);
    parts.push(
      <span key={`f${i}`} className="whitespace-nowrap">
        <span className="rounded bg-emerald-50 px-0.5 font-semibold text-emerald-900">{text.slice(f.start, f.end)}</span>
        <span
          className="mx-1 inline-block rounded-full bg-amber-100 px-1.5 py-px align-middle text-[10px] font-medium whitespace-nowrap text-amber-900"
          title={PROOF_TIP}
        >
          Keep proof for this
        </span>
      </span>,
    );
    pos = f.end;
  });
  if (pos < text.length) parts.push(<span key="end">{text.slice(pos)}</span>);
  return <>{parts}</>;
}

function groupBy(questions) {
  const groups = [];
  for (const q of questions) {
    const last = groups.at(-1);
    if (last && last.name === q.group) last.items.push(q);
    else groups.push({ name: q.group, items: [q] });
  }
  return groups;
}

export default function InterviewPrep({ points }) {
  const [answers, setAnswers] = useLocalStorage(KEYS.answers, {});
  const [onlyUnanswered, setOnlyUnanswered] = useState(false);

  const prepared = useMemo(
    () => points.map((point) => ({ point, figures: findFigures(point.text), questions: questionsFor(point.text) })),
    [points],
  );

  const answerOf = (pointId, key) => answers[pointId]?.[key]?.answer || '';
  const totalQuestions = prepared.reduce((n, p) => n + p.questions.length, 0);
  const totalAnswered = prepared.reduce(
    (n, p) => n + p.questions.filter((q) => answerOf(p.point.id, q.key).trim()).length,
    0,
  );
  const totalFigures = prepared.reduce((n, p) => n + p.figures.length, 0);

  function setAnswer(pointId, q, value) {
    setAnswers((all) => {
      const forPoint = { ...(all[pointId] || {}) };
      if (value) forPoint[q.key] = { question: q.question, answer: value, updatedAt: Date.now() };
      else delete forPoint[q.key];
      return { ...all, [pointId]: forPoint };
    });
  }

  function removeAnswer(pointId, key) {
    if (!window.confirm('Delete this earlier answer?')) return;
    setAnswers((all) => {
      const forPoint = { ...(all[pointId] || {}) };
      delete forPoint[key];
      return { ...all, [pointId]: forPoint };
    });
  }

  if (points.length === 0) {
    return (
      <section className="card">
        <SectionTitle>Interview Prep</SectionTitle>
        <p className="text-sm text-slate-600">
          Save your final points first, in the Point Builder, Line Fitter or Quality Check tab. Questions for each
          point will appear here.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <section className="card space-y-3">
        <SectionTitle sub="Interviewers can ask about any line on your CV. Prepare an answer for each question; answers save automatically in this browser.">
          Interview Prep
        </SectionTitle>
        <div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-700">
              Answered <strong>{totalAnswered}</strong> of {totalQuestions} questions across {points.length} points
            </span>
            <span className="text-slate-500">{totalQuestions ? Math.round((totalAnswered / totalQuestions) * 100) : 0}%</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full bg-indigo-500 transition-all"
              style={{ width: `${totalQuestions ? (totalAnswered / totalQuestions) * 100 : 0}%` }}
            />
          </div>
        </div>
        {totalFigures > 0 && (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            Your CV has <strong>{totalFigures} figures</strong>. For each one, keep the proof: the email, report,
            dashboard screenshot or certificate that shows it. Panels often ask.
          </p>
        )}
        <p className="text-xs text-slate-500">
          Tip: answer in 60–90 seconds. Situation, what you were asked to do, what you did, and the result with its
          number.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={onlyUnanswered} onChange={(e) => setOnlyUnanswered(e.target.checked)} />
            Show only unanswered questions
          </label>
          <button
            type="button"
            className="btn btn-secondary ml-auto"
            onClick={() => downloadText(qaSheet(points, answers), 'cv-interview-prep.txt')}
          >
            Download Q&amp;A (.txt)
          </button>
        </div>
      </section>

      {prepared.map(({ point, figures, questions }, index) => {
        const answered = questions.filter((q) => answerOf(point.id, q.key).trim()).length;
        const shown = onlyUnanswered ? questions.filter((q) => !answerOf(point.id, q.key).trim()) : questions;
        const currentKeys = new Set(questions.map((q) => q.key));
        const earlier = Object.entries(answers[point.id] || {}).filter(([key, a]) => !currentKeys.has(key) && a.answer);
        return (
          <details key={point.id} className="card group p-0 sm:p-0" open={index === 0}>
            <summary className="cursor-pointer list-none p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
              <div className="flex gap-3">
                <span
                  className="mt-0.5 inline-block h-4 w-4 shrink-0 text-xs text-slate-400 transition-transform group-open:rotate-90"
                  aria-hidden="true"
                >
                  ▶
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-relaxed text-slate-900">
                    <span className="mr-1 text-slate-400">{index + 1}.</span>
                    <ProofText text={point.text} figures={figures} />
                  </p>
                  <p className={`mt-1 text-xs ${answered === questions.length ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {answered} of {questions.length} answered
                  </p>
                </div>
              </div>
            </summary>

            <div className="space-y-5 border-t border-slate-100 px-4 pt-4 pb-5 sm:px-5">
              {shown.length === 0 && <p className="text-sm text-emerald-700">✓ All questions for this point are answered.</p>}
              {groupBy(shown).map((group) => (
                <div key={group.name} className="space-y-3">
                  <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{group.name}</h3>
                  {group.items.map((q) => {
                    const value = answerOf(point.id, q.key);
                    return (
                      <VoiceField
                        key={q.key}
                        id={`answer-${point.id}-${q.key.replace(/[^A-Za-z0-9_-]/g, '-')}`}
                        label={q.question}
                        value={value}
                        onChange={(v) => setAnswer(point.id, q, v)}
                        multiline
                        rows={3}
                        placeholder="Your answer"
                        extra={value.trim() ? <span className="text-xs font-normal text-emerald-700">✓ saved</span> : null}
                      />
                    );
                  })}
                </div>
              ))}

              {earlier.length > 0 && (
                <div className="rounded-lg border border-dashed border-slate-300 p-3">
                  <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    Earlier answers (the point changed, so these questions no longer apply)
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {earlier.map(([key, a]) => (
                      <li key={key} className="text-sm">
                        <p className="font-medium text-slate-700">{a.question}</p>
                        <p className="whitespace-pre-wrap text-slate-600">{a.answer}</p>
                        <button
                          type="button"
                          className="mt-1 text-xs text-rose-700 underline"
                          onClick={() => removeAnswer(point.id, key)}
                        >
                          Delete
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </details>
        );
      })}
    </div>
  );
}
