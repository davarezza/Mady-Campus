import { Check } from 'lucide-react';
import FieldError from '../UI/FieldError';

export default function AvatarGrid({ title, avatars, value, onChange, error }) {
    return (
        <fieldset>
            <legend className="mb-3 flex items-center gap-3">
                <span aria-hidden="true" className="grid size-8 place-items-center rounded-full border-2 border-ink bg-sun text-[11px] font-bold text-[#1c2520]">01</span>
                <span className="font-display text-xl uppercase">{title}</span>
            </legend>

            <div className="grid grid-cols-3 gap-2.5">
                {avatars.map((avatar) => (
                    <button
                        key={avatar.id}
                        type="button"
                        onClick={() => onChange(avatar.id)}
                        aria-pressed={value === avatar.id}
                        aria-label={avatar.name}
                        className="relative grid aspect-square place-items-center rounded-2xl border-2 border-ink bg-white p-2 aria-pressed:bg-sun aria-pressed:shadow-[3px_3px_0_0_#1c2520]"
                    >
                        <img src={avatar.image_path} alt="" className="size-16 object-contain" />
                        {value === avatar.id && (
                            <span aria-hidden="true" className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full bg-ink text-white">
                                <Check className="size-3" />
                            </span>
                        )}
                    </button>
                ))}
            </div>
            <FieldError message={error} />
        </fieldset>
    );
}
