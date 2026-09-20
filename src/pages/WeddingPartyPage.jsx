const portraits = import.meta.glob('../assets/Wedding Party/*/*.{jpg,jpeg,png,JPG,JPEG,PNG}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const groups = [
  { folder: 'Maid Of Honour', title: 'Maid of Honour', id: 'maid-of-honour' },
  { folder: 'Best Man', title: 'Best Man', id: 'best-man' },
  { folder: 'Bride', title: 'Bridal Party', id: 'bridal-party' },
  { folder: 'Groom', title: 'Groom’s Party', id: 'grooms-party' },
].map((group) => ({
  ...group,
  people: Object.entries(portraits)
    .filter(([path]) => path.split('/').at(-2) === group.folder)
    .map(([path, src]) => ({ src, name: path.split('/').at(-1).replace(/\.[^.]+$/, '') }))
    .sort((a, b) => a.name.localeCompare(b.name)),
}));

export default function WeddingPartyPage() {
  return (
    <main className="main-wedding-site page-content-wrapper wedding-party-page">
      <header className="form-header">
        <p className="information-eyebrow">Chiedza & Fred</p>
        <h1 className="rsvp-main-title">Wedding Party</h1>
        <p className="rsvp-subtitle">The people standing by our side</p>
      </header>
      {groups.filter((group) => group.people.length > 0).map((group) => (
        <section key={group.id} className="wedding-party-section" aria-labelledby={group.id}>
          <h2 id={group.id} className="section-heading-bw">{group.title}</h2>
          <div className={`wedding-party-grid${['Bride', 'Groom'].includes(group.folder) ? ' wedding-party-pairs' : ''}`}>
            {group.people.map(({ src, name }) => (
              <figure key={src} className="wedding-party-person">
                <img src={src} alt={name} loading="lazy" decoding="async" />
                <figcaption>{name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
