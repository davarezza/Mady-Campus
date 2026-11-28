import { Head, Link } from '@inertiajs/react';
import { useText } from '../hooks/useText';
import { appText } from '../lang/app';
import AppLayout from '../Layouts/AppLayout';

export default function ComingSoon({ page }) {
    const { t } = useText(appText);

    return (
        <div className="py-20 text-center">
            <Head title={t.nav[page]} />
            <h1 className="font-display text-3xl uppercase">{t.nav[page]}</h1>
            <p className="mt-3 text-muted">{t.soon}</p>
            {page === 'profile' && (
                <Link href="/logout" method="post" as="button" className="mt-6 rounded-full border-2 border-ink bg-sun px-5 py-2 font-bold text-[#1c2520]">
                    {t.logout}
                </Link>
            )}
        </div>
    );
}

ComingSoon.layout = (page) => <AppLayout>{page}</AppLayout>;
