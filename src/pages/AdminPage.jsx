import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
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
  useEffect(() => onSnapshot(collection(db, 'guests'), snapshot => {
    setRows(snapshot.docs.map(doc => normalizeResponse(doc.id, doc.data())).sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0)));
    setStatus('ready');
  }, () => setStatus('error')), [retry]);
  const summary = summarizeResponses(rows);
  const visible = rows.filter(row => row.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()) &&
    (filter === 'all' || row.attendance === filter || (filter === 'dinner' && row.dinner === 'yes') || (filter === 'dietary' && row.dietary)));
  async function exportData() {
    setExporting(true);
    setExportError('');
    try { await downloadRsvps(visible); }
    catch { setExportError('The Excel download could not be created. Please try again.'); }
    finally { setExporting(false); }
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
          <div className="admin-header"><div><h2 id="guest-list-heading">Guest responses</h2><p>Wedding plans, dinner numbers and the little details.</p></div><button className="btn-export" disabled={exporting || visible.length === 0} onClick={exportData}>{exporting ? 'Preparing Excel…' : 'Download Excel'}</button></div>
          <div className="dashboard-filters">
            <div><label htmlFor="guest-search">Search guest names</label><input id="guest-search" className="form-control" type="search" placeholder="Find a guest…" value={search} onChange={event => setSearch(event.target.value)} /></div>
            <div><label htmlFor="guest-filter">Show</label><select id="guest-filter" className="form-control" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All responses</option><option value="yes">Attending wedding</option><option value="no">Declined wedding</option><option value="pending">No response</option><option value="dinner">Attending dinner</option><option value="dietary">Dietary requirements</option></select></div>
          </div>
          <p className="dashboard-result-count" aria-live="polite">Showing {visible.length} of {rows.length} groups. Excel includes the groups currently shown.</p>
          {exportError && <p role="alert">{exportError}</p>}
          {!visible.length ? <p className="dashboard-empty">{rows.length ? 'No guests match these filters.' : 'No RSVPs yet. Responses will appear here as guests submit their forms.'}</p> : <div className="dashboard-response-list">
            {visible.map(row => <details className="dashboard-response" key={row.id}>
              <summary><span className="dashboard-guest-name">{row.name}<small>{row.size} {row.size === 1 ? 'guest' : 'guests'} · {row.date ? row.date.toLocaleDateString('en-ZA') : 'No response date'}</small></span><span className={`attendance-badge attendance-${row.attendance}`}>{attendanceLabel(row.attendance)}</span><span className="dashboard-expand">View details</span></summary>
              <dl className="dashboard-response-details"><div><dt>Pre-wedding dinner</dt><dd>{dinnerLabel(row.dinner)}{row.dinner === 'yes' ? ` · ${row.dinnerGuests} guests` : ''}</dd></div><div><dt>Dietary requirements · group</dt><dd>{row.dietary || 'None specified'}</dd></div><div><dt>Accommodation</dt><dd>{row.accommodation}</dd></div><div><dt>Music requests</dt><dd>{row.music || 'None specified'}</dd></div></dl>
            </details>)}
          </div>}
        </section>
      </>}
    </main>
  );
}
