import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import { base } from "../lib/content";
export const viewport = { themeColor: "#003D79" };
export const metadata = {
  metadataBase: new URL(base),
  manifest: "/site.webmanifest",
  icons: { icon: "/q-mark.svg", apple: "/qreativa-180.png" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
