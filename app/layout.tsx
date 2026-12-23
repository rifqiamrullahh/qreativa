import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import { base } from "../lib/content";
export const metadata = { metadataBase: new URL(base), icons: { icon: "/q-mark.svg" } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
