import { TopBanner } from "@/components/home/TopBanner";
import { HeroSection } from "@/components/home/HeroSection";
import { LawTextSection } from "@/components/home/LawTextSection";
import { OpinionSection } from "@/components/home/OpinionSection";
import { SummarySection } from "@/components/home/SummarySection";
import { homepageContent } from "@/data/homepage";

export default function Home() {
  return (
    <main className="homepage">
      <HeroSection content={homepageContent.hero} />
      <SummarySection text={homepageContent.summary} />
      <LawTextSection sections={homepageContent.lawSections} />
      <OpinionSection content={homepageContent.opinion} />
    </main>
  );
}