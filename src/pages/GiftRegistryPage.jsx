export default function GiftRegistryPage() {
  return (
    <main className="main-wedding-site page-content-wrapper information-page">
      <header className="form-header">
        <p className="information-eyebrow">Chiedza & Fred</p>
        <h1 className="rsvp-main-title">Gift Registry</h1>
        <p className="rsvp-subtitle">With love and gratitude</p>
      </header>
      <section className="information-panel" aria-labelledby="registry-heading">
        <h2 id="registry-heading" className="section-heading-bw">Your presence is honestly the greatest gift!</h2>
        <p>For those who would like to spoil us, we’ve added links to our gift registries.</p>
        <a className="action-link-bw-outline registry-link" href="https://www.yuppiechef.com/yc9859882" target="_blank" rel="noopener noreferrer">View our Yuppiechef registry</a>
        <a className="action-link-bw-outline registry-link" href="https://www.hirschs.co.za/giftregistry/view/index/id/7PxFYpy1PC3ZNmuYqABQluEfWUCxsw6k/" target="_blank" rel="noopener noreferrer">View our Hirsch’s registry</a>
        <p>We’re also saving towards a few big purchases, so monetary gifts are very welcome and would mean so much to us.</p>
        <dl className="registry-payment-details">
          <div><dt>PayPal username</dt><dd>ChibandaBrown</dd></div>
          <div><dt>Account holder</dt><dd>FRED ADOTEY BROWN</dd></div>
          <div><dt>Account number</dt><dd>51014789171</dd></div>
          <div><dt>Bank name</dt><dd>GoTyme Bank</dd></div>
          <div><dt>Branch code</dt><dd>678910</dd></div>
        </dl>
        <p>Please use your name as the reference so we know who to thank 🤗</p>
      </section>
    </main>
  );
}
