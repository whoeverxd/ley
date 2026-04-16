import Image from "next/image";

export function TopBanner() {
  return (
    <section className="top-banner" aria-label="Banner institucional">
      <div className="top-banner__media">
        <Image
          alt="Banner institucional de la Asamblea Nacional"
          className="top-banner__image"
          fill
          priority
          sizes="100vw"
          src="/banner.jpg"
        />
      </div>
    </section>
  );
}