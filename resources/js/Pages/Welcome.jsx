import { Head, Link } from '@inertiajs/react';

// Halaman sementara sampai Home dibuat
export default function Welcome() {
    return (
        <>
            <Head title="Welcome" />
            <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-paper text-content">
                <h1 className="font-display text-3xl">MaDy siap!</h1>
                <Link href="/logout" method="post" as="button" className="rounded-full border-2 border-ink bg-sun px-5 py-2 font-bold text-[#1c2520]">
                    Log out
                </Link>
            </main>
        </>
    );
}
