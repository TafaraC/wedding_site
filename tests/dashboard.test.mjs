import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { normalizeResponse, summarizeResponses } from '../src/utils/rsvpDashboard.js';
import { createRsvpWorkbook } from '../src/utils/exportRsvps.js';

test('Counts people, forms and dinner guests separately, including dinner-only guests', () => {
  const rows = [
    normalizeResponse('a', { hasResponded: true, attendance: 'yes', guestNames: ['A', 'B'], preWeddingDinner: 'yes', preWeddingDinnerGuests: 2, dietary: { vegan: true } }),
    normalizeResponse('b', { hasResponded: true, attendance: 'no', guestNames: ['C'], preWeddingDinner: 'yes', preWeddingDinnerGuests: 1, dietary: { vegan: true } }),
    normalizeResponse('c', { hasResponded: false, groupSize: 4 }),
  ];
  assert.deepEqual(summarizeResponses(rows), { responses: 2, attending: 2, declined: 1, dinner: 3, dietary: 1, pending: 1 });
});
test('Missing and malformed legacy fields do not create invalid dates or counts', () => {
  const row = normalizeResponse('a', { guestNames: [null, ' ', ' Daniël '], groupSize: -2, respondedAt: 'invalid', preWeddingDinnerGuests: 'oops' });
  assert.equal(row.name, 'Daniël');
  assert.equal(row.size, 1);
  assert.equal(row.date, null);
  assert.equal(row.dinnerGuests, 0);
  assert.equal(row.attendance, 'pending');
});
test('Excel round-trip preserves all fields and treats formula-like user text as text', async () => {
  const rows = [normalizeResponse('a', { hasResponded: true, attendance: 'yes', guestNames: ['=1+1', 'Daniël'], dietary: { nutAllergy: true }, otherDietary: 'No sesame', musicRequests: '+SUM(1,1)', hasAccommodation: 'yes', respondedAt: '2026-09-13T15:00:00.000Z', preWeddingDinner: 'no' })];
  const workbook = await createRsvpWorkbook(rows);
  const restored = new ExcelJS.Workbook();
  await restored.xlsx.load(await workbook.xlsx.writeBuffer());
  const sheet = restored.getWorksheet('Guest responses');
  assert.equal(sheet.rowCount, 2);
  assert.equal(sheet.columnCount, 9);
  assert.equal(sheet.getCell('A2').value, '=1+1, Daniël');
  assert.equal(sheet.getCell('B2').value, 2);
  assert.equal(sheet.getCell('C2').value, 'Attending');
  assert.equal(sheet.getCell('D2').value, 'Not attending');
  assert.equal(sheet.getCell('E2').value, 0);
  assert.equal(sheet.getCell('F2').value, 'Nut allergy; No sesame');
  assert.equal(sheet.getCell('G2').value, 'Secured nearby');
  assert.equal(sheet.getCell('H2').value, '+SUM(1,1)');
  assert.equal(sheet.getCell('I2').value.toISOString(), '2026-09-13T15:00:00.000Z');
  assert.equal(sheet.views[0].ySplit, 1);
});
