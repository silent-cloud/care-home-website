export type PrnNote = {
    id: string;
    residentId: string;
    date: string;
    time: string;
    medication: string;
    strength: string;
    reason: string;
    result: string;
    initial: string;
};

export type PrnAdministrationNote = PrnNote & {
    administrationId: string;
};

export type PrnMedication = {
    id: string;
    residentId: string;
    name: string;
    strength: string;
    instructions: string;
};

export type PrnAdministration = {
    id: string;
    residentId: string;
    medicationId: string;
    date: string;
    time: string;
    code: string;
    initial: string;
};

export type PrnGrid = {
    medications: PrnMedication[];
    administrations: PrnAdministration[];
};

function hasStrings(value: unknown, keys: string[]): boolean {
    return typeof value === 'object' && value !== null &&
        keys.every((key) => key in value && typeof Reflect.get(value, key) === 'string');
}

export function isPrnNote(value: unknown): value is PrnNote {
    return hasStrings(value, ['id', 'residentId', 'date', 'time', 'medication', 'strength', 'reason', 'result', 'initial']);
}

export function isPrnAdministrationNote(value: unknown): value is PrnAdministrationNote {
    return isPrnNote(value) && hasStrings(value, ['administrationId']);
}

export function prnNotesForDate(notes: PrnAdministrationNote[], residentId: string, date: string) {
    return notes.filter((note) => note.residentId === residentId && note.date === date)
        .sort((a, b) => a.time.localeCompare(b.time));
}

export function getPrnHour(time: string): number | null {
    return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) ? Number(time.slice(0, 2)) : null;
}

export function isPrnGrid(value: unknown): value is PrnGrid {
    if (typeof value !== 'object' || value === null) return false;
    const medications: unknown = Reflect.get(value, 'medications');
    const administrations: unknown = Reflect.get(value, 'administrations');
    return Array.isArray(medications) && medications.every((item) =>
        hasStrings(item, ['id', 'residentId', 'name', 'strength', 'instructions'])) &&
        Array.isArray(administrations) && administrations.every((item) =>
            hasStrings(item, ['id', 'residentId', 'medicationId', 'date', 'time', 'code', 'initial']) &&
            getPrnHour(item.time) !== null);
}

export function prnAdministrationsForHour(
    administrations: PrnAdministration[],
    residentId: string,
    medicationId: string,
    date: string,
    hour: number,
): PrnAdministration[] {
    return administrations
        .filter((entry) => entry.residentId === residentId && entry.medicationId === medicationId &&
            entry.date === date && getPrnHour(entry.time) === hour)
        .sort((a, b) => a.time.localeCompare(b.time));
}

