import { useState } from 'react';

export default function GoogleButton({ label, notice }) {
    const [showNotice, setShowNotice] = useState(false);

    return (
        <div>
            {/* TODO: sambungkan ke Google OAuth */}
            <button
                type="button"
                onClick={() => setShowNotice(true)}
                className="flex min-h-13 w-full items-center justify-center gap-3 rounded-2xl border-2 border-ink bg-sun px-4 py-2 font-bold text-[#1c2520] shadow-[0_2px_0_0_#1c2520] active:translate-y-0.5 active:shadow-none"
            >
                <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-sky">G</span>
                {label}
            </button>
            {showNotice && <p role="status" className="mt-2 text-center text-[13px] text-muted">{notice}</p>}
        </div>
    );
}
