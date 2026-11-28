import { useEffect } from 'react';
import AppHeader from '../Components/App/AppHeader';
import BottomNav from '../Components/App/BottomNav';
import { usePreference } from '../hooks/usePreference';
import MobileShell from './MobileShell';

/** Dipakai sebagai persistent layout: header dan navbar tidak dimuat ulang saat pindah halaman. */
export default function AppLayout({ children }) {
    const [theme] = usePreference('mady.theme', 'light');

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    return (
        <MobileShell className="bg-canvas text-content">
            <AppHeader />
            {/* ruang bawah agar konten tidak tertutup navbar */}
            <main className="flex-1 px-3 pt-4 pb-28">{children}</main>
            <BottomNav />
        </MobileShell>
    );
}
