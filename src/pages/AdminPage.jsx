import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { normalizeResponse, summarizeResponses, attendanceLabel, dinnerLabel } from '../utils/rsvpDashboard';
import { downloadRsvps } from '../utils/exportRsvps';

export default function AdminPage() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('loading');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [retry, setRetry] = useState(0);
  const [showDeleted, setShowDeleted] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [actionError, setActionError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  useEffect(() => onSnapshot(collection(db, 'guests'), snapshot => {
    setRows(snapshot.docs.map(doc => normalizeResponse(doc.id, doc.data())).sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0)));
    setStatus('ready');
  }, () => setStatus('error')), [retry]);
  const summary = summarizeResponses(rows);
  const deletedCount = rows.filter(row => row.deleted).length;
  const currentRows = rows.filter(row => row.deleted === showDeleted);
  const visible = currentRows.filter(row => row.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()) &&
    (filter === 'all' || row.attendance === filter || (filter === 'dinner' && row.dinner === 'yes') || (filter === 'dietary' && row.dietary)));
  async function exportData() {
    setExporting(true);
    setExportError('');
    try { await downloadRsvps(visible); }
    catch { setExportError('The Excel download could not be created. Please try again.'); }
    finally { setExporting(false); }
  }
  async function changeDeleted(row, deleted) {
    if (pendingAction) return;
    if (deleted && !window.confirm(`Delete the RSVP for ${row.name}?\n\nThis moves the entire response (${row.size} guests) to Recently Deleted and removes it from totals and active exports. You can restore it at any time.\n\nAre you sure you want to delete it?`)) return;
    setPendingAction(row.id);
    setActionError('');
    setActionMessage('');
    try {
      await updateDoc(doc(db, 'guests', row.id), { deleted, deletedAt: deleted ? serverTimestamp() : null });
      setActionMessage(deleted ? `${row.name} moved to Recently Deleted. You can restore it there.` : `${row.name} restored to Guest responses.`);
    } catch (error) {
      setActionError(error.code === 'permission-denied'
        ? 'This action was blocked by the database rules. Please apply the dashboard deletion rules in Firebase Console, then try again.'
        : 'The change could not be saved. Please check your connection and try again.');
    } finally { setPendingAction(null); }
  }
  return (
    <main className="admin-container couple-dashboard">
      <header className="dashboard-heading">
        <div><p className="information-eyebrow">24 April 2027 · Red Ivory</p><h1>Our wedding, at a glance</h1><p>Chiedza & Fred’s guest dashboard</p></div>
        <span className="dashboard-live">{status === 'ready' ? 'Connected to RSVPs' : status === 'loading' ? 'Connecting…' : 'Connection unavailable'}</span>
      </header>
      {status === 'loading' && <p className="information-panel" role="status">Loading your guest responses…</p>}
      {status === 'error' && <div className="information-panel" role="alert"><h2>We couldn’t load your RSVPs</h2><p>Please check your connection and try again. If this continues, database access may need to be enabled.</p><button className="btn-add" onClick={() => { setStatus('loading'); setRetry(value => value + 1); }}>Try again</button></div>}
      {status === 'ready' && <>
        <section className="stats-grid" aria-label="Wedding totals">
          {[[summary.attending, 'Wedding guests', 'People attending'], [summary.responses, 'Responses received', 'One per submitted form'], [summary.dinner, 'Dinner guests', '23 April · Red Ivory'], [summary.dietary, 'Dietary requirements', 'Groups with dietary notes']].map(([value, title, detail]) => <div className="stat-card" key={title}><p>{title}</p><strong>{value}</strong><span>{detail}</span></div>)}
        </section>
        <p className="dashboard-summary">{summary.declined} guests declined · {summary.pending} saved invitation groups have not responded. Totals reflect saved records; separate submissions are counted separately.</p>
        <section className="dashboard-guests" aria-labelledby="guest-list-heading">
          <div className="admin-header"><div><h2 id="guest-list-heading">{showDeleted ? 'Recently Deleted' : 'Guest responses'}</h2><p>{showDeleted ? 'Entries stay here until you restore them. Nothing is permanently deleted.' : 'Wedding plans, dinner numbers and the little details.'}</p></div><button className="btn-export" disabled={exporting || visible.length === 0 || showDeleted} onClick={exportData}>{exporting ? 'Preparing Excel…' : 'Download Excel'}</button></div>
          <div className="dashboard-view-buttons" aria-label="Response view">
            <button type="button" aria-pressed={!showDeleted} onClick={() => { setShowDeleted(false); setSearch(''); setFilter('all'); }}>Guest responses ({rows.length - deletedCount})</button>
            <button type="button" aria-pressed={showDeleted} onClick={() => { setShowDeleted(true); setSearch(''); setFilter('all'); }}>Recently Deleted ({deletedCount})</button>
          </div>
          {actionMessage && <p role="status">{actionMessage}</p>}
          {actionError && <p role="alert">{actionError}</p>}
          <div className="dashboard-filters">
            <div><label htmlFor="guest-search">Search guest names</label><input id="guest-search" className="form-control" type="search" placeholder="Find a guest…" value={search} onChange={event => setSearch(event.target.value)} /></div>
            <div><label htmlFor="guest-filter">Show</label><select id="guest-filter" className="form-control" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All responses</option><option value="yes">Attending wedding</option><option value="no">Declined wedding</option><option value="pending">No response</option><option value="dinner">Attending dinner</option><option value="dietary">Dietary requirements</option></select></div>
          </div>
          <p className="dashboard-result-count" aria-live="polite">Showing {visible.length} of {currentRows.length} groups. {showDeleted ? 'Deleted entries are excluded from totals and Excel downloads.' : 'Excel includes the groups currently shown.'}</p>
          {exportError && <p role="alert">{exportError}</p>}
          {!visible.length ? <p className="dashboard-empty">{currentRows.length ? 'No guests match these filters.' : showDeleted ? 'No deleted entries.' : 'No active RSVPs. New responses and restored entries will appear here.'}</p> : <div className="dashboard-response-list">
            {visible.map(row => <details className="dashboard-response" key={row.id}>
              <summary><span className="dashboard-guest-name">{row.name}<small>{row.size} {row.size === 1 ? 'guest' : 'guests'} · {row.date ? row.date.toLocaleDateString('en-ZA') : 'No response date'}</small></span><span className={`attendance-badge attendance-${row.attendance}`}>{attendanceLabel(row.attendance)}</span><span className="dashboard-expand">View details</span></summary>
              <dl className="dashboard-response-details"><div><dt>Pre-wedding dinner</dt><dd>{dinnerLabel(row.dinner)}{row.dinner === 'yes' ? ` · ${row.dinnerGuests} guests` : ''}</dd></div><div><dt>Dietary requirements · group</dt><dd>{row.dietary || 'None specified'}</dd></div><div><dt>Accommodation</dt><dd>{row.accommodation}</dd></div><div><dt>Music requests</dt><dd>{row.music || 'None specified'}</dd></div></dl>
              <div className="dashboard-entry-actions"><button type="button" disabled={pendingAction !== null} onClick={() => changeDeleted(row, !showDeleted)}>{pendingAction === row.id ? 'Saving…' : showDeleted ? 'Restore response' : 'Delete response'}</button></div>
            </details>)}
          </div>}
        </section>
      </>}
    </main>
  );
}
