/** The slim mint closing band: one line and two buttons. Used by the homepage and About. */
export default function EnquiryBand({ title, titleAs: Title = 'p', label, children }) {
  return (
    <section aria-label={label} className="bg-mint">
      <div className="wrap flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:justify-between">
        <Title className="font-display text-2xl leading-tight text-brand">{title}</Title>
        <div className="grid grid-cols-2 gap-3 sm:flex">{children}</div>
      </div>
    </section>
  );
}
