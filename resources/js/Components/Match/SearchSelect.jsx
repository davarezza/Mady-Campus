import { useId, useState } from 'react';
import FieldError from '../UI/FieldError';
import FieldLabel from '../UI/FieldLabel';

const normalize = (value) => value.trim().toLowerCase();

/**
 * Input dengan daftar saran; nilai hanya terisi jika cocok persis dengan salah satu pilihan.
 * Pilihan bertanda `mine` ditampilkan paling atas, baik sebelum maupun saat mencari.
 */
export default function SearchSelect({ label, placeholder, options, onSelect, error, groupLabels, emptyText }) {
    const [text, setText] = useState('');
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const id = useId();
    const listId = `${id}-list`;

    const findExact = (value) => options.find((option) => normalize(option.name) === normalize(value));
    // kalau sudah memilih, buka lagi menampilkan semua pilihan, bukan cuma yang terpilih
    const query = findExact(text) ? '' : normalize(text);
    const matches = options.filter((option) => normalize(option.name).includes(query));
    const mine = matches.filter((option) => option.mine);
    const others = matches.filter((option) => !option.mine);
    const ordered = [...mine, ...others];

    const groups = [
        { key: 'mine', items: mine },
        { key: 'others', items: others },
    ].filter((group) => group.items.length > 0);

    const change = (value) => {
        setText(value);
        setOpen(true);
        setActive(-1);
        onSelect(findExact(value) ?? null, value);
    };

    const choose = (option) => {
        setText(option.name);
        setOpen(false);
        setActive(-1);
        onSelect(option, option.name);
    };

    const move = (step) => {
        setOpen(true);
        if (ordered.length === 0) return;

        const next = active < 0 && step < 0 ? ordered.length - 1 : (active + step + ordered.length) % ordered.length;
        setActive(next);
        requestAnimationFrame(() => document.getElementById(`${id}-${ordered[next].id}`)?.scrollIntoView({ block: 'nearest' }));
    };

    const keyDown = (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            move(event.key === 'ArrowDown' ? 1 : -1);
        } else if (event.key === 'Enter' && open) {
            // Enter di dalam daftar tidak boleh langsung mengirim form
            event.preventDefault();
            if (ordered[active]) choose(ordered[active]);
            else setOpen(false);
        } else if (event.key === 'Escape') {
            setOpen(false);
        }
    };

    return (
        <div>
            <FieldLabel as="label" htmlFor={id} className="mb-2">{label}</FieldLabel>
            <div className="relative">
                <input
                    id={id}
                    role="combobox"
                    aria-expanded={open}
                    aria-controls={listId}
                    aria-autocomplete="list"
                    aria-activedescendant={open && ordered[active] ? `${id}-${ordered[active].id}` : undefined}
                    value={text}
                    onChange={(event) => change(event.target.value)}
                    onFocus={() => setOpen(true)}
                    onClick={() => setOpen(true)}
                    onBlur={() => setOpen(false)}
                    onKeyDown={keyDown}
                    placeholder={placeholder}
                    autoComplete="off"
                    maxLength={100}
                    className="h-12 w-full rounded-xl border-2 border-ink bg-white px-3.5 text-[#1c2520]"
                />

                {open && (
                    <div
                        id={listId}
                        role="listbox"
                        aria-label={label}
                        // menahan blur supaya pilihan sempat terklik
                        onMouseDown={(event) => event.preventDefault()}
                        className="absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-y-auto overscroll-contain rounded-xl border-2 border-ink bg-white py-1 text-[#1c2520] shadow-pop"
                    >
                        {groups.map((group) => (
                            <div key={group.key} role="group" aria-label={groupLabels?.[group.key]}>
                                {groupLabels && (
                                    <p aria-hidden="true" className="px-3.5 pt-2 pb-1 text-[11px] font-bold tracking-wider uppercase opacity-60">
                                        {groupLabels[group.key]}
                                    </p>
                                )}
                                {group.items.map((option) => (
                                    <div
                                        key={option.id}
                                        id={`${id}-${option.id}`}
                                        role="option"
                                        aria-selected={normalize(option.name) === normalize(text)}
                                        onClick={() => choose(option)}
                                        className={`cursor-pointer px-3.5 py-2.5 text-sm hover:bg-black/5 aria-selected:font-bold ${ordered[active]?.id === option.id ? 'bg-black/10' : ''}`}
                                    >
                                        {option.name}
                                    </div>
                                ))}
                            </div>
                        ))}
                        {ordered.length === 0 && emptyText && <p className="px-3.5 py-2.5 text-sm opacity-60">{emptyText}</p>}
                    </div>
                )}
            </div>
            <FieldError message={error} />
        </div>
    );
}
