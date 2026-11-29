import Card from './Card';

const TONES = ['bg-sun', 'bg-mint', 'bg-lavender'];

export default function TagCard({ title, items, empty, toneOffset = 0 }) {
    return (
        <Card title={title}>
            {items.length === 0 ? (
                <p className="text-sm text-muted">{empty}</p>
            ) : (
                <ul className="flex flex-wrap gap-2">
                    {items.map((item, index) => (
                        <li key={item.id} className={`rounded-lg border-2 border-ink px-2.5 py-1 text-xs font-bold text-[#1c2520] ${TONES[(index + toneOffset) % TONES.length]}`}>{item.name}</li>
                    ))}
                </ul>
            )}
        </Card>
    );
}
