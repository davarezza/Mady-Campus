export default function Hero({ t, avatar }) {
    return (
        <section className="border-b-2 border-ink bg-lavender px-5 py-7 text-[#1c2520]">
            <p className="text-[11px] font-bold tracking-widest uppercase">{t.eyebrow}</p>
            <h1 className="mt-3 font-display text-4xl leading-tight">
                {t.heading.map((line) => (
                    <span key={line} className="block">{line}</span>
                ))}
                <span className="inline-block bg-sun px-1.5">{t.highlight}</span>
            </h1>
            <p className="mt-3 text-[15px] font-medium">{t.intro}</p>
            {avatar && <img src={avatar.image_path} alt="" className="mt-4 size-28 object-contain" />}
        </section>
    );
}
