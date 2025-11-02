


export const formatTime = (ms: number, showSeconds = true): string => {
    if (ms === 0) return showSeconds ? '00:00:00' : '00:00';
    const sign = ms < 0 ? '-' : '';
    ms = Math.abs(ms);
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (num: number) => String(num).padStart(2, '0');
    if (showSeconds) {
        return `${sign}${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${sign}${pad(hours)}:${pad(minutes)}`;
};

export const formatTimeShort = (ms: number): string => {
    if (ms < 0) ms = 0;
    const totalMinutes = Math.floor(ms / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (hours > 0) {
        return `${hours}ч ${minutes}м`;
    }
    return `${minutes}м`;
}

export const minutesToHHMM = (totalMinutes: number | undefined | null): string => {
    if (totalMinutes === undefined || totalMinutes === null || isNaN(totalMinutes)) return '00:00';
    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.round(totalMinutes % 60);
    const pad = (num: number) => String(num).padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}`;
};

export const HHMMtoMinutes = (time: string): number => {
    if (!time) return 0;
    const [hours, minutes] = time.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return 0;
    return hours * 60 + minutes;
};

const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    d.setDate(diff);
    return d;
};

export const getWeekOffset = (date: Date): number => {
    const today = new Date();
    const startOfThisWeek = getStartOfWeek(today);
    const startOfGivenWeek = getStartOfWeek(date);

    const diff = startOfGivenWeek.getTime() - startOfThisWeek.getTime();
    const offsetInWeeks = Math.round(diff / (1000 * 60 * 60 * 24 * 7));
    return offsetInWeeks;
};

/**
 * Formats a Date object into a 'YYYY-MM-DD' string based on local time.
 * @param date The date to format.
 * @returns The formatted date string.
 */
export const formatDateToYYYYMMDD = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const formatRelativeDate = (isoString: string): string => {
    const date = new Date(isoString);
    const now = new Date();
    // Compare dates only, ignoring time
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const eventDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const diffTime = today.getTime() - eventDate.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Сегодня';
    if (diffDays === 1) return 'Вчера';
    
    // Simple logic for pluralization
    if (diffDays > 1 && diffDays < 5) return `${diffDays} дня назад`;
    if (diffDays >= 5) return `${diffDays} дней назад`;

    // Fallback for weird cases or future dates
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
};