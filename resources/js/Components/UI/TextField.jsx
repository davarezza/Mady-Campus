import { useId } from 'react';

export default function TextField({ label, hint, error, onChange, ...props }) {
    const id = useId();
    const message = error ?? hint;

    return (
        <div>
            <label htmlFor={id} className="mb-2 block text-[11px] font-bold tracking-widest uppercase">
                {label}
            </label>
            <input
                id={id}
                {...props}
                onChange={(event) => onChange(event.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={message ? `${id}-message` : undefined}
                className="h-12 w-full rounded-xl border-2 border-ink bg-white px-3.5 text-base text-[#1c2520] outline-none placeholder:text-[#8a877d] focus:ring-4 focus:ring-sun/60 aria-invalid:border-red-700"
            />
            {message && (
                <p id={`${id}-message`} className={`mt-1.5 text-[13px] ${error ? 'font-semibold text-red-700 dark:text-red-300' : 'text-muted'}`}>
                    {message}
                </p>
            )}
        </div>
    );
}
