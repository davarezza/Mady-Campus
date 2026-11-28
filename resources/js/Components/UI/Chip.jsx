const tones = {
    mint: 'aria-pressed:bg-mint',
    sun: 'aria-pressed:bg-sun',
};

export default function Chip({ selected, tone = 'mint', className = '', ...props }) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            className={`min-h-11 rounded-full border-2 border-ink bg-white px-4 py-2 text-[13px] font-bold text-[#1c2520] aria-pressed:shadow-[2px_2px_0_0_#1c2520] ${tones[tone]} ${className}`}
            {...props}
        />
    );
}
