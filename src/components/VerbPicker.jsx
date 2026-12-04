// Searchable verb box. Type to filter; the list is grouped by category.
// Keyboard: ↓ ↑ to move, Enter to pick, Esc to close. Any other verb can be typed freely.

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { filterVerbs } from '../lib/builder.js';

export default function VerbPicker({ id, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef(null);
  const listId = useId();

  const groups = useMemo(() => filterVerbs(search), [search]);
  const options = useMemo(() => groups.flatMap((g) => g.verbs.map((verb) => ({ verb, category: g.category }))), [groups]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  function choose(verb) {
    onChange(verb);
    setSearch('');
    setOpen(false);
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && open && options[active]) {
      e.preventDefault();
      choose(options[active].verb);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  let index = -1;
  return (
    <div className="relative">
      <input
        id={id}
        className="input"
        value={value}
        placeholder="Type or pick, e.g. Led, Analysed, Built"
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && options[active] ? `${listId}-${active}` : undefined}
        onChange={(e) => {
          onChange(e.target.value);
          setSearch(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => {
          setSearch('');
          setActive(0);
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {open && (
        <ul
          id={listId}
          ref={listRef}
          role="listbox"
          className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
          // Keep focus in the input while clicking an option.
          onMouseDown={(e) => e.preventDefault()}
        >
          {options.length === 0 && (
            <li className="px-3 py-2 text-sm text-slate-500">No match in the list. You can still use “{value}”.</li>
          )}
          {groups.map((group) => (
            <li key={group.category} role="presentation">
              <p className="sticky top-0 bg-slate-50 px-3 py-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {group.category}
              </p>
              <ul role="presentation">
                {group.verbs.map((verb) => {
                  index += 1;
                  const i = index;
                  return (
                    <li
                      key={verb}
                      id={`${listId}-${i}`}
                      data-index={i}
                      role="option"
                      aria-selected={i === active}
                      className={`cursor-pointer px-3 py-1.5 text-sm ${i === active ? 'bg-indigo-600 text-white' : 'text-slate-800 hover:bg-slate-100'}`}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => choose(verb)}
                    >
                      {verb}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
