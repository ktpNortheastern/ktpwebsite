import type { Metadata } from "next";
import ProjectsSection from "@/components/projects/ProjectsSection";

export const metadata: Metadata = {
  title: "Projects | KTP Northeastern",
  description: "See what the brothers of Kappa Theta Pi at Northeastern University are working on.",
};

// NavBar/Footer are both global via RootLayout — this page only needs its
// own content in between.
export default function ProjectsPage() {
  return <ProjectsSection />;
}
