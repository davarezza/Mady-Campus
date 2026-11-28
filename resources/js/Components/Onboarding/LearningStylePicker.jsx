import { BookOpen, Check, Focus, Hand, Headphones, MonitorUp, Users } from 'lucide-react';
import FieldError from '../UI/FieldError';
import FieldLabel from '../UI/FieldLabel';

// kuncinya harus sama dengan nama di tabel learning_styles
const ICONS = {
    'Visual': MonitorUp,
    'Auditory': Headphones,
    'Reading/Writing': BookOpen,
    'Hands-on': Hand,
    'Group Discusser': Users,
    'Solo Focus': Focus,
};

export default function LearningStylePicker({ label, hint, styles, selected, onToggle, error }) {
    return (
        <fieldset>
            <FieldLabel as="legend">{label}</FieldLabel>
            <p className="mt-2 mb-3 text-xs font-bold text-muted">{hint}</p>

            <div className="space-y-3">
                {styles.map((style) => {
                    const Icon = ICONS[style.name] ?? BookOpen;
                    const isSelected = selected.includes(style.id);

                    return (
                        <button
                            key={style.id}
                            type="button"
                            onClick={() => onToggle(style.id)}
                            aria-pressed={isSelected}
                            className="relative block w-full rounded-2xl border-2 border-ink bg-white p-3 text-left text-[#1c2520] shadow-[3px_3px_0_0_#1c2520] aria-pressed:bg-mint"
                        >
                            <span className="grid size-10 place-items-center rounded-full border-2 border-ink">
                                <Icon aria-hidden="true" className="size-5" />
                            </span>
                            <span className="mt-4 block text-sm font-bold">{style.name}</span>
                            {isSelected && <Check aria-hidden="true" className="absolute top-3 right-3 size-4" />}
                        </button>
                    );
                })}
            </div>
            <FieldError message={error} />
        </fieldset>
    );
}
