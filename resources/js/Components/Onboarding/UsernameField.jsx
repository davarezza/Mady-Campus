import { Lock } from 'lucide-react';
import FieldError from '../UI/FieldError';
import FieldLabel from '../UI/FieldLabel';

export default function UsernameField({ label, note, value, onChange, error }) {
    return (
        <div className="rounded-2xl border-2 border-ink bg-butter p-4 text-[#1c2520]">
            <FieldLabel as="label" htmlFor="username">{label}</FieldLabel>

            <div className="mt-2 flex h-12 items-center gap-2 rounded-xl border-2 border-ink bg-white px-3.5 focus-within:ring-4 focus-within:ring-sun">
                <span aria-hidden="true" className="font-bold">@</span>
                <input
                    id="username"
                    value={value}
                    onChange={(event) => onChange(event.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''))}
                    maxLength={30}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="agia.chem"
                    className="min-w-0 flex-1 bg-transparent outline-none"
                />
            </div>

            <p className="mt-2 flex gap-2 text-xs font-medium">
                <Lock aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                {note}
            </p>
            <FieldError message={error} />
        </div>
    );
}
