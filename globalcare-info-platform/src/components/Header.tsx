import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ChevronDown, Globe2, Menu, X } from "lucide-react";
import { LanguagePack, LanguageCode } from "../data/corporateData";
import gciLogo from "../assets/gci-logo-header-transparent.png";

interface HeaderProps {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  pack: LanguagePack;
  page: "home" | "daily" | "land";
}

const NAV_COPY = {
  EN: { about: "About", capabilities: "Capabilities", markets: "Markets", sectors: "Sectors", insights: "Insights", contact: "Contact", marketEntry: "Market Entry", supply: "Supply Chain & Projects", ai: "AI & Business Operations", land: "Land & Industrial Investment", middleEast: "Middle East", europe: "Europe", china: "China", talk: "Talk to GCI" },
  ZH: { about: "关于", capabilities: "核心能力", markets: "市场", sectors: "行业", insights: "市场情报", contact: "联系", marketEntry: "市场进入", supply: "供应链与项目", ai: "AI 与企业运营", land: "土地与产业投资", middleEast: "中东", europe: "欧洲", china: "中国", talk: "联系 GCI" },
  AR: { about: "من نحن", capabilities: "القدرات", markets: "الأسواق", sectors: "القطاعات", insights: "المعلومات", contact: "اتصل بنا", marketEntry: "دخول السوق", supply: "سلسلة الإمداد والمشاريع", ai: "الذكاء الاصطناعي والعمليات", land: "الأراضي والاستثمار الصناعي", middleEast: "الشرق الأوسط", europe: "أوروبا", china: "الصين", talk: "تحدث مع GCI" },
  ES: { about: "Sobre GCI", capabilities: "Capacidades", markets: "Mercados", sectors: "Sectores", insights: "Inteligencia", contact: "Contacto", marketEntry: "Entrada al mercado", supply: "Cadena de suministro y proyectos", ai: "IA y operaciones", land: "Suelo e inversión industrial", middleEast: "Oriente Medio", europe: "Europa", china: "China", talk: "Hablar con GCI" }
} as const;

const LANGUAGE_OPTIONS: { code: LanguageCode; label: string; short: string }[] = [
  { code: "EN", label: "English", short: "EN" },
  { code: "ZH", label: "中文", short: "中文" },
  { code: "AR", label: "العربية", short: "AR" },
  { code: "ES", label: "Español", short: "ES" }
];

// These menu targets are not on the current homepage, so open the closest section that is.
const HOME_SECTION_FALLBACK: Record<string, string> = {
  "platform-model": "home",
  markets: "market-path-selector",
  europe: "market-path-selector",
  sectors: "what-we-do"
};

export default function Header({ lang, setLang, page }: HeaderProps) {
  const c = NAV_COPY[lang];
  const isRtl = lang === "AR";
  const [openMenu, setOpenMenu] = useState<null | "capabilities" | "markets">(null);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
        setLanguageOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const langQuery = lang === "EN" ? "" : `?lang=${lang.toLowerCase()}`;
  const landHref = `/land-investment${langQuery}`;

  const scrollTo = (menuId: string) => {
    const id = HOME_SECTION_FALLBACK[menuId] ?? menuId;
    // Homepage sections do not exist on subpages, so go back to the homepage first.
    if (page !== "home" && !(page === "land" && id === "inquiry")) {
      window.location.assign(`/${langQuery}#${id}`);
      return;
    }
    // The open mobile menu takes up page height, so close it before measuring.
    flushSync(() => {
      setOpenMenu(null);
      setMobileOpen(false);
    });
    const target = document.getElementById(id);
    if (!target) return;
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 88, behavior: "smooth" });
  };

  const links = [
    { label: c.sectors, id: "sectors" },
    { label: c.insights, id: "insights-section" },
    { label: c.contact, id: "contact-section" }
  ];

  return <header ref={headerRef} className="sticky top-0 z-50 bg-[#030611]/95 backdrop-blur-xl border-b border-brand-gold-500/10" dir={isRtl ? "rtl" : "ltr"}>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[5.5rem] flex items-center justify-between gap-5">
      <button onClick={() => page === "home" ? window.scrollTo({ top: 0, behavior: "smooth" }) : window.location.assign(`/${langQuery}`)} className="shrink-0 cursor-pointer" aria-label="GCI home">
        <img src={gciLogo} alt="GCI — Cross-Border Business Execution Platform" className="h-14 w-auto object-contain" draggable={false}/>
      </button>
      <nav className="hidden lg:flex items-center gap-1 text-sm text-brand-gold-100/80">
        <button onClick={() => scrollTo("platform-model")} className="px-3 py-3 hover:text-brand-gold-400 transition-colors cursor-pointer">{c.about}</button>
        <div className="relative">
          <button onClick={() => setOpenMenu(openMenu === "capabilities" ? null : "capabilities")} className="px-3 py-3 inline-flex items-center gap-1 hover:text-brand-gold-400 transition-colors cursor-pointer" aria-expanded={openMenu === "capabilities"}>{c.capabilities}<ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === "capabilities" ? "rotate-180" : ""}`}/></button>
          {openMenu === "capabilities" && <div className="absolute top-full left-0 min-w-64 rounded-xl border border-brand-gold-500/15 bg-[#050a15] p-2 shadow-2xl"><button onClick={() => scrollTo("what-we-do")} className="w-full text-left px-4 py-3 rounded-lg hover:bg-brand-gold-500/10">{c.marketEntry}</button><button onClick={() => scrollTo("what-we-do")} className="w-full text-left px-4 py-3 rounded-lg hover:bg-brand-gold-500/10">{c.supply}</button><button onClick={() => scrollTo("what-we-do")} className="w-full text-left px-4 py-3 rounded-lg hover:bg-brand-gold-500/10">{c.ai}</button><a href={landHref} className="block w-full text-left px-4 py-3 rounded-lg hover:bg-brand-gold-500/10">{c.land}</a></div>}
        </div>
        <div className="relative">
          <button onClick={() => setOpenMenu(openMenu === "markets" ? null : "markets")} className="px-3 py-3 inline-flex items-center gap-1 hover:text-brand-gold-400 transition-colors cursor-pointer" aria-expanded={openMenu === "markets"}>{c.markets}<ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === "markets" ? "rotate-180" : ""}`}/></button>
          {openMenu === "markets" && <div className="absolute top-full left-0 min-w-48 rounded-xl border border-brand-gold-500/15 bg-[#050a15] p-2 shadow-2xl"><button onClick={() => scrollTo("markets")} className="w-full text-left px-4 py-3 rounded-lg hover:bg-brand-gold-500/10">{c.middleEast}</button><button onClick={() => scrollTo("europe")} className="w-full text-left px-4 py-3 rounded-lg hover:bg-brand-gold-500/10">{c.europe}</button><button onClick={() => scrollTo("markets")} className="w-full text-left px-4 py-3 rounded-lg hover:bg-brand-gold-500/10">{c.china}</button></div>}
        </div>
        {links.map(x => <button key={x.id} onClick={() => scrollTo(x.id)} className="px-3 py-3 hover:text-brand-gold-400 transition-colors cursor-pointer">{x.label}</button>)}
      </nav>
      <div className="flex items-center gap-3">
        <div className="relative">
          <button onClick={() => setLanguageOpen(!languageOpen)} className="inline-flex min-w-[5.5rem] items-center justify-center gap-2 rounded-lg border border-brand-gold-500/15 bg-[#070d1d] px-3 py-2 text-xs font-semibold text-brand-gold-200 transition-colors hover:border-brand-gold-500/30 hover:text-brand-gold-400" aria-label="Select language" aria-expanded={languageOpen}>
            <Globe2 className="h-4 w-4" />
            <span>{LANGUAGE_OPTIONS.find((option) => option.code === lang)?.short}</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${languageOpen ? "rotate-180" : ""}`} />
          </button>
          {languageOpen && <div className={`absolute top-[calc(100%+.5rem)] z-50 min-w-40 rounded-xl border border-brand-gold-500/15 bg-[#050a15] p-2 shadow-2xl ${isRtl ? "left-0" : "right-0"}`}>
            {LANGUAGE_OPTIONS.map((option) => <button key={option.code} onClick={() => { setLang(option.code); setLanguageOpen(false); }} className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${lang === option.code ? "bg-brand-gold-500/15 text-brand-gold-300" : "text-brand-gold-100/75 hover:bg-brand-gold-500/10 hover:text-brand-gold-300"}`}><span>{option.label}</span>{lang === option.code && <span className="h-1.5 w-1.5 rounded-full bg-brand-gold-400" />}</button>)}
          </div>}
        </div>
        <button onClick={() => scrollTo(page === "land" ? "inquiry" : "contact-section")} className="hidden xl:inline-flex bg-brand-gold-500 hover:bg-brand-gold-400 text-[#030611] px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer">{c.talk}</button>
        <button className="lg:hidden p-2 text-brand-gold-200" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation" aria-expanded={mobileOpen}>{mobileOpen ? <X/> : <Menu/>}</button>
      </div>
    </div>
    {mobileOpen && <div className="lg:hidden border-t border-brand-gold-500/10 bg-[#030611] px-5 py-5 max-h-[calc(100vh-5.5rem)] overflow-y-auto">
      <div className="grid gap-1 text-sm">
        <button onClick={() => scrollTo("platform-model")} className="text-left py-3 text-brand-gold-100">{c.about}</button>
        <p className="pt-3 pb-1 text-[10px] uppercase tracking-[.18em] text-brand-gold-500/65">{c.capabilities}</p>
        {[c.marketEntry,c.supply,c.ai].map(x=><button key={x} onClick={() => scrollTo("what-we-do")} className="text-left py-2 pl-3 text-brand-gold-200/75">{x}</button>)}
        <a href={landHref} className="text-left py-2 pl-3 text-brand-gold-200/75">{c.land}</a>
        <p className="pt-3 pb-1 text-[10px] uppercase tracking-[.18em] text-brand-gold-500/65">{c.markets}</p>
        <button onClick={() => scrollTo("markets")} className="text-left py-2 pl-3 text-brand-gold-200/75">{c.middleEast}</button><button onClick={() => scrollTo("europe")} className="text-left py-2 pl-3 text-brand-gold-200/75">{c.europe}</button><button onClick={() => scrollTo("markets")} className="text-left py-2 pl-3 text-brand-gold-200/75">{c.china}</button>
        {links.map(x=><button key={x.id} onClick={() => scrollTo(x.id)} className="text-left py-3 text-brand-gold-100">{x.label}</button>)}
      </div>
    </div>}
  </header>;
}
