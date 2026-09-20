const photos = Object.entries(import.meta.glob('../assets/OurStory/*.{jpg,jpeg,png,JPG,JPEG,PNG}', {
  eager: true, query: '?url', import: 'default',
})).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));

const chapters = [
  ['A beginning in Cape Town', 'Our story began in the city of Cape Town on an app called Bumble! It was December 2023 when Chiedza and Fred decided to give this love thing a shot.'],
  ['From our first date', 'We instantly hit it off and after weeks of back-and-forth texting, we finally met in person in January 2024. Our first date was filled with laughter, non-stop conversation and an appreciation for Afrobeats. Our moves were so in sync you would think we had done this before in a past life. From that day onwards, we were inseparable — making sure we spent every weekend together. Chiedza moved back to Johannesburg and Fred followed shortly after.'],
  ['Adventures together', 'The past three years have been nothing short of amazing. We have been on many adventures together. From hiking Table Mountain, wine tasting in Constantia, exploring Long Street and watching sunsets on Signal Hill to picnicking at Walter Sisulu, attending our first concert together and watching rugby’s greatest rivalry; there’s never been a dull moment.'],
  ['The beginning of our forever', 'On the 3rd of May 2026, Fred decided to take the next step and our journey as an engaged couple began. That was the beginning of our forever. As we enter this new chapter of preparing to be husband and wife, we are excited to see what the future has in store for us and we are looking forward to taking you on this journey with us.'],
];

export default function OurStoryPage() {
  return (
    <main className="main-wedding-site page-content-wrapper our-story-page">
      <header className="form-header">
        <p className="information-eyebrow">Chiedza &amp; Fred</p>
        <h1 className="rsvp-main-title">Our Story</h1>
        <p className="rsvp-subtitle">From Cape Town to forever</p>
      </header>
      <article className="our-story-narrative" aria-label="Our journey together">
        {chapters.map(([title, text], chapterIndex) => (
          <section className="our-story-chapter" key={title}>
            <div className="our-story-copy"><h2>{title}</h2><p>{text}</p></div>
            <div className="our-story-gallery">
              {photos.slice(Math.floor(chapterIndex * photos.length / chapters.length), Math.floor((chapterIndex + 1) * photos.length / chapters.length)).map(([path, src], index) => (
                <figure key={path}><img src={src} alt={`A memory from our story — photo ${Math.floor(chapterIndex * photos.length / chapters.length) + index + 1}`} loading="lazy" decoding="async" /></figure>
              ))}
            </div>
          </section>
        ))}
      </article>
    </main>
  );
}
