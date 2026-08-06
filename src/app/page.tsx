import { Hero, WhyChoose } from "@/components/home/hero";
import { CategoryGrid } from "@/components/home/category-grid";
import { ToolSection } from "@/components/home/tool-section";
import { HomeFaq } from "@/components/home/home-faq";
import { getFeaturedTools, getRecentlyAddedTools } from "@/lib/tools/catalog";

export default function HomePage() {
  const featured = getFeaturedTools().slice(0, 6);
  const recent = getRecentlyAddedTools().slice(0, 6);

  return (
    <div>
      <Hero />
      <ToolSection
        title="Featured tools"
        description="Hand-picked utilities for everyday workflows."
        tools={featured}
      />
      <ToolSection
        title="Recently added"
        description="Fresh additions to the toolkit."
        tools={recent}
      />
      <CategoryGrid />
      <WhyChoose />
      <HomeFaq />
    </div>
  );
}
