interface SummarySectionProps {
  readonly text: string;
}

function LeafMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="32" fill="currentColor" opacity="0.14" />
      <path
        d="M18 36c0-12 8-18 22-18 0 12-8 18-22 18Zm10 10c-5-7-7-15-7-24 9 3 15 9 18 18m3-17c7 1 13 6 15 15-9 0-15-5-15-15Z"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
      />
    </svg>
  );
}

export function SummarySection({ text }: SummarySectionProps) {
  return (
    <section className="summary-band">
      <div className="summary-section shell">
        <div className="summary-section__badge">
          <LeafMark />
        </div>
        <p>{text}</p>
      </div>
    </section>
  );
}