import { Check, Flame } from 'lucide-react';
import Card from './Card';

export default function StreakCard({ t, streak }) {
    return (
        <Card className="bg-white text-[#1c2520]">
            <div className="flex items-center gap-3">
                <Flame aria-hidden="true" className="size-9 fill-orange-400 text-orange-700" />
                <div>
                    <h2 className="text-xl font-bold">{t.streak(streak.current)}</h2>
                    <p className="text-xs opacity-70">{t.longest(streak.longest)}</p>
                </div>
            </div>

            <ol className="mt-3 flex justify-between">
                {streak.week.map((day, index) => (
                    <li
                        key={day.date}
                        aria-label={`${day.date}: ${day.done ? t.studied : t.notStudied}`}
                        aria-current={day.isToday ? 'date' : undefined}
                        className={`grid size-8 place-items-center rounded-full border-2 border-ink text-xs font-bold ${day.done ? 'bg-mint' : 'bg-white'} ${day.isToday ? 'ring-2 ring-sun ring-offset-1' : ''}`}
                    >
                        {day.done ? <Check aria-hidden="true" className="size-4" /> : <span aria-hidden="true">{t.weekdays[index]}</span>}
                    </li>
                ))}
            </ol>
        </Card>
    );
}
