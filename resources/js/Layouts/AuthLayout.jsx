import '../fonts';
import AuthHeader from '../Components/Auth/AuthHeader';
import { useAuthText } from '../hooks/useAuthText';
import MobileShell from './MobileShell';

export default function AuthLayout({ children }) {
    const { t } = useAuthText();

    return (
        <MobileShell className="gap-8 bg-brand bg-grid px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-content">
            <AuthHeader />

            <main className="my-auto rounded-3xl border-2 border-ink bg-cream px-5 py-7 shadow-pop">
                <div className="mb-6 text-center">
                    <h1 className="font-display">
                        <span className="block text-5xl leading-tight">MaDy</span>
                        <span className="block text-xl">(Match &amp; stuDy)</span>
                    </h1>
                    <p className="mt-2 font-medium">{t.tagline}</p>
                </div>

                <div className="space-y-6">{children}</div>
            </main>
        </MobileShell>
    );
}