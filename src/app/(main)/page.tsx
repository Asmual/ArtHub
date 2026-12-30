import CategorySection from "@/components/home/CategorySection";
import CollectorJourneySection from "@/components/home/CollectorJourneySection";
import CuratedShowcaseSection from "@/components/home/CuratedShowcaseSection";
import FeaturedArtworks from "@/components/home/FeaturedArtworks";
import SpecialOffersSection from "@/components/home/SpecialOffersSection";
import Hero from "@/components/home/Hero";
import TopArtists from "@/components/home/TopArtists";
import SmoothSection from "@/components/shared/SmoothSection";

export default function Home() {
  return (
    <main>
      <Hero />
      <SmoothSection>
        <CuratedShowcaseSection />
      </SmoothSection>
      <SmoothSection>
        <CollectorJourneySection />
      </SmoothSection>
      <SmoothSection>
        <FeaturedArtworks />
      </SmoothSection>
      <SmoothSection>
        <SpecialOffersSection />
      </SmoothSection>
      <SmoothSection>
        <TopArtists />
      </SmoothSection>
      <SmoothSection>
        <CategorySection />
      </SmoothSection>
    </main>
  );
}
