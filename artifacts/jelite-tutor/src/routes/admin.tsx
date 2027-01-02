import { createFileRoute } from "@tanstack/react-router";
import { AnnouncementsManagerFull } from "@/components/admin/AnnouncementsManagerFull";
import { AuditLogViewer } from "@/components/admin/AuditLogViewer";
import { ContentBlocksManager } from "@/components/admin/ContentBlocksManager";
import { FooterLinksManager } from "@/components/admin/FooterLinksManager";
import { HealthCheck } from "@/components/admin/HealthCheck";
import { SiteSettingsManager } from "@/components/admin/SiteSettingsManager";
import { RequireAuth } from "@/components/RequireAuth";
import { AdminDashboard } from "@/features/admin/components/AdminDashboard";
import {
  BlogManager,
  CommunityModManager,
  ExamsManager,
  NewsletterManager,
  QuestionsManager,
  SchoolsManager,
  SiteMenuManager,
  SubjectsManager,
  TestimonialsManager,
} from "@/features/admin/legacy/LegacyManagers";

export const Route = createFileRoute("/admin")({
  component: () => (
    <RequireAuth requireAdmin>
      <AdminPage />
    </RequireAuth>
  ),
});

function AdminPage() {
  return (
    <AdminDashboard
      panels={{
        questions: <QuestionsManager />,
        exams: <ExamsManager />,
        subjects: <SubjectsManager />,
        schools: <SchoolsManager />,
        blog: <BlogManager />,
        announcements: <AnnouncementsManagerFull />,
        testimonials: <TestimonialsManager />,
        cms: <ContentBlocksManager />,
        newsletter: <NewsletterManager />,
        community: <CommunityModManager />,
        site: <SiteSettingsManager />,
        menu: <SiteMenuManager />,
        footer: <FooterLinksManager />,
        audit: <AuditLogViewer />,
        health: <HealthCheck />,
      }}
    />
  );
}
