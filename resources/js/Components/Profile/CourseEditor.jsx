import { Plus, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import FieldError from '../UI/FieldError';
import FieldLabel from '../UI/FieldLabel';

const MAX_CUSTOM = 10;
const normalize = (text) => text.trim().replace(/\s+/g, ' ').toLowerCase();

/** Mata kuliah terlalu banyak untuk ditampilkan sebagai chip semua: yang dipilih tampil, sisanya dicari. */
export default function CourseEditor({ t, options, selectedIds, customNames, onChange, error }) {
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);
    const id = useId();
    const listRef = useRef(null);

    // geser halaman supaya daftar tidak tersembunyi di balik bar tombol simpan
    useEffect(() => {
        if (open) listRef.current?.scrollIntoView({ block: 'nearest' });
    }, [open]);

    const selected = options.filter((option) => selectedIds.includes(option.id));
    const results = options.filter((option) => !selectedIds.includes(option.id) && normalize(option.name).includes(normalize(query)));
    const exists = [...options.map((option) => option.name), ...customNames].some((name) => normalize(name) === normalize(query));
    const canAdd = normalize(query) !== '' && !exists && customNames.length < MAX_CUSTOM;

    const add = (courseId) => {
        onChange([...selectedIds, courseId], customNames);
        setQuery('');
    };

    const addCustom = () => {
        onChange(selectedIds, [...customNames, query.trim().replace(/\s+/g, ' ')]);
        setQuery('');
    };

    const keyDown = (event) => {
        if (event.key === 'Escape') setOpen(false);
        if (event.key !== 'Enter') return;

        // Enter menambah pilihan, bukan mengirim form
        event.preventDefault();
        const exact = options.find((option) => normalize(option.name) === normalize(query));

        if (exact) {
            if (!selectedIds.includes(exact.id)) add(exact.id);
        } else if (normalize(query) && results[0]) {
            add(results[0].id);
        } else if (canAdd) {
            addCustom();
        }
    };

    const chips = [
        ...selected.map((option) => ({ key: option.id, name: option.name, remove: () => onChange(selectedIds.filter((item) => item !== option.id), customNames) })),
        ...customNames.map((name) => ({ key: name, name, remove: () => onChange(selectedIds, customNames.filter((item) => item !== name)) })),
    ];

    return (
        <fieldset onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}>
            <FieldLabel as="legend" className="mb-2">{t.courses}</FieldLabel>

            <ul className="flex flex-wrap gap-2">
                {chips.map((chip) => (
                    <li key={chip.key}>
                        <button type="button" onClick={chip.remove} aria-label={t.remove(chip.name)} className="flex min-h-10 items-center gap-1.5 rounded-full border-2 border-ink bg-mint py-1.5 pr-2.5 pl-3.5 text-left text-[13px] font-bold text-[#1c2520] shadow-[2px_2px_0_0_#1c2520]">
                            {chip.name} <X aria-hidden="true" className="size-3.5 shrink-0" />
                        </button>
                    </li>
                ))}
            </ul>
            {chips.length === 0 && <p className="text-sm text-muted">{t.noCourseSelected}</p>}

            <input
                value={query}
                onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
                onFocus={() => setOpen(true)}
                onClick={() => setOpen(true)}
                onKeyDown={keyDown}
                maxLength={60}
                aria-label={t.addCourse}
                aria-expanded={open}
                aria-controls={id}
                placeholder={t.addCourse}
                autoComplete="off"
                className="mt-3 h-12 w-full rounded-xl border-2 border-ink bg-white px-3.5 text-[#1c2520] outline-none focus:ring-4 focus:ring-sun/60"
            />

            {open && (
                <ul id={id} ref={listRef} className="mt-1 max-h-52 scroll-mb-24 overflow-y-auto overscroll-contain rounded-xl border-2 border-ink bg-white text-[#1c2520]">
                    {canAdd && (
                        <li>
                            <button type="button" onClick={addCustom} className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm font-bold hover:bg-butter focus:bg-butter">
                                <Plus aria-hidden="true" className="size-4 shrink-0" /> {t.addCustom(query.trim())}
                            </button>
                        </li>
                    )}
                    {results.map((option) => (
                        <li key={option.id}>
                            <button type="button" onClick={() => add(option.id)} className="w-full px-3.5 py-2.5 text-left text-sm hover:bg-butter focus:bg-butter">{option.name}</button>
                        </li>
                    ))}
                    {!canAdd && results.length === 0 && <li className="px-3.5 py-2.5 text-sm opacity-60">{t.noResult}</li>}
                </ul>
            )}
            <FieldError message={error} />
        </fieldset>
    );
}
