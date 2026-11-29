export default function Switch({ checked, onChange, disabled, label, describedBy }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            aria-describedby={describedBy}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className="group relative h-7 w-12 shrink-0 rounded-full border-2 border-ink bg-disabled transition-colors aria-checked:bg-mint disabled:opacity-50"
        >
            <span aria-hidden="true" className="absolute top-0.5 left-0.5 size-5 rounded-full border-2 border-ink bg-white transition-transform group-aria-checked:translate-x-5" />
        </button>
    );
}
