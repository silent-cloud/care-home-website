const test = require('node:test');
const assert = require('node:assert/strict');
const pdfMake = require('pdfmake/build/pdfmake');
const fonts = require('pdfmake/build/vfs_fonts');
const { createScheduledMarDocument } = require('../src/app/toolkit/lib/mar-pdf.ts');

const medication = (id, residentId = 'resident-1') => ({
    id, residentId, name: `Medicine ${id}`, strength: '10 mg', instructions: 'One tablet',
});

const input = {
    residentId: 'resident-1',
    residentName: 'Test Resident',
    month: 'January 2027',
    doctor: 'Test Doctor',
    medications: [medication('first'), medication('second'), medication('other', 'resident-2')],
    administrations: [
        { residentId: 'resident-1', medicationId: 'first', month: 'January 2027', day: 1, code: 'TM', initial: 'AB' },
        { residentId: 'resident-1', medicationId: 'first', month: 'January 2027', day: 31, code: 'R', initial: 'ABCDEFGH' },
        { residentId: 'resident-1', medicationId: 'first', month: 'February 2027', day: 2, code: 'M', initial: 'CD' },
        { residentId: 'resident-2', medicationId: 'first', month: 'January 2027', day: 2, code: 'M', initial: 'EF' },
    ],
};

test('scheduled PDF contains all resident medications and only the selected month and resident entries', () => {
    const definition = createScheduledMarDocument(input);
    const table = definition.content[4].table;
    assert.equal(table.headerRows, 1);
    assert.equal(table.body[0].length, 32);
    assert.equal(table.body.length, 3);
    assert.equal(table.body[1][0].stack[0].text, 'Medicine first');
    assert.equal(table.body[2][0].stack[0].text, 'Medicine second');
    assert.equal(table.body[1][1].text, 'TM\nAB');
    assert.equal(table.body[1][2].text, '');
    assert.equal(table.body[1][31].text, 'R\nABC\nDEF\nGH');
    assert.equal(definition.content[1].text, 'Resident: Test Resident');
    assert.equal(definition.content[2].text, 'Primary doctor: Test Doctor');
    assert.equal(definition.content[3].text, 'Month / year: January 2027');
});

test('empty MAR is clearly identified', () => {
    const definition = createScheduledMarDocument({ ...input, medications: [], doctor: '' });
    assert.equal(definition.content[2].text, 'Primary doctor: Not provided');
    assert.equal(definition.content[4].table.body[1][0].text, 'No scheduled medications.');
});

test('pdfmake produces a multi-page PDF for a long scheduled MAR', async () => {
    const definition = createScheduledMarDocument({
        ...input,
        medications: Array.from({ length: 60 }, (_, index) => medication(String(index))),
    });
    const stream = pdfMake.createPdf(definition, undefined, undefined, fonts).getStream();
    const chunks = [];
    await new Promise((resolve, reject) => {
        stream.on('data', (chunk) => chunks.push(chunk));
        stream.on('error', reject);
        stream.on('end', resolve);
        stream.end();
    });
    assert.match(Buffer.concat(chunks).subarray(0, 8).toString(), /^%PDF-/);
    assert.ok(stream._pdfMakePages.length > 1);
});

test('wide initials in every day column remain within the printable page', () => {
    const administrations = Array.from({ length: 31 }, (_, index) => ({
        residentId: 'resident-1', medicationId: 'first', month: input.month,
        day: index + 1, code: 'TML', initial: 'WWWWWWWW',
    }));
    const definition = createScheduledMarDocument({ ...input, medications: [medication('first')], administrations });
    const stream = pdfMake.createPdf(definition, undefined, undefined, fonts).getStream();
    const lines = stream._pdfMakePages.flatMap((page) => page.items).filter((item) => item.type === 'line');
    assert.ok(lines.every(({ item }) => item.x + item.getWidth() <= 972.1));
    stream.resume();
    stream.end();
});
