import { useState, useEffect, Dispatch, SetStateAction } from 'react';

// Custom hook to get and set state in localStorage.
// This version uses useEffect to persist data, which correctly handles
// multiple state updates in the same render cycle by using the actual state setter
// from useState, thus avoiding stale state issues.
export function useLocalStorage<T,>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {
    const [storedValue, setStoredValue] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(key);
            if (item) {
                // A bit of extra logic to handle date strings in ISession[]
                const parsed = JSON.parse(item);
                if (Array.isArray(parsed)) {
                    return parsed.map(p => {
                        if (p.start && p.end) { // This is for ISession
                            return { ...p, start: new Date(p.start), end: new Date(p.end) };
                        }
                        return p;
                    }) as T;
                }
                return parsed;
            }
            return initialValue;
        } catch (error) {
            console.error(`Error reading from localStorage for key "${key}":`, error);
            return initialValue;
        }
    });

    // Persist state to localStorage whenever it changes.
    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(storedValue));
        } catch (error) {
            console.error(`Error writing to localStorage for key "${key}":`, error);
        }
    }, [key, storedValue]);

    return [storedValue, setStoredValue];
}
