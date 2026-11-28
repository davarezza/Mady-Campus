import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import FieldError from '../UI/FieldError';
import FieldLabel from '../UI/FieldLabel';

const MAX_RESULTS = 8;

export default function MajorSearch({ label, placeholder, emptyText, majors, value, onChange, error }) {
    const [query, setQuery] = useState(() => majors.find((major) => major.id === value)?.name ?? '');
    const [isOpen, setIsOpen] = useState(false);

    const results = useMemo(() => {
        const keyword = query.trim().toLowerCase();

        return majors.filter((major) => major.name.toLowerCase().includes(keyword)).slice(0, MAX_RESULTS);
    }, [majors, query]);

    const select = (major) => {
        onChange(major.id);
        setQuery(major.name);
        setIsOpen(false);
    };

    return (
        <div onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setIsOpen(false)}>
            <FieldLabel as="label" htmlFor="major" className="mb-2">{label}</FieldLabel>

            <div className="flex h-12 items-center gap-2 rounded-xl border-2 border-ink bg-white px-3.5 text-[#1c2520] focus-within:ring-4 focus-within:ring-sun/60">
                <Search aria-hidden="true" className="size-5 shrink-0" />
                <input
                    id="major"
                    value={query}
                    onFocus={() => setIsOpen(true)}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setIsOpen(true);
                        onChange(null); // jurusan harus dipilih dari daftar
                    }}
                    onKeyDown={(event) => {
                        if (event.key === 'Escape') setIsOpen(false);
                        if (event.key === 'Enter') {
                            event.preventDefault();
                            if (isOpen && results[0]) select(results[0]);
                        }
                    }}
                    autoComplete="off"
                    placeholder={placeholder}
                    className="min-w-0 flex-1 bg-transparent outline-none"
                />
            </div>

            {isOpen && (
                <ul className="mt-2 max-h-60 overflow-y-auto rounded-xl border-2 border-ink bg-white text-[#1c2520]">
                    {results.map((major) => (
                        <li key={major.id}>
                            <button type="button" onClick={() => select(major)} className="w-full px-4 py-2.5 text-left text-sm hover:bg-butter focus:bg-butter">
                                {major.name}
                            </button>
                        </li>
                    ))}
                    {results.length === 0 && <li className="px-4 py-2.5 text-sm">{emptyText}</li>}
                </ul>
            )}
            <FieldError message={error} />
        </div>
    );
}
