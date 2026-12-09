import { Link } from 'react-router-dom';
export default function ItineraryPage() {
  return (
    <main className="main-wedding-site page-content-wrapper information-page">
      <header className="form-header">
        <p className="information-eyebrow">23–24 April 2027</p>
        <h1 className="rsvp-main-title">Itinerary</h1>
        <p className="rsvp-subtitle">A weekend to celebrate together</p>
      </header>
      <section className="information-panel itinerary-event" aria-labelledby="church-heading">
        <h2 id="church-heading" className="section-heading-bw">Church Wedding Ceremony</h2>
        <p><strong>Date:</strong> Friday, 23 April 2027</p>
        <p><strong>Time:</strong> 11:30 AM for 12:00 PM</p>
        <p><strong>Venue:</strong> Bryanston Catholic Church – Johannesburg</p>
        <p>Please arrive at 11:30 AM so we can begin promptly at 12:00 PM.</p>
        <p>Refreshments will be served after the service, and we would be delighted to have you join us.</p>
      </section>
      <section className="information-panel itinerary-event" aria-labelledby="dinner-heading">
        <p className="information-eyebrow">23 April 2027 · Red Ivory · Time to be confirmed</p>
        <h2 id="dinner-heading" className="section-heading-bw">PRE-WEDDING DINNER</h2>
        <p>For those who will be in the area the night before the wedding, we’d love to have you join us for a relaxed, <em>informal</em> pre-wedding dinner at the venue! 🥂</p>
        <p>Cost per person = R300</p>
        <Link to="/rsvp" className="action-link-bw-outline">RSVP for Dinner</Link>
      </section>
      <section className="information-panel" aria-labelledby="schedule-heading">
        <p className="information-eyebrow">24 April 2027 · Red Ivory</p>
        <h2 id="schedule-heading" className="section-heading-bw">The Wedding Day</h2>
        <p><strong>Guests may arrive from:</strong> 2:00 PM</p>
        <p><strong>Wedding start time:</strong> 3:00 PM</p>
      </section>
    </main>
  );
}
