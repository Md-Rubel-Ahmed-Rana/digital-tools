import React from "react";
import { Navbar } from "@/apps/shared/Navbar";
import { Footer } from "@/apps/shared/Footer";
import { HeroBanner } from "./sections/HeroBanner";
import { StatsAndFormatsStrip } from "./sections/StatsAndFormatsStrip";
import { ToolsDirectory } from "./sections/ToolsDirectory";
import { FeaturedSpotlight } from "./sections/FeaturedSpotlight";
import { HowItWorks } from "./sections/HowItWorks";
import { WhyDigitalTools } from "./sections/WhyDigitalTools";
import { UseCasesSection } from "./sections/UseCasesSection";
import { FaqAndCta } from "./sections/FaqAndCta";

export default function HomeApp() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#060f1e] dark:text-slate-100">
      {/* 1. Sticky Navbar */}
      <Navbar />

      <main className="flex-1">
        {/* 2. Large Hero Banner */}
        <HeroBanner />

        {/* 3. Metrics & Format Ecosystem Strip */}
        <StatsAndFormatsStrip />

        {/* 4. Interactive Tool Suite Directory */}
        <ToolsDirectory />

        {/* 5. Featured Flagship Tool Spotlight (Image to PDF) */}
        <FeaturedSpotlight />

        {/* 6. 3-Step Workflow */}
        <HowItWorks />

        {/* 7. Why Digital Tools Bento Grid */}
        <WhyDigitalTools />

        {/* 8. Everyday Use Cases */}
        <UseCasesSection />

        {/* 9. FAQ Accordion + Final CTA Banner */}
        <FaqAndCta />
      </main>

      {/* 10. Multi-Column Footer */}
      <Footer />
    </div>
  );
}
