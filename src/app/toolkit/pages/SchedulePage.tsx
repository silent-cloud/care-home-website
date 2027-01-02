'use client';

import { useEffect, useMemo, useState } from 'react';
import {
    CalendarOutlined,
    DeleteOutlined,
    EditOutlined,
    LeftOutlined,
    PlusOutlined,
    RightOutlined,
    SearchOutlined,
} from '@ant-design/icons';
import {
    Alert,
    Avatar,
    Button,
    Card,
    Form,
    Input,
    Layout,
    Modal,
    Popconfirm,
    Select,
    Spin,
    Typography,
} from 'antd';
import AppSidebar from '../components/AppSidebar';
import { useAdminContext } from '../contexts/AdminContext';
import type { Database } from '../lib/database.types';
import { getSupabase } from '../lib/supabase';

const { Content, Header } = Layout;
const { Title, Text } = Typography;

type EmployeeRecord = Database['public']['Tables']['employees']['Row'];

type Shift = {
    id: string;
    employeeId: string;
    date: string;
    start: string;
    end: string;
    role: string;
};

type ShiftFormValues = {
    employeeId: string;
    date: string;
    start: string;
    end: string;
    role: string;
};

const STORAGE_KEY = 'long-creek-haven-schedule';

function toDateKey(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function startOfWeek(date: Date) {
    const result = new Date(date);
    const day = result.getDay();
    result.setDate(result.getDate() - (day === 0 ? 6 : day - 1));
    result.setHours(0, 0, 0, 0);
    return result;
}

function addDays(date: Date, amount: number) {
    const result = new Date(date);
    result.setDate(result.getDate() + amount);
    return result;
}

function getEmployeeName(employee: EmployeeRecord) {
    return [employee.first_name, employee.last_name].filter(Boolean).join(' ') ||
        employee.email ||
        'Unnamed employee';
}

function getInitials(employee: EmployeeRecord) {
    return [employee.first_name?.[0], employee.last_name?.[0]]
        .filter(Boolean)
        .join('')
        .toUpperCase() ||
        employee.email?.[0]?.toUpperCase() ||
        'E';
}

function SchedulePage() {
    const { isAdmin } = useAdminContext();
    const [activeNav, setActiveNav] = useState('schedule');
    const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
    const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
    const [shifts, setShifts] = useState<Shift[]>([]);
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [isScheduleReady, setIsScheduleReady] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingShift, setEditingShift] = useState<Shift | null>(null);
    const [form] = Form.useForm<ShiftFormValues>();

    useEffect(() => {
        let isCurrent = true;
        let savedShifts: Shift[] | null = null;

        try {
            const saved = window.localStorage.getItem(STORAGE_KEY);
            if (saved) savedShifts = JSON.parse(saved) as Shift[];
        } catch {
            window.localStorage.removeItem(STORAGE_KEY);
        }

        const loadEmployees = async () => {
            try {
                const { data, error } = await getSupabase()
                    .from('employees')
                    .select('user_id, first_name, last_name, email, job_title, is_active, created_at')
                    .eq('is_active', true)
                    .order('last_name', { ascending: true })
                    .order('first_name', { ascending: true });

                if (error) throw error;
                if (isCurrent) {
                    const directory = data ?? [];
                    setEmployees(directory);

                    if (savedShifts) {
                        setShifts(savedShifts);
                    } else if (directory.length > 0) {
                        const seedStart = startOfWeek(new Date());
                        const seeded = directory.slice(0, 6).flatMap((employee, employeeIndex) =>
                            [0, 2, 4].filter((dayIndex) =>
                                (employeeIndex + dayIndex) % 3 !== 1,
                            ).map((dayIndex) => ({
                                id: `sample-${employee.user_id}-${dayIndex}`,
                                employeeId: employee.user_id,
                                date: toDateKey(addDays(seedStart, dayIndex)),
                                start: employeeIndex % 2 === 0 ? '07:00' : '15:00',
                                end: employeeIndex % 2 === 0 ? '15:00' : '23:00',
                                role: employee.job_title || 'Caregiver',
                            })),
                        );
                        setShifts(seeded);
                    }
                    setIsScheduleReady(true);
                }
            } catch {
                if (isCurrent) {
                    setLoadError('We could not load the employee directory.');
                    if (savedShifts) setShifts(savedShifts);
                    setIsScheduleReady(true);
                }
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        };

        void loadEmployees();
        return () => {
            isCurrent = false;
        };
    }, []);

    useEffect(() => {
        if (isScheduleReady) {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(shifts));
        }
    }, [isScheduleReady, shifts]);

    const days = useMemo(
        () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
        [weekStart],
    );

    const visibleEmployees = useMemo(() => {
        const normalized = query.trim().toLowerCase();
        return employees.filter((employee) =>
            getEmployeeName(employee).toLowerCase().includes(normalized),
        );
    }, [employees, query]);

    const openCreateModal = (date = toDateKey(weekStart)) => {
        setEditingShift(null);
        form.setFieldsValue({
            employeeId: visibleEmployees[0]?.user_id,
            date,
            start: '08:00',
            end: '16:00',
            role: 'Caregiver',
        });
        setIsModalOpen(true);
    };

    const openEditModal = (shift: Shift) => {
        setEditingShift(shift);
        form.setFieldsValue({
            employeeId: shift.employeeId,
            date: shift.date,
            start: shift.start,
            end: shift.end,
            role: shift.role,
        });
        setIsModalOpen(true);
    };

    const saveShift = (values: ShiftFormValues) => {
        if (editingShift) {
            setShifts((current) =>
                current.map((shift) =>
                    shift.id === editingShift.id ? { ...shift, ...values } : shift,
                ),
            );
        } else {
            setShifts((current) => [
                ...current,
                {
                    id: `${Date.now()}-${values.employeeId}-${values.date}`,
                    ...values,
                },
            ]);
        }
        setIsModalOpen(false);
        setEditingShift(null);
        form.resetFields();
    };

    const deleteShift = (shiftId: string) => {
        setShifts((current) => current.filter((shift) => shift.id !== shiftId));
    };

    const weekLabel = `${days[0].toLocaleDateString(undefined, { month: 'long', day: 'numeric' })} – ${days[6].toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}`;
    const todayKey = toDateKey(new Date());

    return (
        <Layout className="app-shell">
            <AppSidebar activeKey={activeNav} onSelect={setActiveNav} />
            <Layout className="workspace">
                <Header className="topbar">
                    <div>
                        <Title level={2}>Schedule</Title>
                    </div>
                    <div className="top-actions">
                        <Input
                            allowClear
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search employees"
                            prefix={<SearchOutlined />}
                            className="resident-search"
                        />
                    </div>
                </Header>

                <Content className="dashboard schedule-page">
                    {loadError && (
                        <Alert
                            className="schedule-load-error"
                            type="error"
                            showIcon
                            title="Employee directory unavailable"
                            description={loadError}
                        />
                    )}

                    <Card className="schedule-board-card" variant="borderless">
                        <div className="schedule-toolbar">
                            <div className="schedule-week-navigation">
                                <Button
                                    icon={<LeftOutlined />}
                                    aria-label="Previous week"
                                    onClick={() => setWeekStart((date) => addDays(date, -7))}
                                />
                                <Button
                                    onClick={() => setWeekStart(startOfWeek(new Date()))}
                                >
                                    Today
                                </Button>
                                <Button
                                    icon={<RightOutlined />}
                                    aria-label="Next week"
                                    onClick={() => setWeekStart((date) => addDays(date, 7))}
                                />
                            </div>
                            <div className="schedule-week-label">
                                <CalendarOutlined />
                                <strong>{weekLabel}</strong>
                            </div>
                            {isAdmin && (
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={() => openCreateModal()}
                                >
                                    Add shift
                                </Button>
                            )}
                        </div>

                        {isLoading ? (
                            <div className="empty-state">
                                <Spin />
                                <div>Loading schedule…</div>
                            </div>
                        ) : (
                            <div className="schedule-board-scroll">
                                <div className="schedule-board">
                                    <div className="schedule-corner">Employee</div>
                                    {days.map((day) => {
                                        const dateKey = toDateKey(day);
                                        return (
                                            <button
                                                type="button"
                                                className={`schedule-day-header ${dateKey === todayKey ? 'is-today' : ''}`}
                                                key={dateKey}
                                                onClick={() =>
                                                    isAdmin && openCreateModal(dateKey)
                                                }
                                                disabled={!isAdmin}
                                            >
                                                <span>
                                                    {day.toLocaleDateString(undefined, { weekday: 'short' })}
                                                </span>
                                                <strong>{day.getDate()}</strong>
                                            </button>
                                        );
                                    })}

                                    {visibleEmployees.map((employee) => (
                                        <div className="schedule-row" key={employee.user_id}>
                                            <div className="schedule-employee">
                                                <Avatar>{getInitials(employee)}</Avatar>
                                                <div>
                                                    <strong>{getEmployeeName(employee)}</strong>
                                                    <Text>{employee.job_title || 'Care team member'}</Text>
                                                </div>
                                            </div>
                                            {days.map((day) => {
                                                const dateKey = toDateKey(day);
                                                const dayShifts = shifts.filter(
                                                    (shift) =>
                                                        shift.employeeId === employee.user_id &&
                                                        shift.date === dateKey,
                                                );
                                                return (
                                                    <div
                                                        className={`schedule-cell ${dateKey === todayKey ? 'is-today' : ''}`}
                                                        key={dateKey}
                                                    >
                                                        {dayShifts.map((shift) => (
                                                            <div className="schedule-shift" key={shift.id}>
                                                                <strong>{shift.start} – {shift.end}</strong>
                                                                <span>{shift.role}</span>
                                                                {isAdmin && (
                                                                    <div className="schedule-shift-actions">
                                                                        <Button
                                                                            type="text"
                                                                            size="small"
                                                                            aria-label="Edit shift"
                                                                            icon={<EditOutlined />}
                                                                            onClick={() => openEditModal(shift)}
                                                                        />
                                                                        <Popconfirm
                                                                            title="Delete this shift?"
                                                                            okText="Delete"
                                                                            okButtonProps={{ danger: true }}
                                                                            onConfirm={() => deleteShift(shift.id)}
                                                                        >
                                                                            <Button
                                                                                type="text"
                                                                                size="small"
                                                                                aria-label="Delete shift"
                                                                                icon={<DeleteOutlined />}
                                                                            />
                                                                        </Popconfirm>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                        {dayShifts.length === 0 && isAdmin && (
                                                            <button
                                                                type="button"
                                                                className="schedule-add-cell"
                                                                aria-label={`Add shift for ${getEmployeeName(employee)} on ${dateKey}`}
                                                                onClick={() => {
                                                                    form.setFieldsValue({
                                                                        employeeId: employee.user_id,
                                                                        date: dateKey,
                                                                        start: '08:00',
                                                                        end: '16:00',
                                                                        role: 'Caregiver',
                                                                    });
                                                                    setEditingShift(null);
                                                                    setIsModalOpen(true);
                                                                }}
                                                            >
                                                                <PlusOutlined />
                                                            </button>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ))}

                                    {!isLoading && visibleEmployees.length === 0 && (
                                        <div className="schedule-empty">
                                            No employees match your search.
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </Card>
                </Content>
            </Layout>

            <Modal
                title={editingShift ? 'Edit shift' : 'Add shift'}
                open={isModalOpen}
                onCancel={() => {
                    setIsModalOpen(false);
                    setEditingShift(null);
                }}
                onOk={() => void form.submit()}
                okText={editingShift ? 'Save changes' : 'Add shift'}
                destroyOnHidden
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={saveShift}
                >
                    <Form.Item
                        label="Employee"
                        name="employeeId"
                        rules={[{ required: true, message: 'Select an employee.' }]}
                    >
                        <Select
                            placeholder="Select employee"
                            options={employees.map((employee) => ({
                                value: employee.user_id,
                                label: getEmployeeName(employee),
                            }))}
                        />
                    </Form.Item>
                    <Form.Item
                        label="Date"
                        name="date"
                        rules={[{ required: true, message: 'Choose a date.' }]}
                    >
                        <input type="date" className="schedule-native-input" />
                    </Form.Item>
                    <div className="schedule-time-fields">
                        <Form.Item
                            label="Start"
                            name="start"
                            rules={[{ required: true, message: 'Choose a start time.' }]}
                        >
                            <input type="time" className="schedule-native-input" />
                        </Form.Item>
                        <Form.Item
                            label="End"
                            name="end"
                            rules={[{ required: true, message: 'Choose an end time.' }]}
                        >
                            <input type="time" className="schedule-native-input" />
                        </Form.Item>
                    </div>
                    <Form.Item
                        label="Role"
                        name="role"
                        rules={[{ required: true, message: 'Enter a role.' }]}
                    >
                        <Input placeholder="Caregiver" />
                    </Form.Item>
                </Form>
            </Modal>
        </Layout>
    );
}

export default SchedulePage;
