'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
    PlusOutlined,
    SearchOutlined,
    MedicineBoxOutlined,
    EditOutlined,
    PrinterOutlined,
} from '@ant-design/icons';
import {
    Alert,
    Button,
    Card,
    DatePicker,
    Form,
    Input,
    Layout,
    Modal,
    Select,
    Spin,
    Tabs,
    Typography,
} from 'antd';
import type { DatePickerProps } from 'antd';
import AppSidebar from '../components/AppSidebar';
import { useAdminContext } from '../contexts/AdminContext';
import { getSupabase } from '../lib/supabase';
import { getScheduledMonthFromParts, getUnrecognizedScheduledMonths } from '../lib/mar-date';
import { createScheduledMarDocument, MAR_CODES, type Administration, type Medication } from '../lib/mar-pdf';
import {
    getPrnHour,
    isPrnAdministrationNote,
    isPrnGrid,
    prnAdministrationsForHour,
    prnNotesForDate,
    type PrnAdministrationNote,
    type PrnGrid,
    type PrnMedication,
} from '../lib/prn-records';

const { Content, Header } = Layout;
const { Title, Text } = Typography;

type ResidentRecord = {
    id: string;
    first_name: string;
    last_name: string;
};

const MEDICATION_KEY = 'long-creek-haven-mar-medications';
const ADMINISTRATION_KEY = 'long-creek-haven-mar-administrations';
const PRN_GRID_KEY = 'long-creek-haven-mar-prn-grid';
const PRN_NOTES_KEY = 'long-creek-haven-mar-prn-administration-notes';

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, index) => ({
    value: String(index + 1).padStart(2, '0'),
    label: new Date(2024, index, 15).toLocaleDateString(undefined, { month: 'long' }),
}));

function getResidentName(resident: ResidentRecord) {
    return [resident.first_name, resident.last_name].filter(Boolean).join(' ');
}

function hasStringFields(value: unknown, fields: string[]) {
    return typeof value === 'object' && value !== null &&
        fields.every((field) => field in value && typeof Reflect.get(value, field) === 'string');
}

function isMedication(value: unknown): value is Medication {
    return hasStringFields(value, ['id', 'residentId', 'name', 'strength', 'instructions']);
}

function isAdministration(value: unknown): value is Administration {
    return hasStringFields(value, ['residentId', 'month', 'medicationId', 'code', 'initial']) &&
        typeof value === 'object' && value !== null &&
        Number.isInteger(Reflect.get(value, 'day')) && Reflect.get(value, 'day') >= 1 && Reflect.get(value, 'day') <= 31;
}

function MarTabFields({ doctor, onDoctorChange, children, scheduled = false }: {
    doctor: string;
    onDoctorChange: (value: string) => void;
    children: ReactNode;
    scheduled?: boolean;
}) {
    return (
        <div className={`mar-tab-fields${scheduled ? ' mar-tab-fields-scheduled' : ''}`}>
            <label>
                <span>Primary doctor</span>
                <Input value={doctor} onChange={(event) => onDoctorChange(event.target.value)} placeholder="Doctor name" />
            </label>
            {children}
        </div>
    );
}

function MARPage() {
    const { isAdmin } = useAdminContext();
    const [activeNav, setActiveNav] = useState('mar');
    const [residents, setResidents] = useState<ResidentRecord[]>([]);
    const [residentId, setResidentId] = useState<string>();
    const [query, setQuery] = useState('');
    const [isLoadingResidents, setIsLoadingResidents] = useState(true);
    const [residentError, setResidentError] = useState<string | null>(null);
    const [doctor, setDoctor] = useState('');
    const [scheduledMonth, setScheduledMonth] = useState<string>();
    const [scheduledYear, setScheduledYear] = useState<Exclude<DatePickerProps['value'], unknown[]>>(null);
    const [prnDate, setPrnDate] = useState('');
    const month = scheduledMonth ? getScheduledMonthFromParts(scheduledYear?.format('YYYY') ?? '', scheduledMonth) : null;
    const [medications, setMedications] = useState<Medication[]>([]);
    const [administrations, setAdministrations] = useState<Administration[]>([]);
    const [prnNotes, setPrnNotes] = useState<PrnAdministrationNote[]>([]);
    const [prnNotesReady, setPrnNotesReady] = useState(false);
    const [prnNotesError, setPrnNotesError] = useState<string | null>(null);
    const [prnGrid, setPrnGrid] = useState<PrnGrid>({ medications: [], administrations: [] });
    const [prnGridReady, setPrnGridReady] = useState(false);
    const [prnGridError, setPrnGridError] = useState<string | null>(null);
    const [medicationModalOpen, setMedicationModalOpen] = useState(false);
    const [administrationModalOpen, setAdministrationModalOpen] = useState(false);
    const [scheduledStorageReady, setScheduledStorageReady] = useState(false);
    const [scheduledStorageError, setScheduledStorageError] = useState<string | null>(null);
    const [pdfError, setPdfError] = useState<string | null>(null);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [selectedAdministration, setSelectedAdministration] = useState<{
        medicationId: string;
        day: number;
    }>();
    const [prnMedicationOpen, setPrnMedicationOpen] = useState(false);
    const [editingPrnMedication, setEditingPrnMedication] = useState<PrnMedication | null>(null);
    const [prnSelection, setPrnSelection] = useState<{
        residentId: string;
        medicationId: string;
        medicationName: string;
        date: string;
        hour: number;
    } | null>(null);
    const [prnNoteSelection, setPrnNoteSelection] = useState<Pick<
        PrnAdministrationNote, 'administrationId' | 'residentId' | 'date' | 'time' | 'medication' | 'strength'
    > | null>(null);
    const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
    const [medicationForm] = Form.useForm<Medication>();
    const [administrationForm] = Form.useForm<{ code: string; initial: string }>();
    const [prnMedicationForm] = Form.useForm<Pick<PrnMedication, 'name' | 'strength' | 'instructions'>>();
    const [prnAdministrationForm] = Form.useForm<{ time: string; code: string; initial: string }>();
    const [prnNoteForm] = Form.useForm<Pick<PrnAdministrationNote, 'reason' | 'result' | 'initial'>>();

    useEffect(() => {
        let isCurrent = true;

        const loadResidents = async () => {
            try {
                const { data, error } = await getSupabase()
                    .from('residents')
                    .select('id, first_name, last_name')
                    .order('last_name', { ascending: true })
                    .order('first_name', { ascending: true });

                if (error) throw error;
                if (isCurrent) {
                    setResidents(data ?? []);
                    setResidentId((data ?? [])[0]?.id);
                }
            } catch {
                if (isCurrent) {
                    setResidentError('We could not load the resident directory.');
                }
            } finally {
                if (isCurrent) setIsLoadingResidents(false);
            }
        };

        void loadResidents();

        try {
            const savedMedications = window.localStorage.getItem(MEDICATION_KEY);
            const savedAdministrations = window.localStorage.getItem(ADMINISTRATION_KEY);
            const parsedMedications: unknown = savedMedications ? JSON.parse(savedMedications) : [];
            const parsedAdministrations: unknown = savedAdministrations ? JSON.parse(savedAdministrations) : [];
            if (!Array.isArray(parsedMedications) || !parsedMedications.every(isMedication) ||
                !Array.isArray(parsedAdministrations) || !parsedAdministrations.every(isAdministration)) {
                throw new Error('Invalid scheduled MAR records');
            }
            setMedications(parsedMedications);
            setAdministrations(parsedAdministrations);
            setScheduledStorageReady(true);
        } catch (error) {
            console.error('Could not load scheduled MAR records:', error);
            setScheduledStorageError('Scheduled MAR records could not be loaded. Do not record medication here; contact support.');
        }

        try {
            const savedNotes = window.localStorage.getItem(PRN_NOTES_KEY);
            if (savedNotes) {
                const parsed: unknown = JSON.parse(savedNotes);
                if (!Array.isArray(parsed) || !parsed.every(isPrnAdministrationNote)) throw new Error('Invalid PRN notes');
                setPrnNotes(parsed);
            }
            setPrnNotesReady(true);
        } catch (error) {
            console.error('Could not load PRN notes:', error);
            setPrnNotesError('PRN notes could not be loaded. Contact support.');
        }

        try {
            const savedGrid = window.localStorage.getItem(PRN_GRID_KEY);
            if (savedGrid) {
                const parsed: unknown = JSON.parse(savedGrid);
                if (!isPrnGrid(parsed)) throw new Error('Invalid PRN grid');
                setPrnGrid(parsed);
            }
            setPrnGridReady(true);
        } catch (error) {
            console.error('Could not load PRN administrations:', error);
            setPrnGridError('PRN records could not be loaded. Do not record medication here; contact support.');
        }

        return () => {
            isCurrent = false;
        };
    }, []);

    useEffect(() => {
        if (!scheduledStorageReady) return;
        try {
            window.localStorage.setItem(MEDICATION_KEY, JSON.stringify(medications));
            window.localStorage.setItem(ADMINISTRATION_KEY, JSON.stringify(administrations));
        } catch (error) {
            console.error('Could not save scheduled MAR records:', error);
            setScheduledStorageError('Scheduled MAR records could not be saved. Do not rely on this record; contact support.');
            setScheduledStorageReady(false);
        }
    }, [administrations, medications, scheduledStorageReady]);

    const visibleMedications = useMemo(() => {
        const normalized = query.trim().toLowerCase();
        return medications.filter((medication) =>
            medication.residentId === residentId &&
            [medication.name, medication.strength, medication.instructions]
                .join(' ')
                .toLowerCase()
                .includes(normalized),
        );
    }, [medications, query, residentId]);

    const openMedicationModal = (medication?: Medication) => {
        setEditingMedication(medication ?? null);
        medicationForm.setFieldsValue(
            medication ?? { name: '', strength: '', instructions: '' },
        );
        setMedicationModalOpen(true);
    };

    const saveMedication = (values: Medication) => {
        if (!residentId || !scheduledStorageReady) return;
        if (editingMedication) {
            setMedications((current) =>
                current.map((medication) =>
                    medication.id === editingMedication.id
                        ? { ...editingMedication, ...values }
                        : medication,
                ),
            );
        } else {
            setMedications((current) => [
                ...current,
                { ...values, id: `${Date.now()}-${values.name}`, residentId },
            ]);
        }
        setMedicationModalOpen(false);
        setEditingMedication(null);
        medicationForm.resetFields();
    };

    const openAdministrationModal = (medicationId: string, day: number) => {
        const existing = administrations.find(
            (entry) =>
                entry.residentId === residentId &&
                entry.month === month &&
                entry.medicationId === medicationId &&
                entry.day === day,
        );
        setSelectedAdministration({ medicationId, day });
        administrationForm.setFieldsValue({
            code: existing?.code ?? 'TM',
            initial: existing?.initial ?? '',
        });
        setAdministrationModalOpen(true);
    };

    const saveAdministration = (values: { code: string; initial: string }) => {
        if (!selectedAdministration || !residentId || !month || !scheduledStorageReady) return;
        setAdministrations((current) => [
            ...current.filter(
                (entry) =>
                    entry.residentId !== residentId ||
                    entry.month !== month ||
                    entry.medicationId !== selectedAdministration.medicationId ||
                    entry.day !== selectedAdministration.day,
            ),
            {
                ...selectedAdministration,
                ...values,
                residentId,
                month,
            },
        ]);
        setAdministrationModalOpen(false);
        setSelectedAdministration(undefined);
        administrationForm.resetFields();
    };

    const savePrnGrid = (next: PrnGrid) => {
        try {
            window.localStorage.setItem(PRN_GRID_KEY, JSON.stringify(next));
            setPrnGrid(next);
            return true;
        } catch (error) {
            console.error('Could not save PRN records:', error);
            setPrnGridError('PRN records could not be saved. Do not rely on this record; contact support.');
            setPrnGridReady(false);
            return false;
        }
    };

    const savePrnMedication = (values: Pick<PrnMedication, 'name' | 'strength' | 'instructions'>) => {
        if (!isAdmin || !residentId || !prnGridReady) return;
        const medications = editingPrnMedication
            ? prnGrid.medications.map((medication) => medication.id === editingPrnMedication.id
                ? { ...medication, ...values }
                : medication)
            : [...prnGrid.medications, { ...values, id: crypto.randomUUID(), residentId }];
        if (savePrnGrid({ ...prnGrid, medications })) {
            setPrnMedicationOpen(false);
            setEditingPrnMedication(null);
            prnMedicationForm.resetFields();
        }
    };

    const savePrnAdministration = (values: { time: string; code: string; initial: string }) => {
        if (!prnSelection || !prnGridReady || getPrnHour(values.time) !== prnSelection.hour) return;
        const { residentId: selectedResidentId, medicationId, date } = prnSelection;
        const administration = {
            ...values,
            id: crypto.randomUUID(),
            residentId: selectedResidentId,
            medicationId,
            date,
        };
        if (savePrnGrid({ ...prnGrid, administrations: [...prnGrid.administrations, administration] })) {
            setPrnSelection(null);
            prnAdministrationForm.resetFields();
        }
    };

    const savePrnNote = (values: Pick<PrnAdministrationNote, 'reason' | 'result' | 'initial'>) => {
        if (!prnNoteSelection || !prnNotesReady) return;
        try {
            const savedNotes = window.localStorage.getItem(PRN_NOTES_KEY);
            const current: unknown = savedNotes ? JSON.parse(savedNotes) : [];
            if (!Array.isArray(current) || !current.every(isPrnAdministrationNote)) throw new Error('Invalid PRN notes');
            const next = [...current, { ...prnNoteSelection, ...values, id: crypto.randomUUID() }];
            window.localStorage.setItem(PRN_NOTES_KEY, JSON.stringify(next));
            setPrnNotes(next);
            setPrnNoteSelection(null);
            prnNoteForm.resetFields();
        } catch (error) {
            console.error('Could not save PRN note:', error);
            setPrnNotesError('PRN note could not be saved. Do not rely on this record; contact support.');
            setPrnNotesReady(false);
        }
    };

    const selectedResident = residents.find((resident) => resident.id === residentId);
    const monthName = month ?? 'Select a month and year';
    const dayCount = 31;
    const prnMedications = prnGrid.medications.filter((medication) =>
        medication.residentId === residentId &&
        [medication.name, medication.strength, medication.instructions].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
    );
    const visiblePrnNotes = residentId && prnDate ? prnNotesForDate(prnNotes, residentId, prnDate) : [];
    const unrecognizedMonths = useMemo(() => getUnrecognizedScheduledMonths(
        administrations.filter((entry) => entry.residentId === residentId).map((entry) => entry.month),
    ), [administrations, residentId]);
    const noteAdministration = prnGrid.administrations.find((entry) =>
        entry.id === prnNoteSelection?.administrationId && entry.residentId === prnNoteSelection.residentId,
    );

    const printScheduledMar = async () => {
        if (!selectedResident || !month || !scheduledStorageReady) return;
        setPdfError(null);
        setPdfLoading(true);
        try {
            const [{ default: pdfMake }, { default: fonts }] = await Promise.all([
                import('pdfmake/build/pdfmake'),
                import('pdfmake/build/vfs_fonts'),
            ]);
            const definition = createScheduledMarDocument({
                residentId: selectedResident.id,
                residentName: getResidentName(selectedResident),
                month,
                doctor,
                medications,
                administrations,
            });
            const stream = pdfMake.createPdf(definition, undefined, undefined, fonts).getStream();
            const blob = await new Promise<Blob>((resolve, reject) => {
                const chunks: Uint8Array<ArrayBuffer>[] = [];
                stream.on('data', (chunk: Uint8Array) => chunks.push(Uint8Array.from(chunk)));
                stream.on('error', reject);
                stream.on('end', () => resolve(new Blob(chunks, { type: 'application/pdf' })));
                stream.end();
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'scheduled-mar.pdf';
            link.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
        } catch (error) {
            console.error('Could not generate scheduled MAR PDF:', error);
            setPdfError('The scheduled MAR PDF could not be generated. Please try again.');
        } finally {
            setPdfLoading(false);
        }
    };

    return (
        <Layout className="app-shell">
            <AppSidebar activeKey={activeNav} onSelect={setActiveNav} />
            <Layout className="workspace">
                <Header className="topbar">
                    <div>
                        <Title level={2}>Medication Administration Record</Title>
                    </div>
                    <div className="top-actions">
                        <Input
                            allowClear
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search medications"
                            prefix={<SearchOutlined />}
                            className="resident-search"
                        />
                    </div>
                </Header>

                <Content className="dashboard mar-page">
                    {residentError && (
                        <Alert
                            className="mar-load-error"
                            type="error"
                            showIcon
                            title="Resident directory unavailable"
                            description={residentError}
                        />
                    )}

                    <Card className="mar-card" variant="borderless">
                        <div className="mar-header-fields">
                            <label>
                                <span>Resident name</span>
                                <Select
                                    loading={isLoadingResidents}
                                    value={residentId}
                                    onChange={setResidentId}
                                    options={residents.map((resident) => ({
                                        value: resident.id,
                                        label: getResidentName(resident),
                                    }))}
                                    placeholder="Select resident"
                                />
                            </label>
                        </div>

                        <Tabs
                            items={[
                                {
                                    key: 'mar',
                                    label: 'Scheduled',
                                    children: (
                                        <div>
                                            <div className="mar-toolbar">
                                                <div>
                                                    <strong>
                                                        {selectedResident
                                                            ? getResidentName(selectedResident)
                                                            : 'No resident selected'}
                                                    </strong>
                                                    <Text>{monthName}</Text>
                                                </div>
                                                <div className="mar-toolbar-actions">
                                                    <Button
                                                        icon={<PrinterOutlined />}
                                                        disabled={!selectedResident || !month || !scheduledStorageReady}
                                                        loading={pdfLoading}
                                                        title="Downloads all scheduled medications, including those hidden by search"
                                                        onClick={() => void printScheduledMar()}
                                                    >
                                                        Print MAR
                                                    </Button>
                                                    {isAdmin && (
                                                        <Button
                                                            type="primary"
                                                            icon={<PlusOutlined />}
                                                            disabled={!residentId || !scheduledStorageReady}
                                                            onClick={() => openMedicationModal()}
                                                        >
                                                            Add medication
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>

                                            <MarTabFields doctor={doctor} onDoctorChange={setDoctor} scheduled>
                                                <label>
                                                    <span>Month</span>
                                                    <Select
                                                        value={scheduledMonth}
                                                        onChange={setScheduledMonth}
                                                        options={MONTH_OPTIONS}
                                                        placeholder="Select month"
                                                        allowClear
                                                    />
                                                </label>
                                                <label>
                                                    <span>Year</span>
                                                    <DatePicker
                                                        picker="year"
                                                        value={scheduledYear}
                                                        onChange={setScheduledYear}
                                                        disabledDate={(date) => date.year() < 1 || date.year() > 9999}
                                                        placeholder="Select year"
                                                    />
                                                </label>
                                            </MarTabFields>
                                            {scheduledStorageError && (
                                                <Alert type="error" showIcon title="Scheduled MAR storage error" description={scheduledStorageError} />
                                            )}
                                            {pdfError && (
                                                <Alert type="error" showIcon title="PDF export failed" description={pdfError} />
                                            )}
                                            {unrecognizedMonths.length > 0 && (
                                                <Alert
                                                    type="warning"
                                                    showIcon
                                                    title="Some older records need review"
                                                    description={`These saved month labels cannot be matched to the month and year selectors: ${unrecognizedMonths.map((label) => label || '(empty)').join(', ')}. The records have not been deleted.`}
                                                />
                                            )}
                                            {isLoadingResidents ? (
                                                <div className="empty-state">
                                                    <Spin />
                                                    <div>Loading MAR…</div>
                                                </div>
                                            ) : !scheduledStorageReady ? null : !month ? (
                                                <div className="empty-state">Select a month and year to view scheduled records.</div>
                                            ) : (
                                                <div className="mar-grid-scroll">
                                                    <div className="mar-grid">
                                                        <div className="mar-medication-header">Medication</div>
                                                        {Array.from({ length: dayCount }, (_, index) => (
                                                            <div className="mar-day-header" key={index}>
                                                                {index + 1}
                                                            </div>
                                                        ))}

                                                        {visibleMedications.map((medication) => (
                                                            <div className="mar-row" key={medication.id}>
                                                                <div className="mar-medication">
                                                                    <strong>{medication.name}</strong>
                                                                    <span>{medication.strength}</span>
                                                                    <small>{medication.instructions}</small>
                                                                    {isAdmin && (
                                                                        <Button
                                                                            type="text"
                                                                            size="small"
                                                                            icon={<EditOutlined />}
                                                                            aria-label={`Edit ${medication.name}`}
                                                                            onClick={() => openMedicationModal(medication)}
                                                                        />
                                                                    )}
                                                                </div>
                                                                {Array.from({ length: dayCount }, (_, index) => {
                                                                    const day = index + 1;
                                                                    const administration = administrations.find(
                                                                        (entry) =>
                                                                            entry.residentId === residentId &&
                                                                            entry.month === month &&
                                                                            entry.medicationId === medication.id &&
                                                                            entry.day === day,
                                                                    );
                                                                    return (
                                                                        <button
                                                                            type="button"
                                                                            className={`mar-cell ${administration ? 'has-entry' : ''}`}
                                                                            key={day}
                                                                            onClick={() =>
                                                                                openAdministrationModal(medication.id, day)
                                                                            }
                                                                            title={
                                                                                administration
                                                                                    ? `${administration.code} — ${administration.initial}`
                                                                                    : `Add administration for day ${day}`
                                                                            }
                                                                        >
                                                                            {administration ? (
                                                                                <>
                                                                                    <strong>{administration.code}</strong>
                                                                                    <span>{administration.initial}</span>
                                                                                </>
                                                                            ) : (
                                                                                <span aria-hidden="true">·</span>
                                                                            )}
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                        ))}

                                                        {!isLoadingResidents && visibleMedications.length === 0 && (
                                                            <div className="mar-empty">
                                                                <MedicineBoxOutlined />
                                                                <div>
                                                                    {medications.length === 0
                                                                        ? 'No medications have been added.'
                                                                        : 'No medications match your search.'}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="mar-code-legend">
                                                {MAR_CODES.map(([code, label]) => (
                                                    <span key={code}>
                                                        <strong>{code}</strong> = {label}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    ),
                                },
                                {
                                    key: 'prn',
                                    label: 'PRN',
                                    children: (
                                        <div className="mar-prn">
                                            <div className="mar-prn-toolbar">
                                                <div>
                                                    <strong>PRN medications</strong>
                                                    <Text>Select a date, then an hour to record an administration.</Text>
                                                </div>
                                                {isAdmin && (
                                                    <Button
                                                        type="primary"
                                                        icon={<PlusOutlined />}
                                                        disabled={!residentId || !prnGridReady}
                                                        onClick={() => {
                                                            setEditingPrnMedication(null);
                                                            prnMedicationForm.resetFields();
                                                            setPrnMedicationOpen(true);
                                                        }}
                                                    >
                                                        Add PRN medication
                                                    </Button>
                                                )}
                                            </div>
                                            <MarTabFields doctor={doctor} onDoctorChange={setDoctor}>
                                                <label>
                                                    <span>Administration date</span>
                                                    <Input type="date" value={prnDate} onChange={(event) => setPrnDate(event.target.value)} />
                                                </label>
                                            </MarTabFields>
                                            {prnGridError && (
                                                <Alert type="error" showIcon title="PRN storage error" description={prnGridError} />
                                            )}
                                            {!residentId ? (
                                                <div className="empty-state">Select a resident to view PRN medications.</div>
                                            ) : !prnGridReady ? null : prnMedications.length === 0 ? (
                                                <div className="empty-state">No PRN medications found for this resident.</div>
                                            ) : (
                                            <div className="mar-prn-scroll">
                                                <table className="mar-prn-table">
                                                    <thead>
                                                        <tr>
                                                            <th scope="col">Medication / strength</th>
                                                            {Array.from({ length: 24 }, (_, hour) => (
                                                                <th scope="col" key={hour}>
                                                                    {String(hour).padStart(2, '0')}:00
                                                                </th>
                                                            ))}
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {prnMedications.map((medication) => (
                                                            <tr key={medication.id}>
                                                                <th scope="row">
                                                                    <strong>{medication.name}</strong>
                                                                    <div>{medication.strength}</div>
                                                                    <div>{medication.instructions}</div>
                                                                    {isAdmin && (
                                                                        <Button
                                                                            type="text"
                                                                            size="small"
                                                                            icon={<EditOutlined />}
                                                                            aria-label={`Edit PRN ${medication.name}`}
                                                                            onClick={() => {
                                                                                setEditingPrnMedication(medication);
                                                                                prnMedicationForm.setFieldsValue(medication);
                                                                                setPrnMedicationOpen(true);
                                                                            }}
                                                                        />
                                                                    )}
                                                                </th>
                                                                {Array.from({ length: 24 }, (_, hour) => {
                                                                    const entries = prnAdministrationsForHour(prnGrid.administrations, residentId, medication.id, prnDate, hour);
                                                                    return (
                                                                        <td key={hour}>
                                                                            {entries.map((entry) => (
                                                                                <div className="mar-prn-entry" key={entry.id}>
                                                                                    <strong>{entry.time}</strong>
                                                                                    <div>{entry.code}</div>
                                                                                    <div>{entry.initial}</div>
                                                                                    <Button
                                                                                        type="link"
                                                                                        size="small"
                                                                                        className="mar-prn-note-button"
                                                                                        disabled={!prnNotesReady}
                                                                                        aria-label={`Add note for ${medication.name} at ${entry.time}, ${entry.code}, ${entry.initial}`}
                                                                                        onClick={() => {
                                                                                            prnNoteForm.resetFields();
                                                                                            setPrnNoteSelection({
                                                                                                administrationId: entry.id,
                                                                                                residentId: entry.residentId,
                                                                                                date: entry.date,
                                                                                                time: entry.time,
                                                                                                medication: medication.name,
                                                                                                strength: medication.strength,
                                                                                            });
                                                                                        }}
                                                                                    >
                                                                                        Add note
                                                                                    </Button>
                                                                                </div>
                                                                            ))}
                                                                            <button
                                                                                type="button"
                                                                                className="mar-prn-add"
                                                                                disabled={!prnDate}
                                                                                aria-label={`Record ${medication.name} at ${String(hour).padStart(2, '0')}:00`}
                                                                                onClick={() => {
                                                                                    prnAdministrationForm.resetFields();
                                                                                    setPrnSelection({
                                                                                        residentId,
                                                                                        medicationId: medication.id,
                                                                                        medicationName: medication.name,
                                                                                        date: prnDate,
                                                                                        hour,
                                                                                    });
                                                                                }}
                                                                            >
                                                                                <PlusOutlined />
                                                                            </button>
                                                                        </td>
                                                                    );
                                                                })}
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                            )}
                                            <div className="mar-code-legend">
                                                {MAR_CODES.map(([code, label]) => (
                                                    <span key={code}><strong>{code}</strong> = {label}</span>
                                                ))}
                                            </div>
                                            <section className="mar-prn-notes" aria-labelledby="prn-notes-title">
                                                <Title level={4} id="prn-notes-title">PRN notes</Title>
                                                <Text>Select “Add note” on a recorded administration above.</Text>
                                                {prnNotesError && (
                                                    <Alert type="error" showIcon title="PRN notes unavailable" description={prnNotesError} />
                                                )}
                                                {!prnDate ? (
                                                    <p>Select a date to view notes.</p>
                                                ) : !residentId ? (
                                                    <p>Select a resident to view notes.</p>
                                                ) : !prnNotesReady ? null : visiblePrnNotes.length === 0 ? (
                                                    <p>No notes for this resident and date.</p>
                                                ) : visiblePrnNotes.map((note) => {
                                                    const administration = prnGrid.administrations.find((entry) =>
                                                        entry.id === note.administrationId && entry.residentId === note.residentId,
                                                    );
                                                    return (
                                                        <div className="mar-prn-note" key={note.id}>
                                                            <strong>{note.time} — {note.medication} ({note.strength})</strong>
                                                            <div>Administration: {administration ? `${administration.code} — ${administration.initial}` : 'Unavailable'}</div>
                                                            <div>Reason: {note.reason}</div>
                                                            <div>Result: {note.result}</div>
                                                            <div>Note initial: {note.initial}</div>
                                                        </div>
                                                    );
                                                })}
                                            </section>
                                        </div>
                                    ),
                                },
                            ]}
                        />
                    </Card>
                </Content>
            </Layout>

            <Modal
                title="Add PRN note"
                open={prnNoteSelection !== null}
                onCancel={() => setPrnNoteSelection(null)}
                onOk={() => void prnNoteForm.submit()}
                okText="Save note"
                okButtonProps={{ disabled: !prnNotesReady }}
                destroyOnHidden
            >
                {prnNoteSelection && (
                    <p>
                        {prnNoteSelection.medication} ({prnNoteSelection.strength}) · {prnNoteSelection.date} · {prnNoteSelection.time}
                        {noteAdministration && <> · {noteAdministration.code} · {noteAdministration.initial}</>}
                    </p>
                )}
                {prnNotesError && (
                    <Alert type="error" showIcon title="PRN note not saved" description={prnNotesError} />
                )}
                <Form form={prnNoteForm} layout="vertical" onFinish={savePrnNote}>
                    <Form.Item label="Reason" name="reason" rules={[{ required: true, whitespace: true, message: 'Enter the reason.' }]}>
                        <Input.TextArea rows={3} />
                    </Form.Item>
                    <Form.Item label="Result" name="result" rules={[{ required: true, whitespace: true, message: 'Enter the result.' }]}>
                        <Input.TextArea rows={3} />
                    </Form.Item>
                    <Form.Item label="Initial" name="initial" rules={[{ required: true, whitespace: true, message: 'Enter your initials.' }]}>
                        <Input maxLength={8} placeholder="Initials" />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title={editingMedication ? 'Edit medication' : 'Add medication'}
                open={medicationModalOpen}
                onCancel={() => setMedicationModalOpen(false)}
                onOk={() => void medicationForm.submit()}
                okText={editingMedication ? 'Save changes' : 'Add medication'}
                destroyOnHidden
            >
                <Form
                    form={medicationForm}
                    layout="vertical"
                    onFinish={saveMedication}
                >
                    <Form.Item
                        label="Medication name"
                        name="name"
                        rules={[{ required: true, message: 'Enter a medication name.' }]}
                    >
                        <Input placeholder="Medication name" />
                    </Form.Item>
                    <Form.Item
                        label="Strength / quantity"
                        name="strength"
                        rules={[{ required: true, message: 'Enter the strength or quantity.' }]}
                    >
                        <Input placeholder="Example: 10 mg" />
                    </Form.Item>
                    <Form.Item
                        label="Instructions"
                        name="instructions"
                        rules={[{ required: true, message: 'Enter administration instructions.' }]}
                    >
                        <Input.TextArea
                            rows={3}
                            placeholder="Example: 1 tablet by mouth twice daily"
                        />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="Record administration"
                open={administrationModalOpen}
                onCancel={() => setAdministrationModalOpen(false)}
                onOk={() => void administrationForm.submit()}
                okText="Save"
                destroyOnHidden
            >
                <Form
                    form={administrationForm}
                    layout="vertical"
                    onFinish={saveAdministration}
                >
                    <Form.Item
                        label="MAR code"
                        name="code"
                        rules={[{ required: true, message: 'Select a MAR code.' }]}
                    >
                        <Select
                            options={MAR_CODES.map(([code, label]) => ({
                                value: code,
                                label: `${code} — ${label}`,
                            }))}
                        />
                    </Form.Item>
                    <Form.Item
                        label="Initial"
                        name="initial"
                        rules={[{ required: true, message: 'Enter your initials.' }]}
                    >
                        <Input maxLength={8} placeholder="Initials" />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title={editingPrnMedication ? 'Edit PRN medication' : 'Add PRN medication'}
                open={prnMedicationOpen}
                onCancel={() => setPrnMedicationOpen(false)}
                onOk={() => void prnMedicationForm.submit()}
                okText={editingPrnMedication ? 'Save changes' : 'Add medication'}
                destroyOnHidden
            >
                <Form
                    form={prnMedicationForm}
                    layout="vertical"
                    onFinish={savePrnMedication}
                >
                    <Form.Item label="Medication name" name="name" rules={[{ required: true, whitespace: true, message: 'Enter a medication name.' }]}>
                        <Input placeholder="Medication name" />
                    </Form.Item>
                    <Form.Item label="Strength / quantity" name="strength" rules={[{ required: true, whitespace: true, message: 'Enter the strength or quantity.' }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item label="Instructions" name="instructions" rules={[{ required: true, whitespace: true, message: 'Enter administration instructions.' }]}>
                        <Input.TextArea rows={3} />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="Record PRN administration"
                open={prnSelection !== null}
                onCancel={() => setPrnSelection(null)}
                onOk={() => void prnAdministrationForm.submit()}
                okText="Save"
                destroyOnHidden
            >
                {prnSelection && (
                    <p>{prnSelection.medicationName} · {prnSelection.date} · {String(prnSelection.hour).padStart(2, '0')}:00–{String(prnSelection.hour).padStart(2, '0')}:59</p>
                )}
                <Form form={prnAdministrationForm} layout="vertical" onFinish={savePrnAdministration}>
                    <Form.Item
                        label="Exact administration time"
                        name="time"
                        rules={[
                            { required: true, message: 'Enter the exact time.' },
                            {
                                validator: (_, value: string) =>
                                    !value || getPrnHour(value) === prnSelection?.hour
                                        ? Promise.resolve()
                                        : Promise.reject(new Error('Choose a time within the selected hour.')),
                            },
                        ]}
                    >
                        <Input type="time" />
                    </Form.Item>
                    <Form.Item label="MAR code" name="code" rules={[{ required: true, message: 'Select a MAR code.' }]}>
                        <Select options={MAR_CODES.map(([code, label]) => ({ value: code, label: `${code} — ${label}` }))} />
                    </Form.Item>
                    <Form.Item label="Initial" name="initial" rules={[{ required: true, whitespace: true, message: 'Enter your initials.' }]}>
                        <Input maxLength={8} placeholder="Initials" />
                    </Form.Item>
                </Form>
            </Modal>
        </Layout>
    );
}

export default MARPage;
