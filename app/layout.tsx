import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import { base } from "../lib/content";
export const viewport = { themeColor: "#003D79" };
// Search Console verification is a public ownership token, scoped to the current primary site.
const verification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
  (base === "https://qreativa-trial.odd-marjoram.workers.dev" ? "4189qyEaT_o8QTg9ABXyukasNLP4rn0OTRYZyXsPIiM" : "");
export const metadata = {
  metadataBase: new URL(base),
  manifest: "/site.webmanifest",
  ...(verification && /^[A-Za-z0-9_-]+$/.test(verification) ? { verification: { google: verification } } : {}),
  icons: { icon: "/q-mark.svg", apple: "/qreativa-180.png" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}