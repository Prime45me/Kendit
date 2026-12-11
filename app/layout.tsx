import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "./provider";
import { SeasonalExperience } from "@/components/v2/seasonal/SeasonalExperience";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050505",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.kenditscreativestudios.com"),
  title: {
    default: "Kendits Creative Studios",
    template: "%s | Kendits Creative Studios",
  },
  description: "Official website for Kendits Creative Studios.",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  openGraph: {
    title: "Kendits Creative Studios",
    description: "Official website for Kendits Creative Studios.",
    url: "https://www.kenditscreativestudios.com",
    siteName: "Kendits Creative Studios",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="msvalidate.01" content="F6481774232D2AE0801E0E05F11C9C03" />
      </head>
      <body className="font-sans bg-canvas text-text-primary min-h-screen">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <SeasonalExperience>{children}</SeasonalExperience>
        </ThemeProvider>
      </body>
    </html>
  );
}
