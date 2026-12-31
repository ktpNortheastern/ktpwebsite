import type { Metadata } from "next";
import ContactSection from "@/components/contact/ContactSection";

export const metadata: Metadata = {
  title: "Contact | KTP Northeastern",
  description: "Get in touch with Kappa Theta Pi at Northeastern University.",
};

// NavBar/Footer are both global via RootLayout — this page only needs its
// own single-screen content in between.
export default function ContactPage() {
  return <ContactSection />;
}
