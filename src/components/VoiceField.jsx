// A labelled text box with a microphone button. Spoken words are added to the end of the box.

import { appendSpoken } from '../lib/speech.js';
import MicButton from './MicButton.jsx';

export default function VoiceField({ id, label, hint, value, onChange, placeholder, multiline = false, rows = 2, optional, extra }) {
  const Input = multiline ? 'textarea' : 'input';
  return (
    <div>
      <label htmlFor={id} className="label">
        {label} {optional && <span className="font-normal text-slate-400">(optional)</span>} {extra}
      </label>
      <div className="flex items-start gap-2">
        <Input
          id={id}
          className="input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={multiline ? rows : undefined}
          autoComplete="off"
        />
        <MicButton label={`Speak: ${label}`} onText={(spoken) => onChange(appendSpoken(value, spoken))} />
      </div>
      {hint && <p className="hint mt-1">{hint}</p>}
    </div>
  );
}
