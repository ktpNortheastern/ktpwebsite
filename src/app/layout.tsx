import type { Metadata } from "next";
import { Anonymous_Pro, EB_Garamond } from "next/font/google";
import localFont from "next/font/local";
import NavBar from "@/components/layout/NavBar";
import SectionNav from "@/components/home/SectionNav";
import ConditionalFooter from "@/components/layout/ConditionalFooter";
import { CustomCursorProvider } from "@/components/motion/CustomCursor";
import SnapScrollContainer from "@/components/motion/SnapScrollContainer";
import PageTransition from "@/components/motion/PageTransition";
import "./globals.css";

const satoshi = localFont({
  variable: "--font-satoshi",
  src: [
    { path: "./fonts/satoshi/Satoshi-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/satoshi/Satoshi-Italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/satoshi/Satoshi-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/satoshi/Satoshi-MediumItalic.woff2", weight: "500", style: "italic" },
    { path: "./fonts/satoshi/Satoshi-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/satoshi/Satoshi-BoldItalic.woff2", weight: "700", style: "italic" },
    { path: "./fonts/satoshi/Satoshi-Black.woff2", weight: "900", style: "normal" },
    { path: "./fonts/satoshi/Satoshi-BlackItalic.woff2", weight: "900", style: "italic" },
  ],
});

const anonymousPro = Anonymous_Pro({
  variable: "--font-anonymous-pro",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  weight: ["600"],
});

// Link previews: every page shares opengraph-image.jpg and gets its own title
// and description filled in by Next. Don't set `openGraph` on a page, because
// that replaces everything here, picture included.
export const metadata: Metadata = {
  // Previews need full URLs. SITE_URL is read when the site is built.
  metadataBase: new URL(process.env.SITE_URL || "https://ktpneu.org"),
  title: "KTP Northeastern",
  description: "Kappa Theta Pi - Northeastern University Chapter",
  openGraph: { type: "website", siteName: "KTP Northeastern", url: "./" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${satoshi.variable} ${anonymousPro.variable} ${ebGaramond.variable} h-full antialiased`}
    >
      {/* Extensions like Grammarly add attributes to <body> before React loads.
          This only ignores mismatches on the body tag itself, not its children. */}
      <body className="min-h-full flex flex-col cursor-none" suppressHydrationWarning>
        <CustomCursorProvider>
          <PageTransition />
          <NavBar />
          <SectionNav />
          <SnapScrollContainer>
            {children}
            <ConditionalFooter />
          </SnapScrollContainer>
        </CustomCursorProvider>
      </body>
    </html>
  );
}
