import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import Chip from '../UI/Chip';
import FieldError from '../UI/FieldError';
import FieldLabel from '../UI/FieldLabel';

const MAX_CUSTOM = 10;
const normalize = (text) => text.trim().replace(/\s+/g, ' ');
const isSame = (a, b) => a.toLowerCase() === b.toLowerCase();

export default function TagPicker({ label, placeholder, addLabel, options, featured, selectedIds, customNames, onChange, error }) {
    const [draft, setDraft] = useState('');
    const listId = useId();

    // tampilkan pilihan unggulan ditambah apa pun yang sudah dipilih
    const visible = options.filter((option) => !featured || featured.includes(option.name) || selectedIds.includes(option.id));

    const toggle = (id) => {
        const ids = selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id];
        onChange(ids, customNames);
    };

    const addDraft = () => {
        const name = normalize(draft);
        if (!name) return;

        const existing = options.find((option) => isSame(option.name, name));

        if (existing) {
            if (!selectedIds.includes(existing.id)) toggle(existing.id);
        } else if (!customNames.some((item) => isSame(item, name))) {
            if (customNames.length >= MAX_CUSTOM) return;
            onChange(selectedIds, [...customNames, name]);
        }

        setDraft('');
    };

    return (
        <fieldset>
            <FieldLabel as="legend" className="mb-3">{label}</FieldLabel>

            <div className="flex flex-wrap gap-2">
                {visible.map((option) => (
                    <Chip key={option.id} selected={selectedIds.includes(option.id)} onClick={() => toggle(option.id)}>
                        {option.name}
                    </Chip>
                ))}
                {customNames.map((name) => (
                    <Chip key={name} selected onClick={() => onChange(selectedIds, customNames.filter((item) => item !== name))}>
                        {name}
                    </Chip>
                ))}
            </div>

            <div className="mt-3 flex gap-2">
                <input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault();
                            addDraft();
                        }
                    }}
                    list={listId}
                    maxLength={60}
                    aria-label={placeholder}
                    placeholder={placeholder}
                    className="h-11 min-w-0 flex-1 rounded-full border-2 border-ink bg-white px-4 text-sm text-[#1c2520] outline-none focus:ring-4 focus:ring-sun/60"
                />
                <datalist id={listId}>
                    {options.map((option) => <option key={option.id} value={option.name} />)}
                </datalist>
                <button type="button" onClick={addDraft} aria-label={addLabel} className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun text-[#1c2520] shadow-[2px_2px_0_0_#1c2520]">
                    <Plus aria-hidden="true" className="size-5" />
                </button>
            </div>
            <FieldError message={error} />
        </fieldset>
    );
}
