import { useEffect, useState, type ChangeEvent } from "react";
import type { LanguageCode } from "../data/corporateData";
import heroImage from "../assets/images/land-investment-hero.webp";
import "./LandInvestmentPage.css";

type InvestmentType = "industrial" | "logistics" | "accommodation" | "other";
type Filter = "all" | Exclude<InvestmentType, "other">;

// Illustrative figures only (AED millions) - not market data or a real project.
const EXAMPLE_MODEL = { land: "10", build: "18", other: "2", rent: "5", occ: "85", opex: "1.5" };
type ModelField = keyof typeof EXAMPLE_MODEL;

const EMPTY_FORM = { name: "", company: "", email: "", type: "" as InvestmentType | "", region: "", budget: "", requirements: "" };
type FormField = keyof typeof EMPTY_FORM;

const TYPE_LABELS: Record<InvestmentType, [string, string]> = {
  industrial: ["工业用地与工厂", "Industrial Land & Factories"],
  logistics: ["物流与仓储", "Logistics & Warehousing"],
  accommodation: ["劳工营", "Workforce Accommodation"],
  other: ["其他资产 / 独立尽调", "Other Asset / Independent Review"],
};

const MAIL_SUBJECT = "[GCI Inquiry] Land & Industrial Investment";
const waHref = (text: string) => `https://wa.me/971507188306?text=${encodeURIComponent(text)}`;
const mailHref = (text: string) =>
  `mailto:info@globalcareinfo.com?subject=${encodeURIComponent(MAIL_SUBJECT)}&body=${encodeURIComponent(text)}`;

const parseField = (field: ModelField, raw: string) => {
  const value = Number(raw);
  return Number.isFinite(value) ? Math.max(0, Math.min(value, field === "occ" ? 100 : Infinity)) : 0;
};

export default function LandInvestmentPage({ lang }: { lang: LanguageCode }) {
  // Content exists in Chinese and English; AR and ES fall back to English.
  const zh = lang === "ZH";
  const t = (zhText: string, enText: string) => (zh ? zhText : enText);
  const typeLabel = (type: InvestmentType) => t(...TYPE_LABELS[type]);
  const homeHref = lang === "EN" ? "/" : `/?lang=${lang.toLowerCase()}`;

  const [filter, setFilter] = useState<Filter>("all");
  const [form, setForm] = useState(EMPTY_FORM);
  const [model, setModel] = useState(EXAMPLE_MODEL);

  useEffect(() => {
    document.documentElement.lang = zh ? "zh-CN" : "en";
    document.title = zh ? "GCI | 企业土地与产业投资服务" : "GCI | Land & Industrial Investment Services";
  }, [zh]);

  const setField = (field: FormField) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { value } = event.target;
    setForm((prev) => ({ ...prev, [field]: value }));
  };
  const setModelField = (field: ModelField) => (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    setModel((prev) => ({ ...prev, [field]: value }));
  };
  const clampModelField = (field: ModelField) => () => setModel((prev) => ({ ...prev, [field]: String(parseField(field, prev[field])) }));

  const goInquiry = (type: InvestmentType | "") => {
    setForm((prev) => ({ ...prev, type }));
    document.getElementById("inquiry")?.scrollIntoView({ behavior: "smooth" });
  };

  const value = (field: ModelField) => parseField(field, model[field]);
  const capex = value("land") + value("build") + value("other");
  const revenue = (value("rent") * value("occ")) / 100;
  const noi = revenue - value("opex");
  const r = {
    capex,
    noi,
    yieldPct: capex > 0 ? (noi / capex) * 100 : null,
    payback: capex > 0 && noi > 0 ? capex / noi : null,
  };
  const fmt = (n: number) => n.toLocaleString(zh ? "zh-CN" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const costs = [
    { name: t("土地", "Land"), value: value("land"), color: "#c29c53" },
    { name: t("建设及审批", "Development"), value: value("build"), color: "#3c608a" },
    { name: t("其他投入", "Other"), value: value("other"), color: "#6b8c9e" },
  ];
  const landEnd = capex ? (value("land") / capex) * 100 : 0;
  const buildEnd = capex ? ((value("land") + value("build")) / capex) * 100 : 0;
  const donut = capex ? `conic-gradient(#c29c53 0 ${landEnd}%,#3c608a ${landEnd}% ${buildEnd}%,#6b8c9e ${buildEnd}% 100%)` : "#263144";
  const bars = [
    { name: t("实收租金", "Rent collected"), value: revenue, tone: "" },
    { name: t("运营成本", "Operating cost"), value: value("opex"), tone: "exp" },
    { name: t("净运营收入", "NOI"), value: noi, tone: noi < 0 ? "neg" : "net" },
  ];
  const barMax = Math.max(revenue, value("opex"), Math.abs(noi), 0.01);

  const greeting = t("您好 GCI，我想咨询土地与产业投资服务。", "Hello GCI, I would like to discuss land and industrial investment.");
  const summary = [
    greeting,
    "",
    t("联系人：", "Contact: ") + form.name,
    t("企业：", "Company: ") + form.company,
    t("邮箱：", "Email: ") + form.email,
    t("投资类型：", "Investment type: ") + (form.type ? typeLabel(form.type) : "—"),
    t("目标区域：", "Region: ") + (form.region || "—"),
    t("预算：", "Budget: ") + (form.budget || "—"),
    t("项目要求：", "Requirements: ") + (form.requirements || "—"),
  ].join("\n");
  const openWhatsApp = () => window.open(waHref(summary), "_blank", "noopener");

  return (
    <main className="land-page" id="top" lang={zh ? "zh-CN" : "en"} dir="ltr">
      {lang === "AR" && (
        <div className="lang-note">
          <div className="container" lang="ar" dir="rtl">
            هذه الصفحة متاحة حاليًا باللغتين الإنجليزية والصينية، ويُعرض المحتوى بالإنجليزية.
          </div>
        </div>
      )}
      {lang === "ES" && (
        <div className="lang-note">
          <div className="container" lang="es">
            Esta página está disponible por ahora en inglés y chino; el contenido se muestra en inglés.
          </div>
        </div>
      )}

      <section className="hero">
        <img
          className="heroimage"
          src={heroImage}
          alt="Conceptual illustration of a modern industrial park with vacant development land and factories"
        />
        <div className="container">
          <div className="breadcrumb">
            <a href={homeHref}>{t("GCI 官网", "GCI Home")}</a> / <span>{t("市场进入与企业拓展", "Market Entry & Business Expansion")}</span>{" "}
            / <span className="gold">{t("土地与产业投资", "Land & Industrial Investment")}</span>
          </div>
          <div className="herocontent">
            <div className="eyebrow">{t("GCI · 企业土地与产业投资服务", "GCI · LAND & INDUSTRIAL INVESTMENT")}</div>
            <h1 className="hero-title">
              <span>{t("从土地选址，", "FROM LAND SELECTION")}</span>
              <span>{t("到产业落地。", "TO INDUSTRIAL EXECUTION.")}</span>
            </h1>
            <h2 className="gradient" style={{ marginTop: "15px", fontSize: "clamp(21px,2.3vw,32px)" }}>
              {t("让每一项海外投资有据可依", "MAKE EVERY INVESTMENT AN INFORMED DECISION")}
            </h2>
            <p>
              {t(
                "面向中国制造企业、产业投资者及项目开发商，协调中东土地及产业资产筛选、投资可行性分析、独立法律尽调和项目落地支持。",
                "For Chinese manufacturers, industrial investors and developers: coordinated asset sourcing, feasibility analysis, independent legal due diligence and on-ground execution in the Middle East.",
              )}
            </p>
            <div className="row">
              <a className="btn" href="#inquiry">
                {t("提交投资需求 →", "Discuss Investment Needs →")}
              </a>
              <a className="btn ghost" href="#analysis">
                {t("查看投资测算", "Explore Financial Model")}
              </a>
            </div>
            <div className="herofoot">
              <span>{t("信息可核验", "Verifiable Information")}</span>
              <span>{t("独立专业核查", "Independent Review")}</span>
              <span>{t("费用与资金透明", "Transparent Payments")}</span>
            </div>
          </div>
        </div>
        <div className="photo-note">
          {t("产业园概念示意图（AI生成）· 非真实在售资产", "AI-generated industrial park illustration · Not an actual asset listing")}
        </div>
      </section>
      <div className="subnav">
        <div className="container">
          <a href="#sectors">{t("投资领域", "Investment Sectors")}</a>
          <a href="#opportunities">{t("投资机会", "Opportunities")}</a>
          <a href="#analysis">{t("投资分析", "Investment Analysis")}</a>
          <a href="#advisory">{t("专业资源", "Advisory Support")}</a>
          <a href="#legal">{t("信任与交易安全", "Trust & Transaction Safety")}</a>
          <a href="#process">{t("项目服务流程", "Project Roadmap")}</a>
          <a href="#inquiry">{t("投资需求", "Inquiry")}</a>
        </div>
      </div>
      <section className="section" id="sectors">
        <div className="container">
          <div className="sectionhead">
            <div>
              <div className="eyebrow">{t("投资领域", "Investment Sectors")}</div>
              <h2>{t("聚焦实体产业资产", "FOCUSED ON REAL INDUSTRIAL ASSETS")}</h2>
            </div>
            <p>
              {t(
                "根据企业用途、预算与运营需求筛选方向，而非从待售房源出发。",
                "Start with the business use, budget and operating needs—not with a sales inventory.",
              )}
            </p>
          </div>
          <div className="grid3">
            <article className="card sector">
              <div className="sectorhead">
                <div className="sectoricon" aria-hidden="true">
                  ▤
                </div>
                <h3>{t("工业用地与制造工厂", "Industrial Land & Factories")}</h3>
              </div>
              <p>
                {t(
                  "生产基地、新建工厂、现有工业物业及产业园选址。",
                  "Production bases, greenfield factories, existing industrial premises and industrial zones.",
                )}
              </p>
              <ul>
                <li>{t("用地性质、规划及允许建设面积", "Land use, planning and permitted floor area")}</li>
                <li>{t("电力、水务、交通及配套条件", "Utilities, access and infrastructure")}</li>
                <li>{t("建设投入与投产计划", "Development cost and operating timeline")}</li>
              </ul>
              <button type="button" className="btn ghost smallbtn" onClick={() => goInquiry("industrial")}>
                {t("咨询工业项目 →", "Discuss Industrial Projects →")}
              </button>
            </article>
            <article className="card sector">
              <div className="sectorhead">
                <div className="sectoricon" aria-hidden="true">
                  ▦
                </div>
                <h3>{t("物流园与仓储", "Logistics & Warehousing")}</h3>
              </div>
              <p>
                {t(
                  "物流园区、海外仓、配送中心及仓储用地。",
                  "Logistics parks, overseas warehouses, distribution centres and warehouse land.",
                )}
              </p>
              <ul>
                <li>{t("港口机场连接与配送半径", "Port and airport access, distribution radius")}</li>
                <li>{t("仓储面积、装卸及设施适用性", "Warehouse size, loading and facility fit")}</li>
                <li>{t("运营成本、租赁需求及退出安排", "Operating costs, demand and exit options")}</li>
              </ul>
              <button type="button" className="btn ghost smallbtn" onClick={() => goInquiry("logistics")}>
                {t("咨询物流项目 →", "Discuss Logistics Projects →")}
              </button>
            </article>
            <article className="card sector">
              <div className="sectorhead">
                <div className="sectoricon" aria-hidden="true">
                  ▥
                </div>
                <h3>{t("劳工营与员工宿舍", "Workforce Accommodation")}</h3>
              </div>
              <p>
                {t(
                  "劳工营投资、现有营地筛选及新建项目可行性研究。",
                  "Worker accommodation investment, existing camps and new development feasibility.",
                )}
              </p>
              <ul>
                <li>{t("土地用途、容量及合规条件", "Permitted use, capacity and compliance")}</li>
                <li>{t("床位投资、租金与入住率", "Cost per bed, rent and occupancy")}</li>
                <li>{t("营地运营、交通及维护成本", "Operations, transport and maintenance")}</li>
              </ul>
              <button type="button" className="btn ghost smallbtn" onClick={() => goInquiry("accommodation")}>
                {t("咨询劳工营项目 →", "Discuss Accommodation Projects →")}
              </button>
            </article>
          </div>
        </div>
      </section>
      <section className="section" id="opportunities">
        <div className="container">
          <div className="sectionhead">
            <div>
              <div className="eyebrow">{t("投资机会", "Investment Opportunities")}</div>
              <h2>{t("项目资源与需求匹配", "PROJECT SOURCING & MATCHING")}</h2>
            </div>
            <p>
              {t(
                "采用定向项目咨询模式：根据用途、预算及目标区域对接资源，不公开挂牌项目。",
                "By enquiry only: we match resources to your intended use, budget and region. Projects are not publicly listed.",
              )}
            </p>
          </div>
          <div className="card opportunity">
            <div>
              <h3>{t("选择投资方向", "Select an Investment Category")}</h3>
              <div className="filter">
                <button
                  type="button"
                  className={`chip ${filter === "all" ? "active" : ""}`}
                  aria-pressed={filter === "all"}
                  onClick={() => setFilter("all")}
                >
                  {t("全部", "All")}
                </button>
                <button
                  type="button"
                  className={`chip ${filter === "industrial" ? "active" : ""}`}
                  aria-pressed={filter === "industrial"}
                  onClick={() => setFilter("industrial")}
                >
                  {t("工业用地", "Industrial")}
                </button>
                <button
                  type="button"
                  className={`chip ${filter === "logistics" ? "active" : ""}`}
                  aria-pressed={filter === "logistics"}
                  onClick={() => setFilter("logistics")}
                >
                  {t("物流仓储", "Logistics")}
                </button>
                <button
                  type="button"
                  className={`chip ${filter === "accommodation" ? "active" : ""}`}
                  aria-pressed={filter === "accommodation"}
                  onClick={() => setFilter("accommodation")}
                >
                  {t("劳工营", "Accommodation")}
                </button>
              </div>
              <p>
                {t(
                  "确认需求并取得资源方授权后，可提供参考区域、面积区间、用途及资料核查状态等基础信息。",
                  "Once your requirements and the resource owner's authorisation are confirmed, basic information such as approximate area, size range, intended use and verification status can be shared.",
                )}
              </p>
              <div className="match-inputs">
                <label>
                  <span>{t("目标区域", "Target Region")}</span>
                  <input type="text" autoComplete="off" value={form.region} onChange={setField("region")} />
                </label>
                <label>
                  <span>{t("预算范围（选填）", "Budget Range (optional)")}</span>
                  <input type="text" autoComplete="off" value={form.budget} onChange={setField("budget")} />
                </label>
              </div>
            </div>
            <div className="empty">
              <h3>{filter === "all" ? t("全部投资方向", "All investment categories") : typeLabel(filter)}</h3>
              <p style={{ margin: "10px 0 16px" }}>
                {t(
                  "项目采用定向咨询方式对接，不在网站公开挂牌。请提交具体投资要求，由 GCI 按需求协调资源。",
                  "Projects are introduced by enquiry only and are not listed on this website. Share your requirements and GCI will coordinate suitable resources.",
                )}
              </p>
              <button type="button" className="btn smallbtn" onClick={() => goInquiry(filter === "all" ? "" : filter)}>
                {t("提交需求，安排资源匹配 →", "Request Asset Matching →")}
              </button>
            </div>
          </div>
          <div className="confidential-note">
            <span className="locksign" aria-hidden="true">
              ◇
            </span>
            <div>
              <b>{t("交易透明，不等于公开机密资料。", "Transaction transparency does not mean public disclosure.")}</b>
              <p>
                {t(
                  "具体地块位置、官方编号、产权文件及业主资料，仅在核实客户意向并获得资源方授权后按需披露。已购资产档案未来仅向获得授权的客户提供查询。",
                  "Exact location, official plot number, title documents and owner details are disclosed on a need-to-know basis after client intent and resource-owner authorisation are confirmed. Future purchased-asset records will be accessible only to authorised clients.",
                )}
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="section analysis" id="analysis">
        <div className="container">
          <div className="sectionhead">
            <div>
              <div className="eyebrow">{t("投资可行性分析", "Investment Feasibility")}</div>
              <h2>{t("看清投入、运营与回报", "UNDERSTAND COSTS, OPERATIONS & RETURNS")}</h2>
            </div>
            <p>
              {t(
                "调整假设参数，即时查看资金构成、租赁运营收益与简化回收期。",
                "Adjust assumptions to see capital allocation, leasing income and simple payback.",
              )}
            </p>
          </div>
          <div className="grid2">
            <div className="card model">
              <h3>{t("投资测算输入", "Investment Assumptions")}</h3>
              <p className="small">
                {t("示例单位：百万 AED（非报价、非市场数据）", "Illustrative units: AED millions (not market data or offers)")}
              </p>
              <div className="inputgrid">
                <label>
                  <span>{t("土地投入（百万 AED）", "Land cost (AED m)")}</span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={model.land}
                    onChange={setModelField("land")}
                    onBlur={clampModelField("land")}
                  />
                </label>
                <label>
                  <span>{t("建设及审批（百万 AED）", "Development & approvals (AED m)")}</span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={model.build}
                    onChange={setModelField("build")}
                    onBlur={clampModelField("build")}
                  />
                </label>
                <label>
                  <span>{t("其他初始投入（百万 AED）", "Other initial costs (AED m)")}</span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={model.other}
                    onChange={setModelField("other")}
                    onBlur={clampModelField("other")}
                  />
                </label>
                <label>
                  <span>{t("满租年租金收入（百万 AED）", "Annual rent at full occupancy (AED m)")}</span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={model.rent}
                    onChange={setModelField("rent")}
                    onBlur={clampModelField("rent")}
                  />
                </label>
                <label>
                  <span>{t("入住率 / 出租率（%）", "Occupancy (%)")}</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={model.occ}
                    onChange={setModelField("occ")}
                    onBlur={clampModelField("occ")}
                  />
                </label>
                <label>
                  <span>{t("年度运营成本（百万 AED）", "Annual operating costs (AED m)")}</span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={model.opex}
                    onChange={setModelField("opex")}
                    onBlur={clampModelField("opex")}
                  />
                </label>
              </div>
              <button type="button" className="btn ghost smallbtn" onClick={() => setModel(EXAMPLE_MODEL)}>
                {t("恢复示例参数", "Reset Example")}
              </button>
              <div className="notice">
                {t(
                  "此为简化的无杠杆租赁运营模型，不计融资、税费、折旧、资产升值、建设期、现金流时点及退出成本；实际项目须另行核实。",
                  "Simplified unleveraged leasing model excluding finance, tax, depreciation, appreciation, construction period, cash-flow timing and exit costs. Project-specific verification is required.",
                )}
              </div>
            </div>
            <div className="card model">
              <div className="metrics">
                <div className="metric">
                  <div className="small">{t("总投资（AED m）", "Total CAPEX (AED m)")}</div>
                  <div className="value">{fmt(r.capex)}</div>
                </div>
                <div className="metric">
                  <div className="small">{t("年运营净收入（AED m）", "Annual NOI (AED m)")}</div>
                  <div className="value">{fmt(r.noi)}</div>
                </div>
                <div className="metric">
                  <div className="small">{t("简单年化运营收益率", "Simple annual NOI yield")}</div>
                  <div className="value">{r.yieldPct === null ? "—" : `${fmt(r.yieldPct)}%`}</div>
                </div>
              </div>
              <div className="chart-grid">
                <div className="chart">
                  <h4>{t("初始投资构成", "Capital Allocation")}</h4>
                  <div
                    className="donut"
                    role="img"
                    aria-label={t("初始投资构成图", "Capital allocation chart")}
                    style={{ background: donut }}
                  />
                  <div className="legend">
                    {costs.map((c) => (
                      <div key={c.color}>
                        <span>
                          <i className="swatch" style={{ background: c.color }} />
                          {c.name}
                        </span>
                        <b>
                          {fmt(c.value)} ({Math.round(r.capex ? (c.value / r.capex) * 100 : 0)}%)
                        </b>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="chart">
                  <h4>{t("年度租赁运营（AED m）", "Annual Operations (AED m)")}</h4>
                  <div>
                    {bars.map((b) => (
                      <div className="barline" key={b.name}>
                        <div className="barlabel">
                          <span>{b.name}</span>
                          <b>{fmt(b.value)}</b>
                        </div>
                        <div className="track">
                          <div className={`bar ${b.tone}`} style={{ width: `${(Math.abs(b.value) / barMax) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="notice" style={{ padding: "8px" }}>
                    <span>{t("简单回收期：", "Simple payback: ")}</span>{" "}
                    <b>{r.payback === null ? t("不适用", "N/A") : `${fmt(r.payback)}${t(" 年", " yrs")}`}</b>
                  </div>
                </div>
              </div>
              <p className="small" style={{ marginTop: "14px" }}>
                {t(
                  "净运营收入 = 满租收入 × 出租率 − 运营成本；简单收益率 = 净运营收入 ÷ 总投资。",
                  "NOI = full-occupancy income × occupancy − operating costs. Simple yield = NOI ÷ total CAPEX.",
                )}
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="section" id="advisory">
        <div className="container">
          <div className="sectionhead">
            <div>
              <div className="eyebrow">{t("专业资源与项目执行支持", "Professional Advisory & Execution Support")}</div>
              <h2>{t("专业的人，负责专业的事。", "EXPERTISE AT EVERY STAGE OF YOUR INVESTMENT.")}</h2>
            </div>
            <p>
              {t(
                "GCI根据客户的投资需求，协调具有相关行业经验的产业投资顾问、当地地产资源、独立法律专业人士及项目执行服务机构，为企业提供从投资评估到项目落地的专业支持。",
                "GCI coordinates experienced industrial investment advisors, local real estate resources, independent legal professionals and project execution service providers according to each client's investment requirements, supporting enterprises from investment evaluation through to project implementation.",
              )}
            </p>
          </div>
          <div className="advisory-grid">
            <article className="card advisory-card">
              <div className="advisory-icon" aria-hidden="true">
                <span className="advisory-symbol">▥</span>
              </div>
              <h3>{t("产业投资咨询", "Industrial Investment Advisory")}</h3>
              <p>
                {t(
                  "协调具有相关行业经验的投资顾问，结合企业目标开展市场研究、资产筛选和投资可行性评估。",
                  "Coordinate experienced industry advisors for market research, asset screening and investment feasibility aligned with business objectives.",
                )}
              </p>
            </article>
            <article className="card advisory-card">
              <div className="advisory-icon" aria-hidden="true">
                <span className="advisory-symbol">▦</span>
              </div>
              <h3>{t("本地地产资源对接", "Local Real Estate Coordination")}</h3>
              <p>
                {t(
                  "根据用途、预算和区域匹配当地地产资源，协调项目资料、现场考察及交易相关专业支持。",
                  "Match local real estate resources to use, budget and geography; coordinate asset information, site visits and relevant professional support.",
                )}
              </p>
            </article>
            <article className="card advisory-card">
              <div className="advisory-icon" aria-hidden="true">
                <span className="advisory-symbol">§</span>
              </div>
              <h3>{t("独立法律与合规服务对接", "Independent Legal & Compliance Support")}</h3>
              <p>
                {t(
                  "根据项目需求协调具备适当资质的独立法律专业人士，提供产权核查、法律尽调、合同及交易合规审核。",
                  "Coordinate appropriately licensed independent legal professionals for title checks, due diligence, contract and transaction compliance review as required.",
                )}
              </p>
            </article>
            <article className="card advisory-card">
              <div className="advisory-icon" aria-hidden="true">
                <span className="advisory-symbol">↗</span>
              </div>
              <h3>{t("项目落地与执行协调", "Project Implementation & Coordination")}</h3>
              <p>
                {t(
                  "协调适当的项目执行服务机构，衔接企业落地、项目开发、供应链及后续运营需求。",
                  "Coordinate suitable execution providers for market entry, project development, supply chain and ongoing operating needs.",
                )}
              </p>
            </article>
          </div>
          <div className="advisory-note">
            <span>
              {t(
                "GCI负责资源及服务协调。受监管的专业服务由具备相应资质的独立机构按实际委托提供。",
                "GCI coordinates resources and services. Regulated professional services are provided by appropriately licensed independent providers under the relevant engagement.",
              )}
            </span>
            <a className="btn ghost smallbtn" href="#inquiry">
              {t("讨论您的项目 →", "Discuss Your Project →")}
            </a>
          </div>
        </div>
      </section>
      <section className="section trust-section" id="legal">
        <div className="container">
          <div className="sectionhead">
            <div>
              <div className="eyebrow">{t("为什么选择 GCI", "Why GCI")}</div>
              <h2>{t("专业服务与透明原则", "PROFESSIONAL SERVICE & TRANSPARENCY")}</h2>
            </div>
          </div>
          <div className="trust-banner compact-trust">
            <div>
              <h2 className="gradient">
                {t("信息可核验 · 费用先披露 · 资金可追溯", "VERIFIABLE INFORMATION. DISCLOSED FEES. TRACEABLE PAYMENTS.")}
              </h2>
            </div>
            <p>
              {t(
                "以客观信息和独立专业审查为依据，保护客户及资源合作方的合法权益。",
                "Grounded in objective information and independent professional review, with due regard for the rights of clients and resource providers.",
              )}
            </p>
          </div>
          <div className="trust-grid">
            <article className="card trust-card">
              <div className="trust-icon" aria-hidden="true">
                ◎
              </div>
              <h3>{t("信息可靠", "Reliable Information")}</h3>
              <p>
                {t(
                  "依据官方记录及原始资料核验项目来源、资产身份及授权，明确资料核查状态。",
                  "Check asset identity, source and authority against official records and original documents, and disclose verification status.",
                )}
              </p>
            </article>
            <article className="card trust-card">
              <div className="trust-icon" aria-hidden="true">
                §
              </div>
              <h3>{t("独立专业审查", "Independent Professional Review")}</h3>
              <p>
                {t(
                  "协调具备相应资质的独立律师及专业人士开展产权核查、法律尽调和风险评估。",
                  "Coordinate appropriately licensed independent legal and professional specialists for title checks, due diligence and risk assessment.",
                )}
              </p>
            </article>
            <article className="card trust-card">
              <div className="trust-icon" aria-hidden="true">
                ≡
              </div>
              <h3>{t("收费透明", "Transparent Fees")}</h3>
              <p>
                {t(
                  "书面列明资产价款、咨询协调费、专业服务费及其他适用费用、收费条件与收费主体。",
                  "Disclose the asset price, coordination fees, professional and other applicable fees, payment terms and recipients in writing.",
                )}
              </p>
            </article>
            <article className="card trust-card">
              <div className="trust-icon" aria-hidden="true">
                ◇
              </div>
              <h3>{t("商业信息保密", "Business Confidentiality")}</h3>
              <p>
                {t(
                  "客户资料及敏感资产信息遵循授权披露原则，按项目需要提供，保护商业利益及客户隐私。",
                  "Disclose client and sensitive asset information only with appropriate authorisation and on a need-to-know basis.",
                )}
              </p>
            </article>
          </div>
          <div className="funds-panel" id="funds">
            <div className="funds-copy">
              <div className="eyebrow">{t("交易资金管理", "Transaction Funds Management")}</div>
              <h2>{t("交易资金安全与支付规范", "PAYMENT INTEGRITY & TRANSACTION SAFEGUARDS")}</h2>
              <p>
                {t(
                  "资产交易价款与专业服务费用独立结算，款项通过合法持牌金融机构按核实后的付款条件支付。GCI 不代收或托管资产交易资金。",
                  "Asset consideration and professional fees are settled separately through duly licensed financial institutions under verified payment conditions. GCI does not collect or hold asset transaction funds.",
                )}
              </p>
              <div className="notice">
                {t(
                  "付款前须核验合同、收款主体及账户信息。付款条件未满足或账户信息发生变更时，须重新核验后方可办理。",
                  "Contracts, beneficiaries and account details must be verified before payment. Unmet payment conditions or changes to account details require renewed verification before processing.",
                )}
              </div>
            </div>
            <div className="fund-flow">
              <div className="flow-origin">
                <strong>{t("投资资金来源", "Investment Funding")}</strong>
                <span>{t("自有资金或经批准的融资 · 客户授权付款", "Own funds or approved financing · Client-authorised payment")}</span>
              </div>
              <div className="flow-arrow" aria-hidden="true">
                ↓
              </div>
              <div className="flow-channel">
                <strong>{t("持牌银行及金融机构", "Licensed Banks & Financial Institutions")}</strong>
                <span>{t("合规资金划转 · 账户核验 · 银行记录", "Compliant fund transfer · Account verification · Bank records")}</span>
              </div>
              <div className="flow-arrow" aria-hidden="true">
                ↓
              </div>
              <div className="flow-branches">
                <div>
                  <b>{t("资产交易价款", "Asset Consideration")}</b>
                  <span>
                    {t(
                      "按合同约定支付至经核验的合法收款方；适用时通过合规监管账户。",
                      "Pay the verified lawful beneficiary under the contract; use regulated escrow where applicable.",
                    )}
                  </span>
                </div>
                <div>
                  <b>{t("专业服务及法定费用", "Professional & Statutory Fees")}</b>
                  <span>
                    {t(
                      "按书面委托向相应收费主体支付，分别取得费用凭证。",
                      "Pay the appropriate fee recipient under written terms and obtain separate receipts.",
                    )}
                  </span>
                </div>
              </div>
              <p className="small">
                {t(
                  "具体支付及监管账户安排以资产类型、适用法规和交易文件为准。",
                  "Payment and escrow arrangements are subject to asset type, applicable regulations and transaction documents.",
                )}
              </p>
            </div>
          </div>
          <div className="official-strip">
            <div>
              <h3>{t("官方信息核验", "Official Verification Resources")}</h3>
              <p className="small">
                {t(
                  "通过适用政府及监管机构的官方渠道独立核验资产与相关资质。链接仅供查询，不代表 GCI 与上述机构存在合作关系。",
                  "Independently verify assets and relevant credentials through applicable government and regulatory channels. Links are for reference only and do not imply any affiliation with GCI.",
                )}
              </p>
            </div>
            <div className="official-links">
              <a target="_blank" rel="noopener" href="https://dubailand.gov.ae/en/eservices/verify-title-deed-overview/">
                {t("DLD 产权核验 ↗", "DLD Title Verification ↗")}
              </a>
              <a target="_blank" rel="noopener" href="https://dubailand.gov.ae/en/eservices/property-status-overview/">
                {t("DLD 资产状态 ↗", "DLD Property Status ↗")}
              </a>
              <a target="_blank" rel="noopener" href="https://dubailand.gov.ae/en/eservices/property-sale-registration/">
                {t("DLD 交易登记 ↗", "DLD Sale Registration ↗")}
              </a>
              <a
                target="_blank"
                rel="noopener"
                href="https://dubailand.gov.ae/en/eservices/real-estate-project-status-landing/real-estate-project-status"
              >
                {t("DLD 项目及监管账户 ↗", "DLD Project & Escrow ↗")}
              </a>
              <a target="_blank" rel="noopener" href="https://centralbank.ae/en/licensing/">
                {t("央行持牌机构名录 ↗", "CBUAE Licensed Institutions ↗")}
              </a>
            </div>
          </div>
          <p className="small trust-disclosure">
            {t(
              "服务范围及责任边界：GCI 不作为地产销售商，不直接参与地产买卖；具体地产交易由具备相应资质的机构办理。GCI 按实际委托及适用资质提供资源与项目协调。法律及受监管专业服务由具备相应资质的独立机构提供。GCI 不提供资金托管、换汇、放贷或投资收益担保。",
              "Scope & responsibility: GCI is not a real estate seller and does not buy or sell property; property transactions are handled by appropriately licensed firms. GCI provides resource and project coordination subject to the actual engagement and permitted activities. Legal and regulated professional services are delivered by appropriately licensed independent providers. GCI does not provide custody, currency exchange, lending or investment return guarantees.",
            )}
          </p>
        </div>
      </section>
      <section className="section" id="process">
        <div className="container">
          <div className="sectionhead">
            <div>
              <div className="eyebrow">{t("全流程投资服务", "End-to-End Investment Services")}</div>
              <h2>{t("从投资规划到项目落地", "FROM INVESTMENT PLANNING TO PROJECT EXECUTION")}</h2>
            </div>
            <p>
              {t(
                "涵盖产业资产筛选、交易协调、项目开发及后续运营支持。",
                "From industrial asset sourcing and transaction coordination to development and ongoing operational support.",
              )}
            </p>
          </div>
          <div className="roadmap">
            <article className="card roadstep">
              <span className="stepnum">01</span>
              <h3>{t("投资需求与目标确认", "Investment Objectives")}</h3>
              <p>{t("明确企业用途、预算、目标区域及项目计划。", "Define business use, budget, target area and project plan.")}</p>
            </article>
            <article className="card roadstep">
              <span className="stepnum">02</span>
              <h3>{t("资产筛选与资源匹配", "Asset Sourcing & Matching")}</h3>
              <p>{t("匹配产业资产资源，协调资料及实地考察。", "Match industrial assets and coordinate documentation and site visits.")}</p>
            </article>
            <article className="card roadstep">
              <span className="stepnum">03</span>
              <h3>{t("投资评估与独立尽调", "Feasibility & Due Diligence")}</h3>
              <p>
                {t(
                  "协调投资测算、可行性评估及独立专业审查。",
                  "Coordinate financial modelling, feasibility assessment and independent review.",
                )}
              </p>
            </article>
            <article className="card roadstep">
              <span className="stepnum">04</span>
              <h3>{t("交易协调与手续办理", "Transaction Coordination")}</h3>
              <p>
                {t(
                  "协调合同、适用审批和登记手续，核对相关权利文件。",
                  "Coordinate contracts, applicable approvals and registration, and check relevant rights documentation.",
                )}
              </p>
            </article>
            <article className="card roadstep">
              <span className="stepnum">05</span>
              <h3>{t("项目开发与运营支持", "Development & Operations")}</h3>
              <p>
                {t(
                  "衔接项目开发、企业落地、供应链及后续运营服务。",
                  "Connect project development, market entry, supply chain and ongoing operations.",
                )}
              </p>
            </article>
          </div>
          <div className="road-cta">
            <p className="small">
              {t(
                "具体服务范围、流程及文件以书面委托、适用规定及独立专业意见为准。",
                "Scope, procedures and documentation are subject to written engagement, applicable requirements and independent professional advice.",
              )}
            </p>
            <a className="btn" href="#inquiry">
              {t("咨询投资项目 →", "Discuss Your Project →")}
            </a>
          </div>
        </div>
      </section>
      <section className="section" id="inquiry">
        <div className="container inquiry">
          <div>
            <div className="eyebrow">{t("联系我们", "Get In Touch")}</div>
            <h2>{t("告诉我们您的投资计划", "TELL US ABOUT YOUR INVESTMENT PLAN")}</h2>
            <p style={{ marginTop: "15px" }}>
              {t(
                "无论您正在筛选工业用地、寻找仓库，还是评估劳工营投资，都可先明确需求，再协调合适的资源和专业服务。",
                "Whether sourcing industrial land, finding a warehouse or evaluating accommodation investment, start with your requirements.",
              )}
            </p>
            <div className="contact">
              <a href={mailHref(greeting)}>info@globalcareinfo.com</a>
              <a href={waHref(greeting)} target="_blank" rel="noopener">
                WhatsApp +971 50 718 8306
              </a>
              <p className="small">
                Dubai Traders Market, 2317-1, Jebel Ali
                <br />
                Dubai, United Arab Emirates
              </p>
            </div>
          </div>
          <form
            className="card formcard"
            onSubmit={(e) => {
              e.preventDefault();
              openWhatsApp();
            }}
          >
            <div className="inputgrid">
              <label>
                <span>{t("联系人 *", "Contact Name *")}</span>
                <input name="name" required autoComplete="name" value={form.name} onChange={setField("name")} />
              </label>
              <label>
                <span>{t("企业名称 *", "Company *")}</span>
                <input name="company" required autoComplete="organization" value={form.company} onChange={setField("company")} />
              </label>
              <label>
                <span>{t("商务邮箱 *", "Business Email *")}</span>
                <input name="email" type="email" required autoComplete="email" value={form.email} onChange={setField("email")} />
              </label>
              <label>
                <span>{t("投资类型 *", "Investment Type *")}</span>
                <select name="type" required value={form.type} onChange={setField("type")}>
                  <option value="">{t("请选择", "Select")}</option>
                  <option value="industrial">{t("工业用地与工厂", "Industrial Land & Factories")}</option>
                  <option value="logistics">{t("物流与仓储", "Logistics & Warehousing")}</option>
                  <option value="accommodation">{t("劳工营", "Workforce Accommodation")}</option>
                  <option value="other">{t("其他资产 / 独立尽调", "Other Asset / Independent Review")}</option>
                </select>
              </label>
              <label>
                <span>{t("目标国家 / 区域", "Target Country / Region")}</span>
                <input name="region" value={form.region} onChange={setField("region")} />
              </label>
              <label>
                <span>{t("预算（AED 或其他币种）", "Budget (AED or other currency)")}</span>
                <input name="budget" value={form.budget} onChange={setField("budget")} />
              </label>
            </div>
            <label>
              <span>{t("面积、用途及项目要求", "Area, Use & Project Requirements")}</span>
              <textarea name="requirements" value={form.requirements} onChange={setField("requirements")} />
            </label>
            <div className="row">
              <button className="btn" type="submit">
                {t("通过 WhatsApp 发送 →", "Continue in WhatsApp →")}
              </button>
              <button
                className="btn ghost"
                type="button"
                onClick={(e) => {
                  if (e.currentTarget.form?.reportValidity()) window.location.href = mailHref(summary);
                }}
              >
                {t("通过邮件发送 →", "Continue by Email →")}
              </button>
            </div>
            <div className="notice">
              {t(
                "本页面不会提交或保存您填写的资料。点击后将打开 WhatsApp 或您的邮件应用并预填内容，需由您在其中确认发送。",
                "This page does not submit or store your details. The buttons open WhatsApp or your email app with the text pre-filled; your enquiry is sent only when you press send there.",
              )}
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
