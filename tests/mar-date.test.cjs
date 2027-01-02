const test = require('node:test');
const assert = require('node:assert/strict');
const {
    getScheduledMonth,
    getScheduledMonthFromParts,
    getUnrecognizedScheduledMonths,
} = require('../src/app/toolkit/lib/mar-date.ts');

test('selected dates identify the same scheduled month as existing default records', () => {
    const oldMonth = new Date(2027, 0, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    assert.equal(getScheduledMonth('2027-01-01'), oldMonth);
    assert.equal(getScheduledMonth('2027-01-31'), oldMonth);
    assert.notEqual(getScheduledMonth('2027-02-01'), oldMonth);
});

test('invalid dates do not select a scheduled month', () => {
    for (const date of ['', '2027-02-29', '2027-13-01', '2027-01-00', '2027-1-01']) {
        assert.equal(getScheduledMonth(date), null);
    }
    assert.notEqual(getScheduledMonth('2028-02-29'), null);
});

test('scheduled month and year select existing records without requiring a day', () => {
    const oldMonth = new Date(2027, 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    assert.equal(getScheduledMonthFromParts('2027', '02'), oldMonth);
    for (const [year, month] of [['', '02'], ['2027', ''], ['27', '02'], ['0000', '02'], ['2027', '13']]) {
        assert.equal(getScheduledMonthFromParts(year, month), null);
    }
});

test('unrecognized historical month labels are reported without altering them', () => {
    const standard = getScheduledMonth('2027-01-01');
    assert.deepEqual(
        getUnrecognizedScheduledMonths([standard, 'custom label 2027', 'custom label 2027', '']),
        ['custom label 2027', ''],
    );
});
