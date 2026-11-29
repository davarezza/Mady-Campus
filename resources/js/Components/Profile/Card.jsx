export default function Card({ title, className = '', children }) {
    return (
        <section className={`rounded-3xl border-2 border-ink p-4 ${className}`}>
            {title && <h2 className="mb-3 font-bold">{title}</h2>}
            {children}
        </section>
    );
}
