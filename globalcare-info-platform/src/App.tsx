import { useEffect, useState } from "react";
import { LANGUAGES, LanguagePack, LanguageCode } from "./data/corporateData";
import Header from "./components/Header";
import Hero from "./components/Hero";
import WhatWeDo from "./components/WhatWeDo";
import CurrentIntelligence from "./components/CurrentIntelligence";
import RegulatoryUpdates from "./components/RegulatoryUpdates";
import CommercialNetwork from "./components/CommercialNetwork";
import ContactSection from "./components/ContactSection";
import Footer from "./components/Footer";
import DailyBriefingPage from "./components/DailyBriefingPage";
import LandInvestmentPage from "./components/LandInvestmentPage";

function languageFromUrl(): LanguageCode {
  const code = new URLSearchParams(window.location.search).get("lang")?.slice(0, 2).toUpperCase();
  return code && Object.keys(LANGUAGES).includes(code) ? (code as LanguageCode) : "EN";
}

// The browser looks for the #section before React has rendered it, and content that loads later
// moves it, so keep it aligned briefly or until the visitor takes over.
function followHashOnLoad() {
  const id = window.location.hash.slice(1);
  const target = id && document.getElementById(id);
  if (!target) return;
  const align = () => window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 88, behavior: "instant" });
  const observer = new ResizeObserver(align);
  const events = ["wheel", "touchstart", "keydown", "pointerdown"];
  const stop = () => {
    observer.disconnect();
    window.clearTimeout(timer);
    events.forEach((name) => window.removeEventListener(name, stop));
  };
  const timer = window.setTimeout(stop, 10000);
  events.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  observer.observe(document.body);
  return stop;
}

export default function App() {
  const [lang, setLang] = useState<LanguageCode>(languageFromUrl);
  const pack: LanguagePack = LANGUAGES[lang];
  const path = window.location.pathname.replace(/\/+$/, "");
  const page = path === "/intelligence/daily" ? "daily" : path === "/land-investment" ? "land" : "home";

  // Keep ?lang= in step with the switcher so the address stays shareable.
  const changeLang = (next: LanguageCode) => {
    setLang(next);
    const url = new URL(window.location.href);
    if (page !== "land" && !url.searchParams.has("lang")) return;
    url.searchParams.set("lang", next.toLowerCase());
    window.history.replaceState(null, "", url);
  };

  useEffect(() => (page === "daily" ? undefined : followHashOnLoad()), [page]);

  return (
    <div className="min-h-screen bg-[#030611] text-slate-100 flex flex-col font-sans antialiased selection:bg-brand-gold-550 selection:text-[#030611]">
      
      {/* Navigation Header bar */}
      <Header lang={lang} setLang={changeLang} pack={pack} page={page} />

      {page === "daily" ? (
        <DailyBriefingPage lang={lang} />
      ) : page === "land" ? (
        <LandInvestmentPage lang={lang} />
      ) : (
      /* Main Corporate Core Landing Sections */
      <main className="flex-1">
        {/* 1. Hero with connected trade sphere */}
        <Hero lang={lang} pack={pack} />

        {/* 2. Four core execution capabilities */}
        <WhatWeDo lang={lang} pack={pack} />

        {/* Confirmed daily briefing only — draft/approved rows never reach this API */}
        <CurrentIntelligence lang={lang} />

        {/* 4—5. Market updates, commercial network and media */}
        <RegulatoryUpdates lang={lang} />
        <CommercialNetwork lang={lang} pack={pack} />

        {/* 6—7. Market path selector and final CTA */}
        <ContactSection lang={lang} pack={pack} />
      </main>
      )}

      {/* Prestige Legal Footer */}
      <Footer lang={lang} pack={pack} />

    </div>
  );
}
