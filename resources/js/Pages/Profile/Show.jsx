import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import CalendarSection from '../../Components/Profile/CalendarSection';
import ProfileHeader from '../../Components/Profile/ProfileHeader';
import RoomStreaks from '../../Components/Profile/RoomStreaks';
import SettingsList from '../../Components/Profile/SettingsList';
import StreakCard from '../../Components/Profile/StreakCard';
import TagCard from '../../Components/Profile/TagCard';
import { useText } from '../../hooks/useText';
import { profileText } from '../../lang/profile';
import AppLayout from '../../Layouts/AppLayout';

// MODE DEVELOPER: dimuat lewat glob, jadi folder js/dev boleh dihapus tanpa mengedit file ini.
const DevPanel = Object.values(import.meta.glob('../../dev/DevPanel.jsx', { eager: true }))[0]?.default;

export default function Show({ profile, matchCount, streak, roomStreaks, calendarConnected, settings, justSaved }) {
    const { t, locale, setLocale } = useText(profileText);
    // hanya terisi kalau mode developer dinyalakan di server
    const { devTools } = usePage().props;

    return (
        // satu kartu induk: header profil dan semua item berada di dalamnya
        <div className="overflow-hidden rounded-3xl border-2 border-ink">
            <Head title={t.title} />

            <ProfileHeader t={t} profile={profile} matchCount={matchCount} justSaved={justSaved} />

            <div className="space-y-3 px-3 pt-3 pb-3">
                <StreakCard t={t} streak={streak} />
                <CalendarSection t={t} connected={calendarConnected} />
                <TagCard title={t.skills} items={profile.skills} empty={t.empty} />
                <TagCard title={t.courses} items={profile.courses} empty={t.empty} toneOffset={2} />
                <RoomStreaks t={t} rooms={roomStreaks} />
                <SettingsList t={t} locale={locale} setLocale={setLocale} settings={settings} calendarConnected={calendarConnected} />

                {devTools && DevPanel && <DevPanel devTools={devTools} />}

                <Link href="/logout" method="post" as="button" className="flex w-full items-center gap-3 py-2 text-left text-sm font-bold text-red-700 dark:text-red-300">
                    <img src="/img/avatar/strawberry.svg" alt="" className="size-8 object-contain" />
                    <span className="flex-1">{t.logout}</span>
                    <ArrowRight aria-hidden="true" className="size-5" />
                </Link>
            </div>
        </div>
    );
}

Show.layout = (page) => <AppLayout>{page}</AppLayout>;
