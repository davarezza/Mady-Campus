import FieldError from '../UI/FieldError';

export default function AvatarPicker({ title, avatars, value, onChange, error }) {
    return (
        <fieldset>
            <legend className="mb-4 flex items-center gap-3">
                <span aria-hidden="true" className="grid size-9 place-items-center rounded-full border-2 border-ink bg-sun text-xs font-bold text-[#1c2520]">01</span>
                <span className="font-display text-2xl uppercase">{title}</span>
            </legend>

            <div className="grid grid-cols-3 gap-2.5">
                {avatars.map((avatar) => (
                    <button
                        key={avatar.id}
                        type="button"
                        onClick={() => onChange(avatar.id)}
                        aria-pressed={value === avatar.id}
                        className="flex flex-col items-center gap-2 rounded-2xl border-2 border-ink bg-white px-1 py-3 text-[10px] font-bold text-[#1c2520] uppercase aria-pressed:-rotate-2 aria-pressed:bg-sun aria-pressed:shadow-[3px_3px_0_0_#1c2520]"
                    >
                        <img src={avatar.image_path} alt="" className="size-14 object-contain" />
                        {avatar.name}
                    </button>
                ))}
            </div>
            <FieldError message={error} />
        </fieldset>
    );
}
