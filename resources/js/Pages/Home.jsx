import { Head, Link, usePage } from '@inertiajs/react';
import ModePicker from '../Components/Home/ModePicker';
import NearbyMap from '../Components/Home/NearbyMap';
import { useText } from '../hooks/useText';
import { appText } from '../lang/app';
import AppLayout from '../Layouts/AppLayout';

export default function Home({ activeRequestId }) {
    const { t } = useText(appText);
    const { auth } = usePage().props;
    const firstName = auth.user.name.split(' ')[0];

    return (
        <div className="space-y-4">
            <Head title="Home" />

            <div className="flex items-center gap-3 px-1">
                <img src={auth.user.avatar ?? ''} alt="" className="size-10 object-contain" />
                <h1 className="font-bold">{t.greeting(firstName)}</h1>
            </div>

            {activeRequestId && (
                <Link href={`/match/${activeRequestId}`} className="block rounded-2xl border-2 border-ink bg-mint p-3 text-center text-sm font-bold text-[#1c2520]">
                    {t.resume} →
                </Link>
            )}

            <NearbyMap t={t} avatar={auth.user.avatar} />
            <ModePicker t={t} />
        </div>
    );
}

Home.layout = (page) => <AppLayout>{page}</AppLayout>;
