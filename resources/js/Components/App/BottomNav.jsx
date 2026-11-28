import { Link, usePage } from '@inertiajs/react';
import { Compass, MessageCircle, Newspaper, Search } from 'lucide-react';
import { useText } from '../../hooks/useText';
import { appText } from '../../lang/app';

const ITEMS = [
    { key: 'home', href: '/', icon: Compass },
    { key: 'search', href: '/search', icon: Search },
    { key: 'chat', href: '/chat', icon: MessageCircle },
    { key: 'news', href: '/news', icon: Newspaper },
    { key: 'profile', href: '/profile' },
];

export default function BottomNav() {
    const { t } = useText(appText);
    const { url, props } = usePage();
    const path = url.split('?')[0];
    // halaman matching termasuk bagian dari Home
    const isActive = (href) => (href === '/' ? path === '/' || path.startsWith('/match') : path.startsWith(href));

    return (
        <nav className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-md px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <ul className="grid grid-cols-5 gap-1 rounded-3xl border-2 border-ink bg-white p-1.5 text-[#1c2520] shadow-pop">
                {ITEMS.map(({ key, href, icon: Icon }) => (
                    <li key={key}>
                        <Link href={href} prefetch aria-current={isActive(href) ? 'page' : undefined} className="flex flex-col items-center gap-1 rounded-2xl py-2 text-[10px] font-bold aria-[current=page]:bg-sun">
                            {Icon ? <Icon aria-hidden="true" className="size-5" /> : <img src={props.auth?.user?.avatar ?? ''} alt="" className="size-5 rounded-full object-contain" />}
                            {t.nav[key]}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
