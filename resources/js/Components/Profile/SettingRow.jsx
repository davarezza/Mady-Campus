/** Satu baris menu: ikon avatar, label, kontrol di kanan, dan keterangan opsional. */
export default function SettingRow({ icon, label, hint, hintId, children }) {
    return (
        <li className="border-b border-dashed border-content/25 py-3.5">
            <div className="flex items-center gap-3">
                <img src={`/img/avatar/${icon}.svg`} alt="" className="size-8 shrink-0 object-contain" />
                <span className="min-w-0 flex-1 text-sm font-bold">{label}</span>
                {children}
            </div>
            {hint && <p id={hintId} className="mt-1 pr-14 pl-11 text-[11px] leading-snug text-muted">{hint}</p>}
        </li>
    );
}
