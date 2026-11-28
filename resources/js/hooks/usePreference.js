import { useSyncExternalStore } from 'react';

const listeners = new Set();
const memory = {};

function read(key, fallback) {
    if (!(key in memory)) {
        try {
            memory[key] = localStorage.getItem(key) ?? fallback;
        } catch {
            memory[key] = fallback;
        }
    }

    return memory[key];
}

function write(key, value) {
    memory[key] = value;

    try {
        localStorage.setItem(key, value);
    } catch {
        // storage diblokir: pilihan tetap berlaku sampai halaman dimuat ulang
    }

    listeners.forEach((listener) => listener());
}

function subscribe(listener) {
    listeners.add(listener);

    return () => listeners.delete(listener);
}

/** Preferensi per perangkat (bahasa, tema) yang sinkron di semua komponen. */
export function usePreference(key, fallback) {
    const value = useSyncExternalStore(subscribe, () => read(key, fallback));

    return [value, (next) => write(key, next)];
}
