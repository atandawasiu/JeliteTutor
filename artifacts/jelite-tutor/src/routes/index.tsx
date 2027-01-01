import { createFileRoute } from "@tanstack/react-router";
import { LandingHero } from "@/components/landing/LandingHero";
import { StatPillars } from "@/components/landing/StatPillars";
import { EverythingSection } from "@/components/landing/EverythingSection";
import { RevisionFeatures } from "@/components/landing/RevisionFeatures";
import { AiLearningSection } from "@/components/landing/AiLearningSection";
import { ExamPrepSection } from "@/components/landing/ExamPrepSection";
import { StudyToolsSection } from "@/components/landing/StudyToolsSection";
import { StayConnectedSection } from "@/components/landing/StayConnectedSection";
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
      <StatPillars />
      <EverythingSection />
      <RevisionFeatures />
      <AiLearningSection />
      <ExamPrepSection />
      <StudyToolsSection />
      <StayConnectedSection />
      <DeviceChoiceSection />
      <HomeCMSSection />
      <FinalCtaSection />
    </div>
  );
}
