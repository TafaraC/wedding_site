import { attendanceLabel, dinnerLabel } from './rsvpDashboard.js';
export async function createRsvpWorkbook(rows) {
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Chiedza & Fred';
  workbook.created = new Date();
  const sheet = workbook.addWorksheet('Guest responses', { views: [{ state: 'frozen', ySplit: 1 }] });
  sheet.columns = [
    { header: 'Guest names', key: 'name', width: 42 },
    { header: 'Guests in response', key: 'size', width: 20 },
    { header: 'Wedding attendance', key: 'attendance', width: 23 },
    { header: 'Dinner attendance', key: 'dinner', width: 23 },
    { header: 'Dinner guest count', key: 'dinnerGuests', width: 21 },
    { header: 'Dietary requirements (group)', key: 'dietary', width: 42 },
    { header: 'Accommodation', key: 'accommodation', width: 38 },
    { header: 'Music requests', key: 'music', width: 42 },
    { header: 'Response date (UTC)', key: 'date', width: 25 },
  ];
  rows.forEach(row => sheet.addRow({ ...row, attendance: attendanceLabel(row.attendance), dinner: dinnerLabel(row.dinner), dietary: row.dietary || 'None specified', music: row.music || 'None specified' }));
  sheet.autoFilter = { from: 'A1', to: 'I1' };
  sheet.getColumn('date').numFmt = 'yyyy-mm-dd hh:mm';
  sheet.eachRow((row, index) => {
    row.height = index === 1 ? 36 : 54;
    row.eachCell({ includeEmpty: true }, cell => {
      cell.font = { name: 'Calibri', size: 11, color: { argb: index === 1 ? 'FFFFFFFF' : 'FF202020' }, bold: index === 1 };
      cell.alignment = { vertical: 'middle', wrapText: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: index === 1 ? 'FF232820' : index % 2 === 0 ? 'FFF3F5EF' : 'FFFFFFFF' } };
    });
  });
  return workbook;
}
export async function downloadRsvps(rows) {
  const workbook = await createRsvpWorkbook(rows);
  const buffer = await workbook.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `wedding-rsvps-${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
