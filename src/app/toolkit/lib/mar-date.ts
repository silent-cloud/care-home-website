export function getScheduledMonth(date: string): string | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;

    const [year, month, day] = date.split('-').map(Number);
    if (year < 1 || month < 1 || month > 12 || day < 1) return null;

    const selected = new Date(0);
    selected.setHours(12, 0, 0, 0);
    selected.setFullYear(year, month - 1, day);
    if (selected.getFullYear() !== year || selected.getMonth() !== month - 1 || selected.getDate() !== day) {
        return null;
    }

    return selected.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function getScheduledMonthFromParts(year: string, month: string): string | null {
    if (!/^\d{4}$/.test(year) || !/^\d{2}$/.test(month)) return null;
    return getScheduledMonth(`${year}-${month}-01`);
}

export function getUnrecognizedScheduledMonths(months: string[]): string[] {
    return [...new Set(months)].filter((label) => {
        const year = label.match(/\d{4}/)?.[0];
        if (!year) return true;
        return !Array.from({ length: 12 }, (_, index) =>
            getScheduledMonth(`${year}-${String(index + 1).padStart(2, '0')}-01`),
        ).includes(label);
    });
}
