import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useInView, useMotionValue, useSpring, useTransform, AnimatePresence } from "motion/react";
import {
  ArrowRight, Check, Sparkles, Zap, Bot, Building2, ShieldCheck, BarChart3, Workflow,
  Smartphone, PlugZap, FileText, ScrollText, Search, Brain, TrendingUp, Wallet,
  Truck, ClipboardCheck, FileCheck2, PackageCheck, Users, Briefcase, UserCog, Cog, LineChart,
  Lock, KeyRound, Database, Receipt, Layers, Phone, Mail, Menu, Activity,
  CheckCircle2, AlertTriangle, IndianRupee, ChevronRight, Sun, Moon, Network, Settings, BarChart2,
  Gauge, CalendarClock, GitBranch, Layers3,
  PenTool, SprayCan, Coffee, Gift, Cookie, Refrigerator, Mouse, Wrench, Leaf,
  HardHat, Footprints, Megaphone, Shirt, Lightbulb, PartyPopper, Armchair,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
const logoLight = { url: "/tradenxt-logo-light.svg" };
const logoDark = { url: "/tradenxt-logo-dark.svg" };
const CLIENT_LOGIN_URL = (import.meta.env.VITE_LOGIN_URL || "http://localhost:5175") + "/client-login"
const VENDOR_LOGIN_URL = (import.meta.env.VITE_LOGIN_URL || "http://localhost:5175") + "/vendor-login";
// e-Shop (Price Discovery Portal) — anonymous B2B catalogue + RFQ. Env-driven
// like the login URLs; defaults to the eshop dev server (Vite port 5173).
const ESHOP_URL = import.meta.env.VITE_ESHOP_URL || "http://localhost:5173";

/* =========================================================================
   THEME
   ========================================================================= */
function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  useEffect(() => {
    const stored = (localStorage.getItem("tnxt-theme") as "light" | "dark") || "dark";
    setTheme(stored);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.dataset.theme = theme;
    localStorage.setItem("tnxt-theme", theme);
  }, [theme]);
  return { theme, toggle: () => setTheme(t => (t === "light" ? "dark" : "light")) };
}

/* =========================================================================
   PRIMITIVES
   ========================================================================= */

function Reveal({ children, delay = 0, y = 24 }: { children: React.ReactNode; delay?: number; y?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Counter({ to, suffix = "", prefix = "", decimals = 0 }: { to: number; suffix?: string; prefix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration: 1.6, bounce: 0 });
  const display = useTransform(spring, (v) => `${prefix}${v.toFixed(decimals)}${suffix}`);
  useEffect(() => { if (inView) mv.set(to); }, [inView, to, mv]);
  return <motion.span ref={ref}>{display}</motion.span>;
}

function HoverWhiteBtn({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  const [hovered, setHovered] = useState(false);
  return (
    <a
      href={href}
      className={className}
      style={{ background: hovered ? "#ffffff" : "linear-gradient(135deg, #fef9c3, #fefce8)" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
    </a>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-card px-3 py-1 text-xs font-semibold tracking-wide uppercase text-foreground">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--electric)]" />
      {children}
    </span>
  );
}

/* =========================================================================
   NAV
   ========================================================================= */

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: "Platform", href: "#platform" },
    { label: "Solutions", href: "#solutions" },
    { label: "AI Intelligence", href: "#ai" },
    { label: "Resources", href: "#resources" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ];

  const isDark = theme === "dark";
  const shellBg = scrolled
    ? isDark
      ? "bg-[#0A1224]/80 backdrop-blur-xl border-b border-white/10"
      : "bg-white/80 backdrop-blur-xl border-b border-[var(--border)]"
    : "bg-transparent";
  const linkColor = isDark ? "text-white/70 hover:text-white" : "text-foreground/75 hover:text-foreground";
  const iconColor = isDark ? "text-white" : "text-foreground";

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${shellBg}`}>
      <div className="container-page flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2">
          <img
            src={isDark ? logoDark.url : logoLight.url}
            alt="TradeNXT"
            className="h-8 md:h-9 w-auto"
          />
        </a>
        <nav className="hidden lg:flex items-center gap-1">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`px-3 py-2 text-sm font-medium transition-colors ${linkColor}`}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => navigate("/eshop")}
            className={`h-8 rounded-lg px-3 text-xs font-semibold transition-all duration-300 hover:-translate-y-0.5 ${
              isDark ? "bg-white/10 text-white hover:bg-white/20" : "bg-muted text-foreground border border-[var(--border)] hover:border-[var(--electric)]/40"
            }`}
          >
            E-shop
          </button>
          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className={`h-9 w-9 grid place-items-center rounded-full border transition-colors ${
              isDark
                ? "border-white/15 bg-white/5 text-white hover:bg-white/10"
                : "border-[var(--border)] bg-card text-foreground hover:bg-muted"
            }`}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <a href={ESHOP_URL} className="inline-flex items-center gap-1.5 justify-center h-8 rounded-lg px-3 text-xs font-semibold text-white transition-all duration-300 hover:brightness-110 hover:-translate-y-0.5" style={{background: "var(--emerald)"}}>
            <Store className="h-3.5 w-3.5" /> e-Shop
          </a>
          <a href={CLIENT_LOGIN_URL} className="inline-flex items-center justify-center h-8 rounded-lg px-3 text-xs font-semibold text-indigo-700 transition-all duration-300 hover:brightness-110 hover:-translate-y-0.5" style={{background: "linear-gradient(135deg, #ede9fe, #f5f3ff)"}}>
            Client Login
          </a>
          <HoverWhiteBtn href={VENDOR_LOGIN_URL} className="inline-flex items-center justify-center h-8 rounded-lg px-3 text-xs font-semibold text-amber-700 transition-all duration-300 hover:-translate-y-0.5">
            Vendor Login
          </HoverWhiteBtn>
        </div>
        <button
          className={`md:hidden p-2 -mr-2 ${iconColor}`}
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={`md:hidden overflow-hidden border-t ${
              isDark ? "bg-[#0A1224] border-white/10" : "bg-card border-[var(--border)]"
            }`}
          >
            <div className="container-page py-4 flex flex-col gap-1">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`py-2 ${isDark ? "text-white/80" : "text-foreground"}`}
                >
                  {l.label}
                </a>
              ))}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => navigate("/eshop")}
                  className={`flex-1 inline-flex items-center justify-center h-8 rounded-lg px-3 text-xs font-semibold ${
                    isDark ? "bg-white/10 text-white" : "bg-muted text-foreground border border-[var(--border)]"
                  }`}
                >
                  E-shop
                </button>
                <button
                  onClick={toggle}
                  aria-label="Toggle theme"
                  className={`h-9 w-9 grid place-items-center rounded-full border ${
                    isDark ? "border-white/15 text-white" : "border-[var(--border)] text-foreground"
                  }`}
                >
                  {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
                <a href={ESHOP_URL} className="flex-1 inline-flex items-center gap-1.5 justify-center h-8 rounded-lg px-3 text-xs font-semibold text-white transition-all duration-300" style={{background: "var(--emerald)"}}>
                  <Store className="h-3.5 w-3.5" /> e-Shop
                </a>
                <a href={CLIENT_LOGIN_URL} className="flex-1 inline-flex items-center justify-center h-8 rounded-lg px-3 text-xs font-semibold text-indigo-700 transition-all duration-300" style={{background: "linear-gradient(135deg, #ede9fe, #f5f3ff)"}}>
                  Client Login
                </a>
                <HoverWhiteBtn href={VENDOR_LOGIN_URL} className="flex-1 inline-flex items-center justify-center h-8 rounded-lg px-3 text-xs font-semibold text-amber-700 transition-all duration-300">
                  Vendor Login
                </HoverWhiteBtn>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* =========================================================================
   HERO + DASHBOARD MOCKUP
   ========================================================================= */

function DashboardMockup() {
  return (
    <div className="relative">
      {/* Glow */}
      <div className="absolute -inset-6 bg-[var(--gradient-hero)] blur-3xl opacity-70 -z-10" />
      <div className="rounded-2xl border border-[var(--border)] bg-card shadow-elev overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border)] bg-muted">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--emerald)]" />
            <span className="text-xs font-semibold text-foreground">
              TradeNXT<sup className="text-[7px]">™</sup> Command Center
            </span>
          </div>
          <span className="text-[10px] font-medium text-[var(--muted-foreground)]">Live • Q3 FY26</span>
        </div>

        {/* Top KPIs */}
        <div className="grid grid-cols-3 gap-3 p-4 border-b border-[var(--border)]">
          {[
            { label: "Annual Savings", value: "₹18.4 L", trend: "+24%", icon: IndianRupee, tone: "var(--emerald)" },
            { label: "Cycle Time ↓", value: "60%", trend: "−8d", icon: Activity, tone: "var(--electric)" },
            { label: "On-Time Delivery", value: "95%", trend: "+5%", icon: Truck, tone: "var(--navy-deep)" },
          ].map((k) => (
            <div key={k.label} className="rounded-xl bg-muted border border-[var(--border)] p-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium text-[var(--muted-foreground)]">{k.label}</span>
                <k.icon className="h-3.5 w-3.5" style={{ color: k.tone as string }} />
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-lg font-bold text-foreground font-display">{k.value}</span>
                <span className="text-[10px] font-semibold text-[var(--emerald)]">{k.trend}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div className="px-4 pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-foreground">Spend vs Budget</span>
            <div className="flex gap-1.5">
              <span className="flex items-center gap-1 text-[10px] text-[var(--muted-foreground)]"><span className="h-1.5 w-1.5 rounded-full bg-[var(--electric)]"/>Spend</span>
              <span className="flex items-center gap-1 text-[10px] text-[var(--muted-foreground)]"><span className="h-1.5 w-1.5 rounded-full bg-[var(--emerald)]"/>Budget</span>
            </div>
          </div>
          <svg viewBox="0 0 320 100" className="w-full h-24">
            <defs>
              <linearGradient id="dm-g1" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--electric)" stopOpacity="0.35"/>
                <stop offset="100%" stopColor="var(--electric)" stopOpacity="0"/>
              </linearGradient>
            </defs>
            <path d="M0,70 C30,55 50,60 80,48 C110,36 140,42 170,30 C200,18 240,28 280,18 L320,12 L320,100 L0,100 Z" fill="url(#dm-g1)"/>
            <path d="M0,70 C30,55 50,60 80,48 C110,36 140,42 170,30 C200,18 240,28 280,18 L320,12" stroke="var(--electric)" strokeWidth="2" fill="none"/>
            <path d="M0,80 C40,76 80,72 120,68 C160,64 200,58 240,52 C280,46 300,42 320,40" stroke="var(--emerald)" strokeWidth="2" strokeDasharray="4 4" fill="none"/>
          </svg>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-3 px-4 py-4 border-t border-[var(--border)] mt-2">
          {[
            { label: "Cost ↓", value: "40%" },
            { label: "Vendors", value: "52" },
            { label: "Open Orders", value: "127" },
            { label: "Budget Used", value: "72%" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-[10px] text-[var(--muted-foreground)]">{s.label}</div>
              <div className="text-sm font-bold text-foreground font-display">{s.value}</div>
            </div>
          ))}
        </div>

        {/* Activity */}
        <div className="px-4 pb-4">
          <div className="text-xs font-semibold text-foreground mb-2">Recent Procurement Activity</div>
          <div className="space-y-1.5">
            {[
              { icon: CheckCircle2, color: "var(--emerald)", t: "PO #4821 approved", s: "Mumbai Plant • ₹2.4L" },
              { icon: Bot, color: "var(--electric)", t: "AI re-order: Industrial Lubricant", s: "Predicted shortage in 6 days" },
              { icon: AlertTriangle, color: "#F59E0B", t: "Budget threshold reached", s: "Maintenance • 85% utilized" },
            ].map((a, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.15 }}
                className="flex items-center gap-2.5 rounded-lg bg-muted px-2.5 py-2"
              >
                <a.icon className="h-3.5 w-3.5 shrink-0" style={{ color: a.color }} />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-foreground truncate">{a.t}</div>
                  <div className="text-[10px] text-[var(--muted-foreground)] truncate">{a.s}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating chips */}
      <motion.div
        className="absolute -left-6 top-24 hidden sm:flex items-center gap-2 rounded-full bg-card border border-[var(--border)] px-3 py-1.5 shadow-card animate-float"
      >
        <Sparkles className="h-3.5 w-3.5 text-[var(--electric)]" />
        <span className="text-xs font-semibold text-foreground">AI saved ₹1.2L this week</span>
      </motion.div>
      <motion.div
        className="absolute -right-4 bottom-20 hidden sm:flex items-center gap-2 rounded-full bg-[var(--navy-deep)] text-white px-3 py-1.5 shadow-elev animate-float"
        style={{ animationDelay: "1.5s" } as React.CSSProperties}
      >
        <ShieldCheck className="h-3.5 w-3.5 text-[var(--emerald)]" />
        <span className="text-xs font-semibold">SOC-ready</span>
      </motion.div>
    </div>
  );
}

function Hero() {
  return (
    <section id="top" className="relative pt-20 pb-20 lg:pt-24 lg:pb-28 overflow-hidden">
      <div className="absolute inset-0 bg-[var(--gradient-hero)] -z-10" />
      <div className="absolute inset-0 surface-grid opacity-[0.35] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] -z-10" />
      <div className="container-page grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white/70 backdrop-blur px-3 py-1 text-xs font-semibold text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-[var(--electric)]" />
              AI-Native Procurement • Built for Indian Enterprises
            </span>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-5 text-5xl md:text-6xl lg:text-[72px] lg:leading-[1.02] font-bold text-foreground tracking-tight">
              India's <span className="text-gradient-brand">AI-Native</span> B2B Procurement Platform
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 text-lg md:text-xl text-[var(--muted-foreground)] leading-relaxed max-w-xl">
              TradeNXT unifies fragmented indirect procurement operations into a single intelligent command center —
              automating approvals, controlling spending, optimizing vendors, and delivering measurable savings.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-8 flex flex-wrap gap-3 items-center">
              <a href="#demo" className="inline-flex items-center justify-center gap-2 h-11 rounded-lg px-6 text-sm font-semibold text-white transition-all duration-300 hover:brightness-110 hover:-translate-y-0.5" style={{background: "var(--electric)"}}>
                Schedule a Demo <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#platform" className="inline-flex items-center justify-center h-11 rounded-lg px-6 text-sm font-semibold text-[var(--navy-deep)] bg-white border border-[var(--border)] transition-all duration-300 hover:border-[var(--electric)]/40 hover:-translate-y-0.5">
                Explore Platform
              </a>
              <a href={ESHOP_URL} className="inline-flex items-center justify-center gap-2 h-11 rounded-lg px-6 text-sm font-semibold text-white transition-all duration-300 hover:brightness-110 hover:-translate-y-0.5" style={{background: "var(--emerald)"}}>
                <Store className="h-4 w-4" /> Browse e-Shop
              </a>
              <a href={CLIENT_LOGIN_URL} className="inline-flex items-center justify-center h-11 rounded-lg px-6 text-sm font-semibold text-indigo-700 transition-all duration-300 hover:brightness-110 hover:-translate-y-0.5" style={{background: "linear-gradient(135deg, #ede9fe, #f5f3ff)"}}>
                Client Login
              </a>
              <HoverWhiteBtn href={VENDOR_LOGIN_URL} className="inline-flex items-center justify-center h-11 rounded-lg px-6 text-sm font-semibold text-amber-700 transition-all duration-300 hover:-translate-y-0.5">
                Vendor Login
              </HoverWhiteBtn>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl">
              {[
                { v: "₹25L+", l: "Annual Savings" },
                { v: "60%", l: "Faster Procurement" },
                { v: "95%", l: "SLA Fulfillment" },
                { v: "99.9%", l: "Platform Uptime" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="text-2xl font-bold text-foreground font-display">{s.v}</div>
                  <div className="text-xs text-[var(--muted-foreground)] mt-1">{s.l}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
        <div className="lg:col-span-6">
          <Reveal delay={0.2} y={32}>
            <DashboardMockup />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   TRUST
   ========================================================================= */

function Trust() {
  const industries = ["Manufacturing", "Healthcare", "Hospitality", "Corporate", "Retail", "Education"];
  return (
    <section className="py-16 bg-muted border-y border-[var(--border)]">
      <div className="container-page">
        <Reveal>
          <p className="text-center text-sm font-semibold tracking-wide uppercase text-[var(--muted-foreground)]">
            Enterprise-grade procurement trusted by modern Indian businesses
          </p>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {industries.map((i, idx) => (
            <Reveal key={i} delay={idx * 0.05}>
              <div className="rounded-xl border border-[var(--border)] bg-card px-4 py-5 text-center text-sm font-semibold text-foreground hover-lift">
                {i}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   PROBLEM
   ========================================================================= */

function Problem() {
  const cards = [
    {
      icon: Network,
      t: "Vendor Proliferation",
      d: "An average enterprise managing 500+ employees across 5 locations deals with 40–80 consumable vendors — no unified governance, no consolidated billing, no performance visibility.",
      stat: "₹50B+",
      statLabel: "India's enterprise consumables market — a $50B+ opportunity hiding in plain sight",
    },
    {
      icon: Settings,
      t: "Price Leakage",
      d: "Each location buys independently, paying spot prices instead of contracted rates. No catalogue standardisation means each site pays differently for the same SKU — leakage goes undetected until audit.",
      stat: "40–80",
      statLabel: "Vendors managed per enterprise — consolidated to one platform with TradeNXT",
    },
    {
      icon: BarChart2,
      t: "Compliance Risk",
      d: "Non-GST vendors and shadow procurement expose the enterprise to audit risk and ITC disallowances. No standardised SKU catalogue means quality inconsistency across every site.",
      stat: "10–20%",
      statLabel: "Verifiable annual savings per enterprise delivered from day one of deployment",
    },
  ];
  return (
    <section className="py-24">
      <div className="container-page">
        <div className="max-w-3xl">
          <Reveal><SectionLabel>The Problem</SectionLabel></Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold text-foreground">
              Enterprise Procurement is Broken. <span className="text-gradient-brand">We Fixed It.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-4 text-lg text-[var(--muted-foreground)]">
              Most Indian enterprises manage consumable procurement through Excel sheets, WhatsApp messages,
              paper indents, and disconnected vendor relationships — costing crores in inefficiency,
              compliance risk, and missed savings.
            </p>
          </Reveal>
        </div>
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {cards.map((c, i) => (
            <Reveal key={c.t} delay={i * 0.06}>
              <div className="h-full flex flex-col rounded-2xl border border-[var(--border)] bg-card p-7 hover-lift">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[var(--electric)]/15 to-[var(--emerald)]/15 border border-[var(--border)] grid place-items-center">
                  <c.icon className="h-5 w-5 text-[var(--electric)]" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-foreground">{c.t}</h3>
                <p className="mt-3 text-sm text-[var(--muted-foreground)] leading-relaxed flex-1">{c.d}</p>
                <div className="mt-6 pt-5 border-t border-[var(--border)]">
                  <div className="text-2xl font-bold text-gradient-brand font-display">{c.stat}</div>
                  <div className="mt-1 text-xs text-[var(--muted-foreground)] leading-relaxed">{c.statLabel}</div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   PLATFORM CAPABILITIES
   ========================================================================= */

function Capabilities() {
  const features = [
    { icon: Building2, t: "Multi-Tenant Architecture", d: "Isolated workspaces per entity, location and business unit.", b: "Cloud Native" },
    { icon: Brain, t: "Smart Catalogue Intelligence", d: "AI-curated SKUs with normalized vendor data.", b: "AI Powered" },
    { icon: Workflow, t: "Approval Workflows", d: "Configurable hierarchies, delegations and escalations.", b: "Real-Time BI" },
    { icon: BarChart3, t: "Budget Analytics", d: "Live spend tracking against budgets across cost centers.", b: "Real-Time BI" },
    { icon: ShieldCheck, t: "SLA Fulfillment Engine", d: "Track vendor delivery SLAs and auto-trigger penalties.", b: "AI Powered" },
    { icon: Smartphone, t: "Mobile Procurement", d: "Native iOS & Android — request, approve, receive anywhere.", b: "Mobile First" },
    { icon: PlugZap, t: "ERP Integrations", d: "SAP, Oracle, Tally, Zoho, Microsoft Dynamics ready.", b: "ERP Ready" },
    { icon: FileText, t: "Procurement Reports", d: "200+ pre-built reports plus a custom report builder.", b: "Real-Time BI" },
    { icon: Lock, t: "Audit & Compliance", d: "GST-ready, immutable audit trails, SOC-grade controls.", b: "Cloud Native" },
  ];
  return (
    <section id="platform" className="py-24 bg-muted border-y border-[var(--border)]">
      <div className="container-page">
        <div className="max-w-3xl">
          <Reveal><SectionLabel>Platform</SectionLabel></Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold text-foreground">
              <span className="whitespace-nowrap">One Platform. Every Procurement Need.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-4 text-lg text-[var(--muted-foreground)]">
              Nine deeply integrated modules — designed to replace your patchwork of spreadsheets, emails and legacy tools.
            </p>
          </Reveal>
        </div>
        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <Reveal key={f.t} delay={(i % 3) * 0.05}>
              <div className="group h-full rounded-2xl border border-[var(--border)] bg-card p-6 hover-lift">
                <div className="flex items-start justify-between">
                  <div className="h-12 w-12 rounded-xl grid place-items-center bg-[var(--navy-deep)] text-white group-hover:bg-[var(--electric)] transition-colors">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold tracking-wide uppercase px-2 py-1 rounded-md bg-muted text-[var(--electric)] border border-[var(--border)]">
                    {f.b}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-foreground">{f.t}</h3>
                <p className="mt-2 text-sm text-[var(--muted-foreground)] leading-relaxed">{f.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   AI INTELLIGENCE
   ========================================================================= */

function AIIntelligence() {
  const cards = [
    { icon: Sparkles, t: "Auto-Suggest Engine", d: "AI-driven procurement recommendations based on demand patterns." },
    { icon: Zap, t: "Auto-Reorder Intelligence", d: "Predict shortages before they happen and trigger reorders." },
    { icon: Layers, t: "Frequently Bought Together", d: "Smart bundled recommendations to consolidate spend." },
    { icon: Wallet, t: "Budget Sentinel", d: "Prevent overspending before approvals are even raised." },
    { icon: Search, t: "Natural Language Search", d: "Search products and POs in plain English." },
    { icon: TrendingUp, t: "Vendor Performance Scoring", d: "Automatically evaluate suppliers across price, quality, SLA." },
    { icon: Brain, t: "Demand Forecasting", d: "Predict procurement demand 2–4 weeks ahead with ML models." },
  ];
  return (
    <section id="ai" className="relative py-24 bg-[var(--navy-deep)] text-white overflow-hidden">
      <div className="absolute inset-0 -z-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(800px 400px at 80% 10%, color-mix(in oklab, var(--electric) 50%, transparent), transparent 60%), radial-gradient(600px 300px at 10% 90%, color-mix(in oklab, var(--emerald) 30%, transparent), transparent 60%)",
        }}
      />
      <div className="container-page relative">
        <div className="max-w-3xl">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--emerald)]" /> AI Intelligence
            </span>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold">
              <span className="whitespace-nowrap">Procurement That <span className="text-gradient-brand">Thinks Ahead</span> of You.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-4 text-lg text-white/70">
              Seven AI engines work in concert behind every requisition — turning raw transaction data into foresight.
            </p>
          </Reveal>
        </div>
        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cards.map((c, i) => (
            <Reveal key={c.t} delay={(i % 3) * 0.05}>
              <div className="relative h-full rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-6 overflow-hidden group hover:border-[var(--electric)]/50 transition-colors">
                <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[var(--electric)]/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="h-12 w-12 rounded-xl grid place-items-center bg-gradient-to-br from-[var(--electric)] to-[oklch(0.65_0.18_200)] text-white shadow-glow">
                  <c.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold">{c.t}</h3>
                <p className="mt-2 text-sm text-white/70 leading-relaxed">{c.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   WORKFLOW TIMELINE
   ========================================================================= */

function WorkflowTimeline() {
  const steps = [
    { icon: ClipboardCheck, t: "Request Initiation" },
    { icon: Wallet, t: "Budget Validation" },
    { icon: Workflow, t: "Approval Routing" },
    { icon: FileCheck2, t: "Purchase Order" },
    { icon: Truck, t: "Vendor Fulfillment" },
    { icon: PackageCheck, t: "Delivery & Reconciliation" },
  ];
  return (
    <section className="py-24">
      <div className="container-page">
        <div className="max-w-3xl">
          <Reveal><SectionLabel>Workflow</SectionLabel></Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold text-foreground">
              From Request to Delivery.
            </h2>
          </Reveal>
        </div>

        <div className="mt-14 relative">
          <div className="hidden lg:block absolute top-7 left-0 right-0 h-px bg-gradient-to-r from-[var(--border)] via-[var(--electric)]/40 to-[var(--border)]" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {steps.map((s, i) => (
              <Reveal key={s.t} delay={i * 0.07}>
                <div className="flex flex-col items-center text-center">
                  <div className="relative h-14 w-14 rounded-2xl bg-card border border-[var(--border)] shadow-card grid place-items-center">
                    <s.icon className="h-5 w-5 text-[var(--electric)]" />
                    <span className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-[var(--navy-deep)] text-white text-[10px] font-bold grid place-items-center">
                      {i + 1}
                    </span>
                  </div>
                  <div className="mt-4 text-sm font-semibold text-foreground">{s.t}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   STAKEHOLDER TABS
   ========================================================================= */

function Stakeholders() {
  const tabs = [
    {
      id: "admin", icon: Cog, label: "Enterprise Admin",
      resp: ["Global policy configuration", "Multi-entity oversight", "User & role governance"],
      benefits: ["Single pane of glass", "Org-wide spend visibility", "Compliance assurance"],
      kpis: [{ l: "Entities Managed", v: "24" }, { l: "Active Users", v: "1,840" }, { l: "Policies", v: "67" }],
    },
    {
      id: "location", icon: Building2, label: "Location Manager",
      resp: ["Local vendor onboarding", "Site-level budget control", "Receipt verification"],
      benefits: ["Faster on-site approvals", "Local spend insights", "Lower cycle times"],
      kpis: [{ l: "Open POs", v: "38" }, { l: "Vendors", v: "21" }, { l: "Avg Cycle", v: "1.8d" }],
    },
    {
      id: "officer", icon: Briefcase, label: "Procurement Officer",
      resp: ["Sourcing & RFQs", "Vendor negotiation", "Catalogue management"],
      benefits: ["AI-suggested vendors", "Automated RFQs", "Bundled buying"],
      kpis: [{ l: "RFQs / mo", v: "142" }, { l: "Savings", v: "₹4.2L" }, { l: "Win Rate", v: "88%" }],
    },
    {
      id: "finance", icon: LineChart, label: "Finance Head",
      resp: ["Budget allocation", "Spend audit", "GST & tax compliance"],
      benefits: ["Real-time spend tracking", "Pre-approval budget gates", "ERP-ready ledgers"],
      kpis: [{ l: "Budget Variance", v: "±2.4%" }, { l: "Compliance", v: "100%" }, { l: "Audit Ready", v: "Yes" }],
    },
    {
      id: "employees", icon: Users, label: "Employees",
      resp: ["Raise indents", "Track approvals", "Receive deliveries"],
      benefits: ["Mobile-first UX", "Faster approvals", "Self-service catalogue"],
      kpis: [{ l: "Adoption", v: "82%" }, { l: "App Rating", v: "4.8★" }, { l: "Avg Approval", v: "6h" }],
    },
    {
      id: "ops", icon: UserCog, label: "TradeNXT Operations",
      resp: ["24×7 monitoring", "Vendor onboarding support", "Implementation assistance"],
      benefits: ["Dedicated CSM", "Quarterly reviews", "Continuous optimization"],
      kpis: [{ l: "Response", v: "<30m" }, { l: "CSAT", v: "98%" }, { l: "NPS", v: "72" }],
    },
  ];
  const [active, setActive] = useState(tabs[0].id);
  const current = tabs.find((t) => t.id === active)!;
  return (
    <section id="solutions" className="py-24 bg-muted border-y border-[var(--border)]">
      <div className="container-page">
        <div className="max-w-3xl">
          <Reveal><SectionLabel>Stakeholders</SectionLabel></Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold text-foreground">
              Built for Every Decision Maker.
            </h2>
          </Reveal>
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          {tabs.map((t) => {
            const isActive = t.id === active;
            return (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-[var(--navy-deep)] text-white shadow-card"
                    : "bg-card text-foreground border border-[var(--border)] hover:border-[var(--electric)]/40"
                }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
            className="mt-8 grid lg:grid-cols-2 gap-6"
          >
            <div className="rounded-2xl border border-[var(--border)] bg-card p-8">
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wide text-[var(--electric)]">Responsibilities</div>
                  <ul className="mt-3 space-y-2">
                    {current.resp.map((r) => (
                      <li key={r} className="flex items-start gap-2 text-sm text-foreground">
                        <ChevronRight className="h-4 w-4 text-[var(--electric)] mt-0.5 shrink-0" /> {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wide text-[var(--emerald)]">Benefits</div>
                  <ul className="mt-3 space-y-2">
                    {current.benefits.map((r) => (
                      <li key={r} className="flex items-start gap-2 text-sm text-foreground">
                        <Check className="h-4 w-4 text-[var(--emerald)] mt-0.5 shrink-0" /> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-8 grid grid-cols-3 gap-3">
                {current.kpis.map((k) => (
                  <div key={k.l} className="rounded-xl bg-muted border border-[var(--border)] p-4">
                    <div className="text-xs text-[var(--muted-foreground)]">{k.l}</div>
                    <div className="mt-1 text-xl font-bold text-foreground font-display">{k.v}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--navy-deep)] text-white p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-30"
                style={{ background: "radial-gradient(400px 200px at 70% 0%, color-mix(in oklab, var(--electric) 50%, transparent), transparent)" }} />
              <div className="relative">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-white/70">
                  <current.icon className="h-4 w-4 text-[var(--emerald)]" /> {current.label} Dashboard
                </div>
                <h3 className="mt-3 text-2xl font-bold">Live view tailored for {current.label.toLowerCase()}s</h3>
                <div className="mt-6 space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="rounded-lg bg-white/5 border border-white/10 p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-white/70">Metric {i}</span>
                        <span className="text-[var(--emerald)] font-semibold">+{i * 7}%</span>
                      </div>
                      <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-[var(--electric)] to-[var(--emerald)]" style={{ width: `${40 + i * 18}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/* =========================================================================
   KPIs
   ========================================================================= */

function KPIs() {
  const business = [
    { v: 40, suffix: "%", l: "Procurement Cost Reduction", note: "25–40% typical" },
    { v: 60, suffix: "%", l: "Faster Procurement Cycles" },
    { v: 80, suffix: "%", l: "User Adoption" },
    { v: 70, suffix: "+", l: "Net Promoter Score" },
    { v: 95, suffix: "%", l: "SLA Fulfillment" },
  ];
  const technical = [
    { v: 99.9, suffix: "%", decimals: 1, l: "Availability" },
    { v: 2, suffix: "s", l: "Load Time", prefix: "<" },
    { v: 500, suffix: "ms", l: "API Response", prefix: "<" },
    { v: 99.99, suffix: "%", decimals: 2, l: "Data Accuracy" },
    { v: 0, suffix: "Unlimited", l: "Locations", isText: true },
  ];
  return (
    <section className="py-24">
      <div className="container-page">
        <div className="max-w-3xl">
          <Reveal><SectionLabel>Outcomes</SectionLabel></Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold text-foreground">
              Results You Can Take to the Board.
            </h2>
          </Reveal>
        </div>
        <div className="mt-12 grid gap-8">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-[var(--electric)] mb-4">Business KPIs</div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {business.map((k, i) => (
                <Reveal key={k.l} delay={i * 0.05}>
                  <div className="rounded-2xl border border-[var(--border)] bg-card p-6">
                    <div className="text-4xl md:text-5xl font-bold text-foreground font-display tracking-tight">
                      <Counter to={k.v} suffix={k.suffix} />
                    </div>
                    <div className="mt-2 text-sm text-[var(--muted-foreground)]">{k.l}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-[var(--emerald)] mb-4">Technical KPIs</div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {technical.map((k, i) => (
                <Reveal key={k.l} delay={i * 0.05}>
                  <div className="rounded-2xl border border-[var(--border)] bg-muted p-6">
                    <div className="text-4xl md:text-5xl font-bold text-foreground font-display tracking-tight">
                      {k.isText ? k.suffix : <Counter to={k.v} suffix={k.suffix} prefix={k.prefix} decimals={k.decimals} />}
                    </div>
                    <div className="mt-2 text-sm text-[var(--muted-foreground)]">{k.l}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   DASHBOARD SHOWCASE
   ========================================================================= */

function DashboardShowcase() {
  const tabs = [
    { id: "spend", label: "Spend Analytics", icon: BarChart3 },
    { id: "vendor", label: "Vendor Performance", icon: Users },
    { id: "budget", label: "Budget Intelligence", icon: Wallet },
    { id: "approval", label: "Approval Center", icon: Workflow },
    { id: "reports", label: "Procurement Reports", icon: FileText },
  ];
  const [active, setActive] = useState(tabs[0].id);
  return (
    <section id="resources" className="py-24 bg-muted border-y border-[var(--border)]">
      <div className="container-page">
        <div className="max-w-3xl">
          <Reveal><SectionLabel>Inside the Platform</SectionLabel></Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold text-foreground">
              An Enterprise Dashboard for Every Workflow.
            </h2>
          </Reveal>
        </div>
        <div className="mt-10 flex flex-wrap gap-2">
          {tabs.map((t) => {
            const isActive = active === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
                  isActive ? "bg-card text-foreground border border-[var(--border)] shadow-card" : "text-[var(--muted-foreground)] hover:text-foreground"
                }`}
              >
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            );
          })}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-8 rounded-3xl border border-[var(--border)] bg-card shadow-elev p-6 md:p-8 overflow-hidden"
          >
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { l: "Total Spend", v: "₹4.2 Cr" },
                    { l: "Savings", v: "₹62 L" },
                    { l: "Vendors", v: "186" },
                  ].map((k) => (
                    <div key={k.l} className="rounded-xl bg-muted border border-[var(--border)] p-4">
                      <div className="text-xs text-[var(--muted-foreground)]">{k.l}</div>
                      <div className="mt-1 text-2xl font-bold text-foreground font-display">{k.v}</div>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl bg-muted border border-[var(--border)] p-5">
                  <div className="text-xs font-semibold text-foreground mb-3">12-Month Trend</div>
                  <svg viewBox="0 0 600 180" className="w-full h-40">
                    {Array.from({ length: 12 }).map((_, i) => {
                      const h = 30 + Math.sin(i * 0.9) * 30 + i * 4;
                      return (
                        <rect key={i} x={i * 48 + 12} y={180 - h} width="28" height={h} rx="4"
                          fill={i % 3 === 0 ? "var(--electric)" : "color-mix(in oklab, var(--electric) 30%, white)"} />
                      );
                    })}
                  </svg>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { t: "Top Vendor", s: "Acme Industrial • ₹84L", c: "var(--emerald)" },
                  { t: "Cost Saved", s: "Bundling: ₹4.2L this month", c: "var(--electric)" },
                  { t: "At-Risk SLA", s: "3 POs pending review", c: "#F59E0B" },
                  { t: "Compliance", s: "100% GST verified", c: "var(--emerald)" },
                ].map((a) => (
                  <div key={a.t} className="rounded-xl border border-[var(--border)] bg-card p-4">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: a.c }} />
                      <div className="text-sm font-semibold text-foreground">{a.t}</div>
                    </div>
                    <div className="mt-1 text-xs text-[var(--muted-foreground)]">{a.s}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/* =========================================================================
   OUTCOMES (Why TradeNXT)
   ========================================================================= */

function Comparison() {
  const items = [
    { stat: "30–40%", icon: Gauge, label: "Reduction in procurement cycle time", featured: true },
    { stat: "1 → Many", icon: GitBranch, label: "Locations managed under a single platform — from 1 site to nationwide enterprise rollout", featured: true },
    { stat: "10–20%", icon: TrendingUp, label: "Average cost savings on indirect spend" },
    { stat: "<45 Days", icon: CalendarClock, label: "Go-live deployment with full ERP integration — zero workflow disruption on day one" },
    { stat: "3x", icon: Zap, label: "Faster authorized vendor onboarding & qualification / database", featured: true },
    { stat: "4-Level", icon: Workflow, label: "Multi-approver chains configurable by value, category, location, and vendor type" },
    { stat: "99%", icon: ShieldCheck, label: "Audit-ready compliance" },
    { stat: "40–80 → 1", icon: Layers3, label: "Vendors consolidated to one unified platform with common item master and SLA governance" },
  ];
  return (
    <section className="py-24">
      <div className="container-page">
        <div className="max-w-3xl">
          <Reveal><SectionLabel>Why TradeNXT</SectionLabel></Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold text-foreground">
              Outcomes That <span className="text-gradient-brand">Move the Needle</span>.
            </h2>
          </Reveal>
        </div>
        <div className="mt-12 grid md:grid-cols-2 gap-5">
          {items.map((it, i) => (
            <Reveal key={it.label} delay={(i % 2) * 0.05}>
              <div
                className={`group h-full rounded-2xl p-6 md:p-7 transition-all hover-lift ${
                  it.featured
                    ? "border-2 border-[var(--electric)]/30 bg-gradient-to-br from-[var(--electric)]/5 to-[var(--emerald)]/5"
                    : "border border-[var(--border)] bg-card"
                }`}
              >
                <div className="flex items-start gap-5">
                  <div className="h-12 w-12 shrink-0 rounded-xl bg-[var(--navy-deep)] text-white grid place-items-center group-hover:bg-[var(--electric)] transition-colors">
                    <it.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-3xl md:text-4xl font-bold text-gradient-brand font-display leading-none">
                      {it.stat}
                    </div>
                    <p className="mt-3 text-sm md:text-base text-foreground/80 leading-relaxed">
                      {it.label}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}


/* =========================================================================
   CATEGORY UNIVERSE
   ========================================================================= */

const CATEGORIES = [
  { icon: PenTool, t: "Office Supplies & Stationery", d: "Writing instruments, papers, files, folders, desk accessories, print consumables" },
  { icon: SprayCan, t: "Housekeeping & Hygiene", d: "Cleaning chemicals, mops, dispensers, hand sanitisers, tissue rolls, garbage bags" },
  { icon: Coffee, t: "Pantry & Beverage Supplies", d: "Tea, coffee, sugar, disposable cups, water dispensers, snacks, micro-safe containers" },
  { icon: Gift, t: "Corporate Gifting & Merchandise", d: "Branded merch, premium gifts, customised packaging, employee & onboarding kits" },
  { icon: Cookie, t: "Gourmet Hampers & Rewards", d: "Festival hampers, client gifting, employee reward kits, premium assortments" },
  { icon: Refrigerator, t: "White Goods & Appliances", d: "Refrigerators, microwaves, water purifiers, coffee machines, air purifiers" },
  { icon: Mouse, t: "IT & Tech Accessories", d: "Keyboards, mice, webcams, headsets, USB hubs, screen cleaners, protectors" },
  { icon: Wrench, t: "Industrial Equipment & Consumables", d: "Lubricants, material handling, workshop supplies, conveyor consumables" },
  { icon: Leaf, t: "Bio-Enzymatic & Sustainable", d: "Eco-certified cleaners, bio-enzymatic solutions, biodegradable packaging" },
  { icon: HardHat, t: "PPE & Industrial Safety Gear", d: "Gloves, helmets, safety glasses, coveralls, respiratory masks, first-aid kits" },
  { icon: Footprints, t: "High-Performance Safety Footwear", d: "Steel-toe shoes, anti-slip boots, ESD footwear, gumboots, industrial sandals" },
  { icon: Megaphone, t: "Corporate Marketing Collaterals", d: "Business cards, brochures, banners, standees, exhibition materials, roll-ups" },
  { icon: Shirt, t: "Corporate Workwear & Uniforms", d: "Polo shirts, embroidered uniforms, size-run management, multi-location distribution" },
  { icon: Lightbulb, t: "Facility Management & Utility", d: "Light fittings, plumbing, HVAC filters, fire safety refills, batteries, cords" },
  { icon: PartyPopper, t: "Corporate Events & Offsites", d: "AV equipment, backdrop printing, delegate kits, venue consumables, name tags" },
  { icon: Armchair, t: "Imported Office Furniture", d: "Ergonomic chairs, executive desks, meeting room furnishings, storage units" },
];

function CategoryUniverse() {
  return (
    <section id="categories" className="relative overflow-hidden py-24 bg-muted border-y border-[var(--border)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ background: "var(--gradient-hero)" }}
      />
      <div className="container-page relative">
        <div className="max-w-3xl">
          <Reveal><SectionLabel>Category Universe</SectionLabel></Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold text-foreground">
              16+ Categories. One Platform.{" "}
              <span className="text-gradient-brand">Zero Vendor Sprawl.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-4 text-lg text-[var(--muted-foreground)]">
              Consolidate 40–80 vendors into a single AI-powered platform. Every indirect spend need
              of a modern Indian enterprise — covered.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.t} delay={Math.min(i % 4, 3) * 0.05} y={18}>
              <div className="group relative h-full overflow-hidden rounded-2xl border border-[var(--border)] bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--electric)]/40 hover:shadow-[var(--shadow-elev)]">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[var(--electric)]/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                />
                <div className="relative flex items-start justify-between">
                  <div className="h-11 w-11 rounded-xl grid place-items-center border border-[var(--border)] bg-muted text-[var(--electric)] transition-all duration-300 group-hover:bg-[var(--navy-deep)] group-hover:text-white group-hover:border-transparent">
                    <c.icon className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <span className="font-display text-2xl font-bold leading-none text-foreground/10 transition-colors duration-300 group-hover:text-[var(--electric)]/40">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="relative mt-5 text-base font-semibold text-foreground">{c.t}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">{c.d}</p>
                <div
                  aria-hidden
                  className="relative mt-5 h-px w-8 bg-[var(--border)] transition-all duration-300 group-hover:w-16 group-hover:bg-[var(--electric)]"
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   SECURITY
   ========================================================================= */



function Security() {
  const items = [
    { icon: KeyRound, t: "Role Based Access", d: "Granular RBAC down to module, action and entity." },
    { icon: ScrollText, t: "Audit Logs", d: "Immutable trail for every action — exportable on demand." },
    { icon: Lock, t: "Data Encryption", d: "AES-256 at rest, TLS 1.3 in transit." },
    { icon: PlugZap, t: "ERP Integration", d: "Secure bi-directional sync with leading ERPs." },
    { icon: Receipt, t: "GST Compliance", d: "GSTIN validation, e-invoice & ITC reconciliation." },
    { icon: Database, t: "Multi-Tenant Isolation", d: "Logical isolation per entity with regional data residency." },
  ];
  return (
    <section id="about" className="py-24 bg-muted border-y border-[var(--border)]">
      <div className="container-page">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <Reveal><SectionLabel>Security</SectionLabel></Reveal>
            <Reveal delay={0.05}>
              <h2 className="mt-4 text-4xl md:text-5xl font-bold text-foreground">
                Enterprise Security, Built In.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-4 text-[var(--muted-foreground)]">
                Designed with the controls your CISO, CFO and auditors expect — from day one.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-6 flex flex-wrap gap-2">
                {["SOC-ready", "ISO 27001 aligned", "GST-compliant", "DPDP-ready"].map((b) => (
                  <span key={b} className="text-xs font-semibold px-2.5 py-1 rounded-md bg-card border border-[var(--border)] text-foreground">{b}</span>
                ))}
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-5">
            {items.map((it, i) => (
              <Reveal key={it.t} delay={i * 0.05}>
                <div className="rounded-2xl bg-card border border-[var(--border)] p-6 hover-lift">
                  <div className="h-11 w-11 rounded-xl bg-[var(--navy-deep)] text-white grid place-items-center">
                    <it.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-foreground">{it.t}</h3>
                  <p className="mt-2 text-sm text-[var(--muted-foreground)] leading-relaxed">{it.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   FINAL CTA
   ========================================================================= */

function FinalCTA() {
  return (
    <section id="demo" className="py-24">
      <div className="container-page">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-[var(--navy-deep)] text-white p-10 md:p-16">
            <div className="absolute inset-0 opacity-40 -z-0"
              style={{ background: "radial-gradient(600px 300px at 80% 20%, color-mix(in oklab, var(--electric) 60%, transparent), transparent 60%), radial-gradient(500px 300px at 0% 100%, color-mix(in oklab, var(--emerald) 40%, transparent), transparent 60%)" }} />
            <div className="relative max-w-3xl">
              <h2 className="text-4xl md:text-6xl font-bold">
                Ready to <span className="text-gradient-brand">Transform</span> Procurement?
              </h2>
              <p className="mt-5 text-lg text-white/75 max-w-2xl">
                See how TradeNXT can help your enterprise save ₹10–25 Lakhs annually while simplifying procurement operations across every location.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button variant="hero" size="xl">Schedule Demo <ArrowRight className="h-4 w-4" /></Button>
                <Button size="xl" className="bg-card text-foreground hover:bg-white/90">Talk to Sales</Button>
              </div>
              <div className="mt-6 flex items-center gap-2 text-sm text-white/70">
                <CheckCircle2 className="h-4 w-4 text-[var(--emerald)]" />
                Implementation in under 4 weeks.
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* =========================================================================
   FOOTER
   ========================================================================= */

function Footer() {
  return (
    <footer id="contact" className="bg-[var(--navy-deep)] text-white border-t border-white/10">
      <div className="container-page py-6">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Logo + Copyright */}
          <div className="flex items-center gap-4 shrink-0">
            <img src={logoDark.url} alt="TradeNXT" className="h-7 w-auto" />
            <span className="hidden md:inline text-sm text-white/60">
              Copyright 2026 © ProcurAI Technologies Pvt. Ltd.
            </span>
          </div>

          {/* Right: Contact + Social + Badges */}
          <div className="flex items-center gap-4 md:gap-6 shrink-0">
            <a href="mailto:tradenxt@procurai.tech" className="hidden sm:inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white transition-colors">
              <Mail className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">tradenxt@procurai.tech</span>
            </a>
            <a href="tel:+918884020208" className="hidden sm:inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white transition-colors">
              <Phone className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">+91 88840 20208</span>
            </a>
            <a
              href="https://www.linkedin.com/company/procurai"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 bg-white/[0.04] text-white/80 hover:bg-white/[0.08] hover:text-white transition-colors shrink-0"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z"/>
              </svg>
            </a>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/15 bg-white/[0.04] shrink-0">
              <span className="text-[11px] text-white/60">Powered by</span>
              <svg viewBox="0 0 80 48" className="h-5 w-auto" aria-label="AWS">
                <text x="0" y="28" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="26" fill="#FFFFFF" letterSpacing="-1">aws</text>
                <path d="M4 38 C 20 46, 56 46, 76 38" stroke="#FF9900" strokeWidth="3" fill="none" strokeLinecap="round" />
              </svg>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/15 bg-white/[0.04] shrink-0">
              <span className="text-[11px] text-white/60">Powered by</span>
              <svg viewBox="0 0 140 24" className="h-4 w-auto" aria-label="Anthropic">
                <text x="0" y="19" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="20" fill="#FFFFFF" letterSpacing="0.5">ANTHROP\C</text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* =========================================================================
   PAGE
   ========================================================================= */

export default function LandingPage() {
  return (
    <main className="bg-background text-foreground w-screen overflow-x-hidden">
      <Nav />
      <Hero />
      <Trust />
      <Problem />
      <Capabilities />
      <AIIntelligence />
      <WorkflowTimeline />
      <Stakeholders />
      <KPIs />
      <DashboardShowcase />
      <Comparison />
      <CategoryUniverse />
      <Security />
      <FinalCTA />
      <Footer />
    </main>
  );
}
