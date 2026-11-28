import { useCallback, useEffect, useState } from 'react';

/** Memantau lokasi perangkat selama komponen tampil. Tidak ada pelacakan di latar belakang. */
export function useGeolocation(enabled = true) {
    const [position, setPosition] = useState(null);
    const [status, setStatus] = useState('loading');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!enabled) return undefined;

        if (!navigator.geolocation || !window.isSecureContext) {
            setStatus('unsupported');
            return undefined;
        }

        setStatus('loading');

        const watchId = navigator.geolocation.watchPosition(
            ({ coords }) => {
                setPosition({ latitude: coords.latitude, longitude: coords.longitude });
                setStatus('granted');
            },
            (error) => {
                if (error.code === error.PERMISSION_DENIED) {
                    setPosition(null);
                    setStatus('denied');
                }
            },
            { enableHighAccuracy: true, maximumAge: 10_000, timeout: 20_000 },
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, [enabled, attempt]);

    const retry = useCallback(() => setAttempt((value) => value + 1), []);

    return { position, status, retry };
}
