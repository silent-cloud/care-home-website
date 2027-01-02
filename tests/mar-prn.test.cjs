const test = require('node:test');
const assert = require('node:assert/strict');
const {
    getPrnHour,
    isPrnAdministrationNote,
    isPrnGrid,
    isPrnNote,
    prnAdministrationsForHour,
    prnNotesForDate,
} = require('../src/app/toolkit/lib/prn-records.ts');

const note = {
    id: 'one',
    residentId: 'resident-a',
    date: '2027-01-01',
    time: '23:59',
    medication: 'Medication A',
    strength: '10 mg',
    reason: 'Reason',
    result: 'Result',
    initial: 'AB',
};

test('accepts existing PRN notes and rejects malformed stored records', () => {
    assert.equal(isPrnNote(note), true);
    assert.equal(isPrnNote({ ...note, time: '25:30' }), true);
    assert.equal(isPrnNote({ ...note, result: null }), false);
    assert.equal(isPrnNote(null), false);
});

test('shows every administration for the selected medication, resident, date and hour', () => {
    const entry = {
        id: 'one', residentId: 'resident-a', medicationId: 'med-a',
        date: '2027-01-01', time: '08:59', code: 'TM', initial: 'AB',
    };
    const entries = [
        entry,
        { ...entry, id: 'two', time: '08:01' },
        { ...entry, id: 'other-hour', time: '09:00' },
        { ...entry, id: 'other-date', date: '2027-01-02' },
        { ...entry, id: 'other-resident', residentId: 'resident-b' },
        { ...entry, id: 'other-medication', medicationId: 'med-b' },
    ];
    assert.deepEqual(
        prnAdministrationsForHour(entries, 'resident-a', 'med-a', '2027-01-01', 8).map((value) => value.id),
        ['two', 'one'],
    );
    assert.equal(getPrnHour('00:00'), 0);
    assert.equal(getPrnHour('23:59'), 23);
    assert.equal(getPrnHour('24:00'), null);
});

test('rejects invalid PRN grid storage without accepting malformed administration times', () => {
    const medication = { id: 'm', residentId: 'r', name: 'Medication', strength: '10 mg', instructions: 'As directed' };
    const entry = { id: 'e', residentId: 'r', medicationId: 'm', date: '2027-01-01', time: '12:30', code: 'TM', initial: 'AB' };
    assert.equal(isPrnGrid({ medications: [medication], administrations: [entry] }), true);
    assert.equal(isPrnGrid({ medications: [medication], administrations: [{ ...entry, time: '25:30' }] }), false);
    assert.equal(isPrnGrid({ medications: null, administrations: [] }), false);
});

test('shows attached notes only for the selected resident and date', () => {
    const attached = { ...note, administrationId: 'dose-a' };
    const second = { ...attached, id: 'two', administrationId: 'dose-b', time: '08:00' };
    assert.deepEqual(prnNotesForDate([
        attached,
        second,
        { ...attached, id: 'other-resident', residentId: 'resident-b' },
        { ...attached, id: 'other-date', date: '2027-01-02' },
    ], 'resident-a', '2027-01-01').map((item) => item.administrationId), ['dose-b', 'dose-a']);
    assert.equal(isPrnAdministrationNote(attached), true);
    assert.equal(isPrnAdministrationNote(note), false);
    assert.equal(isPrnAdministrationNote({ ...attached, result: null }), false);
});
