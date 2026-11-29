import { Flame, Hourglass } from 'lucide-react';
import Card from './Card';

const BADGES = {
    done: { className: 'bg-lavender', icon: Flame },
    progress: { className: 'bg-sun', icon: Flame },
    at_risk: { className: 'bg-red-600 text-white', icon: Hourglass },
    idle: { className: 'bg-white', icon: Flame },
};

export default function RoomStreaks({ t, rooms }) {
    return (
        <Card title={t.myStreaks} className="bg-butter text-[#1c2520]">
            {rooms.length === 0 ? (
                <p className="text-sm opacity-70">{t.noRoomStreaks}</p>
            ) : (
                <ul className="space-y-2.5">
                    {rooms.map((room) => {
                        const { className, icon: Icon } = BADGES[room.status];

                        return (
                            <li key={room.id} className="flex items-center gap-3">
                                <img src={room.avatar ?? ''} alt="" className="size-8 object-contain" />
                                <span className="min-w-0 flex-1 truncate text-sm font-bold">{room.name}</span>
                                <span className={`flex min-w-14 items-center justify-center gap-1 rounded-full border-2 border-ink px-2 py-0.5 text-xs font-bold ${className}`}>
                                    <Icon aria-hidden="true" className="size-3.5" />
                                    {room.status === 'progress' ? `${room.checkedIn}/${room.members}` : room.count}
                                    <span className="sr-only">{t.streakStatus[room.status]}</span>
                                </span>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}
