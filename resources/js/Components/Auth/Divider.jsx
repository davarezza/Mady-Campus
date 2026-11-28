export default function Divider({ label }) {
    return (
        <div className="flex items-center gap-3 text-sm text-muted">
            <span className="h-px flex-1 bg-ink/20" />
            {label}
            <span className="h-px flex-1 bg-ink/20" />
        </div>
    );
}
