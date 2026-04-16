import Image from "next/image";

type HeroSectionData = {
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly primaryAction: string;
  readonly secondaryAction: string;
};

interface HeroSectionProps {
  readonly content: HeroSectionData;
}

export function HeroSection({ content }: HeroSectionProps) {
  return (
    <section className="hero-section">
      <div className="hero-section__scene" aria-hidden="true" />
      <div className="hero-section__mark" aria-hidden="true">
        <Image
          alt=""
          className="hero-section__mark-image"
          fill
          sizes="(max-width: 640px) 42vw, (max-width: 1024px) 28vw, 320px"
          src="/IMG_2690.png"
        />
      </div>

      <div className="hero-section__content shell">
        <div className="hero-section__copy">
          <span className="hero-section__eyebrow">{content.eyebrow}</span>
          <h1>{content.title}</h1>
          <p>{content.description}</p>

          <div className="hero-section__actions">
            <a className="button button--primary" href="#propuesta">
              {content.primaryAction}
            </a>
            <a className="button button--secondary" href="#participar">
              {content.secondaryAction}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}