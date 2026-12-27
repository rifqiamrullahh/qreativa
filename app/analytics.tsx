"use client";
import { useEffect, useState } from "react";
import { isMeasurementId } from "../lib/seo.mjs";
import "./analytics.css";

type Consent = "yes" | "no" | null;
type GAWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  __qreativaGA?: string;
} & Record<string, unknown>;

const preference = "qreativa-analytics-v1";

export default function Analytics({ id, siteOrigin, showSettings }: { id: string; siteOrigin: string; showSettings: boolean }) {
  const [consent, setConsent] = useState<Consent>(null);
  const [ready, setReady] = useState(false);
  const valid = isMeasurementId(id);
  useEffect(() => {
    if (!valid || location.origin !== siteOrigin) return;
    try {
      const saved = localStorage.getItem(preference);
      if (saved === "yes" || saved === "no") setConsent(saved);
    } catch { /* storage may be blocked */ }
    setReady(true);
  }, [valid, siteOrigin]);

  useEffect(() => {
    if (!ready || !valid) return;
    const win = window as unknown as GAWindow;
    const disableKey = "ga-disable-" + id;
    if (consent !== "yes") {
      win[disableKey] = true;
      if (win.__qreativaGA === id) {
        win.gtag?.("consent", "update", {analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"});
      }
      return;
    }
    win[disableKey] = false;
    let referrer = "";
    try {
      if (document.referrer) referrer = new URL(document.referrer).origin;
    } catch { /* do not send malformed referrer */ }
    const page = location.origin + location.pathname;
    const config = {send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: page, page_referrer: referrer};
    if (win.__qreativaGA !== id) {
      win.dataLayer = win.dataLayer || [];
      win.gtag = function () { win.dataLayer!.push(arguments); };
      win.gtag("consent", "default", {analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"});
      win.gtag("js", new Date());
      win.gtag("set", {page_location: page, page_referrer: referrer});
      win.gtag("config", id, config);
      win.__qreativaGA = id;
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
      script.id = "qreativa-google-analytics";
      document.head.appendChild(script);
    } else {
      win.gtag?.("consent", "update", {analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"});
    }
    // Only public pathname and origin are sent. Never include URL query, WA text,
    // planner form values, visitor identifiers, or the outgoing WA link.
    win.gtag?.("event", "page_view", {page_location: page, page_title: document.title, page_referrer: referrer, send_to: id});
    const click = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!target) return;
      try {
        const host = new URL((target as HTMLAnchorElement).href).hostname;
        if (host === "wa.me" || host === "api.whatsapp.com" || host === "web.whatsapp.com")
          win.gtag?.("event", "whatsapp_click", {page_location: page, send_to: id});
      } catch { /* ignore malformed links */ }
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [ready, valid, consent, id]);

  if (!valid || !ready) return null;
  function choose(value: Consent) {
    try {
      if (value) localStorage.setItem(preference, value);
      else localStorage.removeItem(preference);
    } catch { /* choice applies for the current visit */ }
    setConsent(value);
  }
  if (consent !== null) {
    return showSettings ? <div className="qr-analytics-settings"><p>Analitik opsional: {consent === "yes" ? "Aktif" : "Nonaktif"}</p><button type="button" onClick={() => choose(null)}>Ubah pilihan analitik</button></div> : null;
  }
  return (
    <aside className="qr-analytics-banner" aria-label="Pilihan analitik">
      <div><strong>Bantu kami meningkatkan katalog</strong><p>Izinkan analitik opsional untuk mengukur kunjungan dan klik konsultasi. <a href="/privasi">Kebijakan privasi</a>.</p></div>
      <div className="qr-analytics-actions"><button type="button" onClick={() => choose("no")}>Tolak</button><button type="button" onClick={() => choose("yes")}>Izinkan</button></div>
    </aside>
  );
}
