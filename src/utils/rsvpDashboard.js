const text = value => typeof value === 'string' ? value.trim() : '';
const count = value => Number.isInteger(Number(value)) && Number(value) >= 0 ? Number(value) : 0;
const labels = { vegetarian: 'Vegetarian', vegan: 'Vegan', glutenFree: 'Gluten-free', nutAllergy: 'Nut allergy' };
export function normalizeResponse(id, data) {
  const names = Array.isArray(data.guestNames) ? data.guestNames.map(text).filter(Boolean) : [];
  const responded = data.hasResponded === true;
  const attendance = responded && ['yes', 'no'].includes(data.attendance) ? data.attendance : 'pending';
  const rawDate = typeof data.respondedAt?.toDate === 'function' ? data.respondedAt.toDate() : data.respondedAt;
  const date = rawDate ? new Date(rawDate) : null;
  return {
    id, deleted: data.deleted === true, name: names.join(', ') || text(data.groupName) || 'Unnamed response',
    size: names.length || count(data.groupSize), responded, attendance,
    dinner: responded && ['yes', 'no'].includes(data.preWeddingDinner) ? data.preWeddingDinner : 'pending',
    dinnerGuests: responded && data.preWeddingDinner === 'yes' ? count(data.preWeddingDinnerGuests) : 0,
    dietary: attendance === 'yes' ? [...Object.entries(labels).filter(([key]) => data.dietary?.[key] === true).map(([, label]) => label), text(data.otherDietary)].filter(Boolean).join('; ') : '',
    accommodation: attendance === 'yes' ? (data.hasAccommodation === 'yes' ? 'Secured nearby' : 'Staying elsewhere / still looking') : 'Not applicable',
    music: attendance === 'yes' ? text(data.musicRequests) : '',
    date: date && Number.isFinite(date.getTime()) ? date : null,
  };
}
export const attendanceLabel = value => ({ yes: 'Attending', no: 'Declined', pending: 'No response' })[value];
export const dinnerLabel = value => ({ yes: 'Attending', no: 'Not attending', pending: 'Not answered' })[value];
export function summarizeResponses(rows) {
  rows = rows.filter(row => !row.deleted);
  return {
    responses: rows.filter(row => row.responded).length,
    attending: rows.filter(row => row.attendance === 'yes').reduce((sum, row) => sum + row.size, 0),
    declined: rows.filter(row => row.attendance === 'no').reduce((sum, row) => sum + row.size, 0),
    dinner: rows.reduce((sum, row) => sum + row.dinnerGuests, 0),
    dietary: rows.filter(row => row.dietary).length,
    pending: rows.filter(row => !row.responded).length,
  };
}
