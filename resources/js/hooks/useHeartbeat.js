import { useEffect, useRef } from 'react';

/** Menjalankan task segera lalu berkala, hanya saat tab terlihat. */
export function useHeartbeat(task, intervalMs, enabled) {
    const taskRef = useRef(task);

    useEffect(() => {
        taskRef.current = task;
    });

    useEffect(() => {
        if (!enabled) return undefined;

        const run = () => document.visibilityState === 'visible' && taskRef.current();

        run();
        const timer = setInterval(run, intervalMs);

        return () => clearInterval(timer);
    }, [intervalMs, enabled]);
}
