import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/motion/Reveal";
import { LandingHero } from "@/components/landing/LandingHero";
import { StatPillars } from "@/components/landing/StatPillars";
import { HowItWorksCarousel } from "@/components/landing/HowItWorksCarousel";
import { EverythingSection } from "@/components/landing/EverythingSection";
import { RevisionFeatures } from "@/components/landing/RevisionFeatures";
import { AiLearningSection } from "@/components/landing/AiLearningSection";
import { ExamPrepSection } from "@/components/landing/ExamPrepSection";
import { StudyToolsSection } from "@/components/landing/StudyToolsSection";
import { StayConnectedSection } from "@/components/landing/StayConnectedSection";
import { NewsCarousel } from "@/components/landing/NewsCarousel";
import { DeviceChoiceSection } from "@/components/landing/DeviceChoiceSection";
import { HomeCMSSection } from "@/components/landing/HomeCMSSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen">
      <LandingHero />
      <Reveal>
        <StatPillars />
      </Reveal>
      <Reveal>
        <HowItWorksCarousel />
      </Reveal>
      <Reveal>
        <EverythingSection />
      </Reveal>
      <Reveal>
        <RevisionFeatures />
      </Reveal>
      <Reveal>
        <AiLearningSection />
      </Reveal>
      <Reveal>
        <ExamPrepSection />
      </Reveal>
      <Reveal>
        <StudyToolsSection />
      </Reveal>
      <Reveal>
        <StayConnectedSection />
      </Reveal>
      <Reveal>
        <NewsCarousel />
      </Reveal>
      <Reveal>
        <DeviceChoiceSection />
      </Reveal>
      <Reveal>
        <HomeCMSSection />
      </Reveal>
      <Reveal>
        <FinalCtaSection />
      </Reveal>
    </div>
  );
}
