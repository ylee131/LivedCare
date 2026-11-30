import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LivedCare — Make your care plan fit your life",
    template: "%s · LivedCare",
  },
  description:
    "LivedCare helps you prepare for conversations with your healthcare team: notice what may make a care plan hard to carry out, organize your concerns, and bring clear questions.",
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#fbf8f3",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-surface focus:px-4 focus:py-3 focus:shadow-lift"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
