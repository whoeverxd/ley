import type { LawSection } from "@/data/lawDocument";

interface LawTextSectionProps {
  readonly sections: ReadonlyArray<LawSection>;
}

function formatLegalText(text: string) {
  const articleMatch = text.match(/^(Artículo\s+\d+\.)\s+(.*)$/);

  if (articleMatch) {
    return (
      <>
        <strong>{articleMatch[1]}</strong> {articleMatch[2]}
      </>
    );
  }

  const labelMatch = text.match(/^([^:]+:)\s+(.*)$/);

  if (labelMatch) {
    return (
      <>
        <strong>{labelMatch[1]}</strong> {labelMatch[2]}
      </>
    );
  }

  return text;
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}

function WordIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M7 2.5h7.8L20 7.7V20a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 6 20V4A1.5 1.5 0 0 1 7.5 2.5Z" fill="#185ABD" />
      <path d="M14.8 2.5v4.2A1.3 1.3 0 0 0 16.1 8H20" fill="#43A3F5" />
      <rect x="3" y="8" width="9" height="8" rx="1.2" fill="#103F91" />
      <path d="m5.2 10.1.9 3 .85-3h1.1l.84 3 .9-3h1.1l-1.55 4.8H8.3l-.82-2.8-.84 2.8H5.63L4.1 10.1Z" fill="#fff" />
    </svg>
  );
}

function PdfIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M7 2.5h7.8L20 7.7V20a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 6 20V4A1.5 1.5 0 0 1 7.5 2.5Z" fill="#E44D26" />
      <path d="M14.8 2.5v4.2A1.3 1.3 0 0 0 16.1 8H20" fill="#FF8A65" />
      <rect x="3" y="8" width="9" height="8" rx="1.2" fill="#B83316" />
      <path d="M5.1 14.8v-4.7h1.74c1.03 0 1.67.55 1.67 1.43 0 .92-.68 1.5-1.73 1.5H6.2v1.76Zm1.1-2.66h.5c.46 0 .72-.22.72-.58 0-.35-.24-.56-.7-.56H6.2Zm3.11 2.66v-4.7h1.58c1.39 0 2.26.89 2.26 2.34 0 1.43-.87 2.36-2.23 2.36Zm1.1-.94h.37c.75 0 1.2-.47 1.2-1.42 0-.97-.45-1.44-1.23-1.44h-.34Zm3.22.94v-4.7h3v.95h-1.9v.97h1.72v.92h-1.72v1.86Z" fill="#fff" />
    </svg>
  );
}

export function LawTextSection({ sections }: LawTextSectionProps) {
  return (
    <section className="law-text-section shell mb-20" id="propuesta">
      <div className="section-heading">
        <h2>PROYECTO DE LEY ORGÁNICA PARA LA GESTIÓN INTEGRAL DE LA CRISIS CLIMÁTICA</h2>
        <div className="law-text-section__downloads">
          <a
            className="law-download law-download--word"
            download
            href="/PROPUESTA_PROYECTO_DE_LEY_ORGANICA_DE_GESTION_INTEGRAL_DE_LA_CRISIS.docx"
          >
            <span className="law-download__icon">
              <WordIcon />
            </span>
            <span className="law-download__meta">
              <strong>Word</strong>
              <small>Descargar .docx</small>
            </span>
          </a>

          <a
            className="law-download law-download--pdf"
            download
            href="/PROPUESTA_PROYECTO_DE_LEY_ORGANICA_DE_GESTION_INTEGRAL_DE_LA_CRISIS.pdf"
          >
            <span className="law-download__icon">
              <PdfIcon />
            </span>
            <span className="law-download__meta">
              <strong>PDF</strong>
              <small>Descargar .pdf</small>
            </span>
          </a>
        </div>
      </div>


      <div className="law-document">
        {sections.map((section, index) => (
          <details className="law-section-card" key={section.title} open={index < 2}>
            <summary>
              <span>{section.title}</span>
              <span className="law-section-card__toggle" aria-hidden="true" />
            </summary>
            <div className="law-section-card__content">
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{formatLegalText(paragraph)}</p>
              ))}

              {section.subsections?.map((subsection) => (
                <section className="law-subsection" key={subsection.heading}>
                  <h3>{subsection.heading}</h3>
                  {subsection.paragraphs?.map((paragraph) => (
                    <p key={paragraph}>{formatLegalText(paragraph)}</p>
                  ))}
                  {subsection.items?.length ? subsection.plain ? (
                    <ul className="law-subsection__plain-list">
                      {subsection.items.map((item) => (
                        <li key={item}>{formatLegalText(item)}</li>
                      ))}
                    </ul>
                  ) : subsection.ordered ? (
                    <ol>
                      {subsection.items.map((item) => (
                        <li key={item}>{formatLegalText(item)}</li>
                      ))}
                    </ol>
                  ) : (
                    <ul>
                      {subsection.items.map((item) => (
                        <li key={item}>{formatLegalText(item)}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}