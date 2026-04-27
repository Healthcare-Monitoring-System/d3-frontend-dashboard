import type { Metadata } from "next";
import { DM_Sans, Poppins } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { ScrollToTop } from "@/components/ui/ScrollToTop";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MediCare Monitoring System",
  description: "Real-time patient monitoring and healthcare management system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSans.variable} ${poppins.variable} h-full antialiased`}
    >
      <head>
        {/* Apply saved theme synchronously before React hydrates to prevent flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=JSON.parse(localStorage.getItem('theme-storage')||'{}');if(t.state&&t.state.theme==='dark')document.documentElement.classList.add('dark');}catch(e){}})()`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {/* Ambient background bubbles */}
        <div className="ui-bg-bubble ui-bg-bubble-1" aria-hidden="true" />
        <div className="ui-bg-bubble ui-bg-bubble-2" aria-hidden="true" />
        <div className="ui-bg-bubble ui-bg-bubble-3" aria-hidden="true" />
        <a href="#main-content" className="skip-nav">
          Skip to main content
        </a>
        <Providers>{children}</Providers>
        <ScrollToTop />
      </body>
    </html>
  );
}
