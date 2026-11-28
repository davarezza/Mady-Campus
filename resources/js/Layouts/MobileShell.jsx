export default function MobileShell({ children, className = '' }) {
    return (
        <div className="min-h-dvh bg-desk dark:bg-neutral-950">
            <div className={`mx-auto flex min-h-dvh w-full max-w-md flex-col sm:shadow-2xl ${className}`}>
                {children}
            </div>
        </div>
    );
}
