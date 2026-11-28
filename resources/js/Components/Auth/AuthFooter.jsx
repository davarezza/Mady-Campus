import { Link } from '@inertiajs/react';

const linkClass = 'underline-offset-2 hover:underline';

export default function AuthFooter({ switchHref, switchLabel, forgotLabel, campusLabel }) {
    return (
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-bold">
            <Link href={switchHref} prefetch className={linkClass}>
                {switchLabel}
            </Link>
            {/* TODO: aktifkan setelah halaman Forgot Password dan alur Campus Email dibuat */}
            <button type="button" disabled className={linkClass}>
                {forgotLabel}
            </button>
            <button type="button" disabled className={`uppercase ${linkClass}`}>
                {campusLabel}
            </button>
        </nav>
    );
}
