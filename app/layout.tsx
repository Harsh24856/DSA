import type { Metadata, Viewport } from "next";
import { Figtree, Geist_Mono, Literata } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import { PatternProvider } from "@/lib/patternStore";
import { Shell } from "@/components/Shell";
import "./globals.css";
import { LOOKS } from "@/lib/looks";

const ui = Figtree({ subsets: ["latin"], variable: "--font-ui", display: "swap" });
const read = Literata({ subsets: ["latin"], variable: "--font-read", display: "swap", axes: ["opsz"] });   // headings; drawn for reading books on screens
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://dsa-visualizer-ashy-omega.vercel.app"),
  title: { default: "DSA Daily", template: "%s | DSA Daily" },
  description: "A free daily plan for LeetCode, SQL and Codeforces, with step by step visualisers, live code in the browser, and CS core subjects taught through real outages.",
  icons: { icon: [{ url: "/logo/icon-32.png", sizes: "32x32", type: "image/png" }, { url: "/logo/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/logo/apple-touch-icon.png" },
  manifest: "/manifest.webmanifest",
  openGraph: { title: "DSA Daily", description: "Know what to solve today, and see exactly why it works. A free daily placement plan with a visualiser for every LeetCode question.", type: "website", url: "/welcome" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

// sets the saved palette, mode, look, hidden sidebar (dark unless chosen otherwise) before first paint, so nothing flashes or jumps
const themeScript = `try{if(localStorage.getItem("dsa-outline")==="off")document.documentElement.dataset.outline="off";var p=localStorage.getItem("dsa-daily-palette"),m=localStorage.getItem("dsa-daily-theme");if(p&&p!=="midnight")document.documentElement.dataset.palette=p;if(m==="light"||m==="dark")document.documentElement.dataset.theme=m;else if(!m)document.documentElement.dataset.theme="dark";var l=localStorage.getItem("dsa-daily-look");if(l&&l!=="classic"){document.documentElement.dataset.look=l;document.documentElement.dataset.kind=${JSON.stringify(LOOKS.filter((x) => x.photo).map((x) => x.id))}.indexOf(l)>=0?"photo":"drawn";if(${JSON.stringify(LOOKS.filter((x) => x.light).map((x) => x.id))}.indexOf(l)>=0)document.documentElement.dataset.light="";}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${read.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <StoreProvider>
          <PatternProvider>
            <Shell>{children}</Shell>
          </PatternProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
