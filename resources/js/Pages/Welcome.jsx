import { Head } from '@inertiajs/react';

export default function Welcome() {
    return (
        <>
            <Head title="Welcome" />
            <main className="flex min-h-dvh items-center justify-center bg-slate-100">
                <h1 className="text-3xl font-bold text-indigo-600">MaDy siap!</h1>
            </main>
        </>
    );
}
