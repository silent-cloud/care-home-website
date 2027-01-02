import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';

export type Medication = {
    id: string;
    residentId: string;
    name: string;
    strength: string;
    instructions: string;
};

export type Administration = {
    residentId: string;
    month: string;
    medicationId: string;
    day: number;
    code: string;
    initial: string;
};

export const MAR_CODES = [
    ['R', 'Refuse'],
    ['D/C', 'Discontinued'],
    ['H/F', 'Home with family'],
    ['H/L', 'Hospital'],
    ['M', 'Missed'],
    ['O/S', 'Out shopping'],
    ['TML', 'Took medication late'],
    ['ND', 'New dosage'],
    ['O', 'Ordered'],
    ['FH', 'Friends home'],
    ['CC', 'Community center'],
    ['TM', 'Took medication'],
    ['DO', 'Doctor order'],
];

export function createScheduledMarDocument({
    residentId, residentName, month, doctor, medications, administrations,
}: {
    residentId: string;
    residentName: string;
    month: string;
    doctor: string;
    medications: Medication[];
    administrations: Administration[];
}): TDocumentDefinitions {
    const residentMedications = medications.filter((medication) => medication.residentId === residentId);
    const header = [
        { text: 'Medication / strength / instructions', bold: true },
        ...Array.from({ length: 31 }, (_, index) => ({ text: String(index + 1), bold: true, alignment: 'center' as const })),
    ];
    const rows = residentMedications.map((medication) => [
        { stack: [{ text: medication.name, bold: true }, medication.strength, medication.instructions] },
        ...Array.from({ length: 31 }, (_, index) => {
            const entry = administrations.find((administration) =>
                administration.residentId === residentId &&
                administration.month === month &&
                administration.medicationId === medication.id &&
                administration.day === index + 1,
            );
            return {
                text: entry ? `${entry.code}\n${entry.initial.replace(/(.{3})(?=.)/g, '$1\n')}` : '',
                alignment: 'center' as const,
            };
        }),
    ]);

    const content: Content[] = [
        { text: 'Medication Administration Record - Scheduled', fontSize: 14, bold: true, margin: [0, 0, 0, 8] },
        { text: `Resident: ${residentName}`, margin: [0, 0, 0, 3] },
        { text: `Primary doctor: ${doctor || 'Not provided'}`, margin: [0, 0, 0, 3] },
        { text: `Month / year: ${month}`, margin: [0, 0, 0, 10] },
        {
            table: {
                headerRows: 1,
                widths: [160, ...Array(31).fill('*')],
                body: rows.length ? [header, ...rows] : [
                    header,
                    [{ text: 'No scheduled medications.', colSpan: 32 }, ...Array(31).fill('')],
                ],
            },
            layout: {
                paddingLeft: () => 2,
                paddingRight: () => 2,
                paddingTop: () => 3,
                paddingBottom: () => 3,
            },
            fontSize: 7,
        },
        {
            text: MAR_CODES.map(([code, label]) => `${code} = ${label}`).join('   |   '),
            fontSize: 8,
            margin: [0, 10, 0, 0],
        },
    ];

    return {
        pageSize: 'LEGAL',
        pageOrientation: 'landscape',
        pageMargins: [36, 36, 36, 36],
        defaultStyle: { fontSize: 10 },
        footer: (currentPage, pageCount) => ({
            text: `${residentName} | ${month} | ${currentPage} / ${pageCount}`,
            alignment: 'right',
            margin: [36, 8, 36, 0],
            fontSize: 8,
        }),
        content,
    };
}
