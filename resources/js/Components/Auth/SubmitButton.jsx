export default function SubmitButton({ children, disabled }) {
    return (
        <button
            type="submit"
            disabled={disabled}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-sun text-base font-bold text-[#1c2520] shadow-[0_2px_0_0_#1c2520] disabled:border-ink/35 disabled:bg-disabled disabled:text-paper disabled:shadow-none"
        >
            {children}
            <span aria-hidden="true">→</span>
        </button>
    );
}
