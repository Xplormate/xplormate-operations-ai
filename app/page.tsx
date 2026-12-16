"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { track } from "@vercel/analytics";
import { Boxes, Truck, Zap, Factory, ArrowRight, ArrowUp, ArrowUpRight, ChartColumn, Check, ChevronDown, CircleAlert, Database, Menu, Repeat, ShieldCheck, UserCheck, Users, Wrench, X } from "lucide-react";
import AreaCarousel, { type Area } from "./components/AreaCarousel";
import DotField from "./components/DotField";
import HeroStory, { type HeroScene } from "./components/HeroStory";
import OperatingLoop from "./components/OperatingLoop";
import StickyCta from "./components/StickyCta";
import ToolConveyor, { type ToolGroup } from "./components/ToolConveyor";

const linkedinProfile = "https://www.linkedin.com/in/jeetendra-yadav-4363457a/";
const businessEmail = "jeetendra@xplormate.com";
const year = new Date().getFullYear();

// Hero: each scene shows one clip, adds one entry to the agent card and marks the spot on the clip. Sample data only.
const heroScenes: HeroScene[] = [
  { label: "Production", image: "/media/hero-planning.webp", video: "/media/hero-planning.mp4", alt: "Operator pressing buttons on a lit machine control panel", focus: [0.62, 0.52], readout: "OUTPUT BELOW PLAN", short: "Orders at risk", entry: { time: "07:30", area: "Production", text: "Output below plan. Affected orders flagged.", status: "done", statusLabel: "Done" } },
  { label: "Quality", image: "/media/hero-weld.webp", video: "/media/hero-weld.mp4", alt: "Welder at work, sparks lighting a dark fabrication bay", focus: [0.59, 0.53], readout: "REPEAT DEFECT", short: "Repeat defect flagged", entry: { time: "09:12", area: "Quality", text: "Recurring weld defect flagged for review.", status: "waiting", statusLabel: "Review needed" } },
  { label: "Maintenance", image: "/media/hero-maintenance.webp", video: "/media/hero-maintenance.mp4", alt: "Cutting head moving over a metal sheet", focus: [0.49, 0.72], readout: "REPAIR COMPLETE", short: "Trial run pending", entry: { time: "11:45", area: "Maintenance", text: "Repair complete. Trial run still pending.", status: "waiting", statusLabel: "Trial pending" } },
  { label: "Materials", image: "/media/hero-materials.webp", video: "/media/hero-materials.mp4", alt: "Forklift moving through warehouse racking", focus: [0.5, 0.62], readout: "STOCK SHORT", short: "Alternative supply checked", entry: { time: "14:32", area: "Materials", text: "Shortage flagged. Alternative stock checked.", status: "done", statusLabel: "Done" } },
  { label: "Dispatch", image: "/media/hero-handover.webp", video: "/media/hero-handover.mp4", alt: "Plant operations team", focus: [0.5, 0.62], readout: "3 ORDERS AT RISK", short: "Dispatch review", entry: { time: "16:15", area: "Dispatch", text: "Three orders at risk. Revised dispatch plan drafted.", status: "waiting", statusLabel: "Needs approval" } },
];

const agents: Area[] = [
  {
    id: "planning",
    label: "Planning",
    index: "01",
    icon: ChartColumn,
    image: "/media/hero-planning.webp",
    code: "FRIDAY · 2 HOURS SHORT",
    title: "Can we promise Friday delivery?",
    friction: "Machine availability, changeover times and open orders.",
    ai: "The order needs six machine hours. Only four are free before dispatch. Flag the two-hour gap and check for another slot.",
    human: "Choosing a slot and confirming the delivery date.",
    measure: "Time to confirm a feasible delivery date",
    question: "How do you check capacity before promising a date?"
  },
  {
    id: "production",
    label: "Production",
    index: "02",
    icon: Factory,
    image: "/media/area-production.webp",
    code: "LINE 2 · SHIFT A",
    title: "Why is output below plan?",
    friction: "Shift targets, actual output and stop logs.",
    ai: "Compare time lost to stoppages and slow cycles. Flag affected orders for the planner.",
    human: "Resequencing production or moving an order.",
    measure: "Time to identify affected orders",
    question: "Which line fell behind on the last shift?"
  },
  {
    id: "maintenance",
    label: "Maintenance",
    index: "03",
    icon: Wrench,
    image: "/media/area-maintenance.webp",
    code: "REPAIR COMPLETE",
    title: "What’s delaying restart?",
    friction: "Work orders, trial runs and inspection records.",
    ai: "Check for missing trial results and alert the team responsible for the next check.",
    human: "Authorising the line to restart.",
    measure: "Time from repair to restart",
    question: "What happened after the last repair?"
  },
  {
    id: "quality",
    label: "Quality",
    index: "04",
    icon: ShieldCheck,
    image: "/media/area-quality.webp",
    code: "LOT 0418 · HOLD",
    title: "Why are rejects recurring?",
    friction: "Defect codes, batch records and process changes.",
    ai: "Compare defects by machine, material lot and shift. Flag patterns for the quality team to investigate.",
    human: "Confirming the cause and releasing a batch.",
    measure: "Rejection rate by defect type",
    question: "Which defect keeps coming back?"
  },
  {
    id: "procurement",
    label: "Procurement",
    index: "05",
    icon: Truck,
    image: "/media/hero-handover.webp",
    code: "PO · 2 DAYS LATE",
    title: "Which deliveries put orders at risk?",
    friction: "Supplier commitments, open orders and material needs.",
    ai: "Match late deliveries to production orders and draft options for the buyer.",
    human: "Changing suppliers or placing an order.",
    measure: "Time to confirm a revised delivery date",
    question: "How do you learn a supplier will be late?"
  },
  {
    id: "inventory",
    label: "Inventory",
    index: "06",
    icon: Boxes,
    image: "/media/area-materials.webp",
    code: "LINE 2 · NEXT SHIFT",
    title: "Is there enough stock for the next shift?",
    friction: "Available stock, reservations and upcoming jobs.",
    ai: "Compare requirements with unallocated stock across stores and suggest transfers.",
    human: "Authorising transfers or material substitutions.",
    measure: "Shortages caught before shift start",
    question: "How do you check material readiness?"
  },
  {
    id: "handovers",
    label: "Shifts",
    index: "07",
    icon: Repeat,
    image: "/media/area-handovers.webp",
    code: "SHIFT B → C",
    title: "What’s still open at handover?",
    friction: "Shift logs, open actions and acknowledgements.",
    ai: "Summarise unresolved issues, flag missing owners and ask the incoming shift to acknowledge them.",
    human: "Assigning staff and closing issues.",
    measure: "Open issues missed at handover",
    question: "What did the incoming shift have to chase?"
  },
  {
    id: "energy",
    label: "Energy",
    index: "08",
    icon: Zap,
    image: "/media/area-reporting.webp",
    code: "ENERGY · kWh / UNIT",
    title: "Why is energy use per unit rising?",
    friction: "Meter readings, operating hours and good units produced.",
    ai: "Compare similar runs, flag unusual idle consumption and share the time window with utilities.",
    human: "Changing equipment settings or operating schedules.",
    measure: "kWh per good unit",
    question: "Which lines have separate meter readings?"
  },
  {
    id: "dispatch",
    label: "Dispatch",
    index: "09",
    icon: ChartColumn,
    image: "/media/hero-materials.webp",
    code: "DISPATCH · 3 AT RISK",
    title: "What’s holding up dispatch?",
    friction: "Promised dates, quality releases and packing status.",
    ai: "Identify orders awaiting clearance or packing and alert the warehouse before the loading cutoff.",
    human: "Releasing shipments and changing delivery commitments.",
    measure: "Orders ready by the loading cutoff",
    question: "Which order missed its last dispatch slot?"
  },
];

// Sample agent run for the example section.
const agentRun = [
  { number: "01", time: "14:32", title: "Shortage spotted", copy: "The agent compares tomorrow’s Line 2 plan with stock records and flags a shortage.", icon: CircleAlert },
  { number: "02", time: "14:33", title: "Facts checked", copy: "It checks other stores and open purchase orders. One delivery is two days late.", icon: Database },
  { number: "03", time: "14:35", title: "New plan proposed", copy: "It flags three affected orders, proposes a new run order for Line 2 and asks the buyer to confirm the supplier date by 17:00.", icon: Users },
  { number: "04", time: "15:10", title: "Planner approves", copy: "The planner approves the new run order. The agent shares the revised schedule with production and dispatch.", icon: UserCheck },
  { number: "05", time: "17:00", title: "Date confirmed", copy: "The buyer confirms the new delivery date and tracks the shipment until it arrives.", icon: Check },
];

// Common plant systems, shown by category. Examples only: never describe them as partners or customers.
const systemGroups: ToolGroup[] = [
  { id: "erp", label: "ERP & planning", tools: [{ brand: "SAP", logo: "sap", area: "ERP / orders" }, { brand: "Oracle", logo: "oracle", area: "ERP / supply" }, { brand: "Dynamics 365", logo: "dynamics365", area: "ERP / finance" }, { brand: "Tally", logo: "tally", area: "Stock / accounts" }, { brand: "Odoo", logo: "odoo", area: "Materials / dispatch" }] },
  { id: "production", label: "Production & shop floor", tools: [{ brand: "Siemens", logo: "siemens", area: "MES / shop floor" }, { brand: "Rockwell Automation", logo: "rockwellautomation", area: "MES / production data" }, { brand: "ABB", logo: "abb", area: "Line data via MES" }] },
  { id: "quality", label: "Quality & maintenance", tools: [{ brand: "IBM Maximo", logo: "ibm", area: "Maintenance" }, { brand: "Google Forms", logo: "googleforms", area: "Inspections" }, { brand: "Jira", logo: "jira", area: "Work requests" }] },
  { id: "everyday", label: "Everyday work", tools: [{ brand: "Gmail", logo: "gmail", area: "Email" }, { brand: "Google Sheets", logo: "googlesheets", area: "Trackers" }, { brand: "Microsoft Excel", logo: "microsoftexcel", area: "Plans" }, { brand: "Power BI", logo: "powerbi", area: "Reports" }] },
];

const controls = [
  { title: "You approve key steps", copy: "Your team approves plan changes, orders, quality releases and external messages." },
  { title: "Traceable actions", copy: "We agree how to record actions, recommendations and approvals for each pilot." },
  { title: "Controlled access", copy: "We start with read-only access to the information the workflow needs. Your team can revoke access." },
];

const pilotPath = [
  { when: "01", title: "Map the problem", copy: "Trace one recent disruption. Agree on a baseline, such as the time it took to identify affected orders." },
  { when: "02", title: "Build and test", copy: "We build the agent around your workflow and test it with your team on past cases." },
  { when: "03", title: "Run and measure", copy: "Try the workflow with your team, compare results with the baseline and review what changed." },
  { when: "After the pilot", title: "Decide whether to expand", copy: "Consider another workflow only if the first pilot demonstrates enough value." },
];

const faq = [
  ["What if our workflow isn’t listed?", "Bring a recent example. We’ll look at the records your team used, who made the decision and where work slowed down."],
  ["Is this a finished product?", "We’re at the pilot stage. The examples here use sample data. We design and test your agent with your team during the pilot."],
  ["Who will we work with?", "The person who scopes your pilot also builds it and stays with you until it ends."],
  ["What do you need from us?", "Start with someone who knows the workflow and a recent example. Before a pilot, we agree on the records, access and time needed."],
  ["What does a pilot cost?", "It depends on the workflow and the systems involved. We agree the fee in writing before we start."],
];

export default function Home() {
  // First hero frame: fetch it early so the hero is never empty.
  preload("/media/hero-planning.webp", { as: "image", fetchPriority: "high" });
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadError, setLeadError] = useState("");
  const [leadFieldErrors, setLeadFieldErrors] = useState<Record<string, string>>({});
  const [navOpen, setNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);
  // When the form became usable; the server ignores submissions sent implausibly fast (bots).
  const formReadyAt = useRef(0);

  useEffect(() => {
    formReadyAt.current = Date.now();
  }, [leadSubmitted]);

  // After sending, move focus to the confirmation so it is read out.
  useEffect(() => {
    if (leadSubmitted) successRef.current?.focus();
  }, [leadSubmitted]);

  // Header switches from dark glass (over the hero) to light glass once the hero is behind us.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.72);
    const first = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Fade sections in as they arrive. Content stays visible if JS never runs.
  useEffect(() => {
    const root = document.documentElement;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    // Anything already on screen stays put; only content further down fades in.
    targets.forEach((target) => {
      if (target.getBoundingClientRect().top < window.innerHeight) target.classList.add("is-visible");
    });
    root.classList.add("reveal-ready");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach((target) => observer.observe(target));
    return () => {
      observer.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, []);

  const handleLeadSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const values = { ...Object.fromEntries(new FormData(form).entries()), elapsed: formReadyAt.current ? Date.now() - formReadyAt.current : undefined };
    setLeadSubmitting(true);
    setLeadError("");
    setLeadFieldErrors({});

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = await response.json() as { message?: string; fields?: Record<string, string>; lead?: { name: string; email: string; company: string; role: string } };

      if (!response.ok || !payload.lead) {
        setLeadError(payload.message ?? "Please check the required details.");
        setLeadFieldErrors(payload.fields ?? {});
        return;
      }

      setLeadSubmitted(true);
      track("lead_submitted");
      form.reset();
    } catch {
      setLeadError("We could not send your details right now. Please try again.");
    } finally {
      setLeadSubmitting(false);
    }
  };

  const closeNav = () => setNavOpen(false);

  // Close the phone menu on Escape or a tap outside the header.
  useEffect(() => {
    if (!navOpen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setNavOpen(false); };
    const onPointer = (event: PointerEvent) => {
      if (!(event.target as Element).closest(".header-inner")) setNavOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [navOpen]);

  return <main id="top">
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}><div className="header-inner">
      <a className="wordmark" href="#top" aria-label="Xplormate home"><img className="brand-logo" src="/xplormate-logo.png" alt="" width="40" height="45" /><span>Xplormate</span></a>
      <nav className={`site-nav${navOpen ? " is-open" : ""}`} id="site-navigation" aria-label="Main navigation"><a href="#example" onClick={closeNav}>Example</a><a href="#agents" onClick={closeNav}>Where agents help</a><a href="#pilot" onClick={closeNav}>Pilot</a><a href="#questions" onClick={closeNav}>FAQ</a></nav>
      <div className="header-actions">
        <a className="header-cta" href="#contact" onClick={() => { closeNav(); track("cta_click", { location: "header" }); }}>Request a 30-minute call <ArrowUpRight size={16} /></a>
        <button className="mobile-nav-toggle" type="button" aria-label={navOpen ? "Close navigation" : "Open navigation"} aria-expanded={navOpen} aria-controls="site-navigation" onClick={() => setNavOpen((open) => !open)}>{navOpen ? <X size={18} /> : <Menu size={18} />}</button>
      </div>
    </div></header>

    <section className="hero">
      <div className="hero-frame">
        <HeroStory scenes={heroScenes} />
        <div className="hero-shade" />
        <DotField className="hero-dots" color="255,206,128" gap={15} density={0.26} />
        <div className="grain" aria-hidden="true" />
        <div className="hero-content shell">
          <div className="hero-kicker"><span className="signal-pulse" /> FOR PLANT LEADERS AND THEIR TEAMS</div>
          <h1>AI agents for <em>manufacturing</em> operations.</h1>
          <div className="hero-actions">
            <p><span className="hero-problem">From production planning to plant performance.</span>We’re building AI agents with plant teams to find bottlenecks, investigate causes and coordinate action. Each paid pilot starts with one workflow.</p>
            <div className="hero-buttons"><a className="button button-amber" href="#contact" onClick={() => track("cta_click", { location: "hero" })}>Request a call <ArrowRight size={18} /></a><a className="button button-ghost" href="#example" onClick={() => track("example_click", { location: "hero" })}>See an example</a></div>
          </div>
        </div>
      </div>
    </section>

    <span id="example" className="anchor-target" aria-hidden="true" />
    <OperatingLoop stages={agentRun} alertLabel="MATERIALS" alertTitle="Raw material short for Line 2 tomorrow" hint="SCROLL TO FOLLOW THE AGENT">
      <div className="section-topline"><span>01 / EXAMPLE</span><span>SAMPLE DATA</span></div>
      <div className="section-heading split-heading signal-heading"><h2>Three orders at risk.<br /><span className="dim">What should run next?</span></h2><p>See how an agent could help a planner respond to a material shortage on Line 2.</p></div>
    </OperatingLoop>

    <section className="explorer" id="agents"><div className="shell">
      <div className="section-topline" data-reveal><span>02 / WHERE AGENTS HELP</span></div>
      <div className="section-heading split-heading" data-reveal><h2>Where does your plant lose<br /><span className="dim">time, material or output?</span></h2><p>Choose a plant area to see what an agent could check, what your team decides and how to measure the result.</p></div>
      <div data-reveal><AreaCarousel areas={agents} /></div>
    </div></section>

    <section className="systems-section" id="systems"><div className="shell">
      <div className="section-topline" data-reveal><span>03 / YOUR SYSTEMS</span></div>
      <div className="section-heading split-heading" data-reveal><h2>Start with the tools you use.<br /><span className="dim">You stay in control.</span></h2><p>We start by mapping where your information lives, how your team works and who approves each action.</p></div>
      <div className="systems-map bracketed" data-reveal>
        <ToolConveyor groups={systemGroups} title="Example systems. We confirm compatibility during scoping." />
      </div>
      <ul className="control-points" data-reveal>
        {controls.map((item) => <li key={item.title}><h3>{item.title}</h3><p>{item.copy}</p></li>)}
      </ul>
    </div></section>

    <section className="approach" id="pilot"><div className="shell">
      <div className="approach-panel">
        <div className="approach-glow" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />
        <div className="approach-head" data-reveal>
          <span className="approach-eyebrow">04 / HOW A PILOT RUNS</span>
          <h2>One plant. One recurring bottleneck.<br /><span>One measure of success.</span></h2>
          <p>Before we build, we agree on the scope, fee and timeline. Together we choose a result your team can measure.</p>
        </div>
        <ol className="pilot-path" data-reveal>
          {pilotPath.map((step, index) => (
            <li key={step.title} style={{ "--i": index } as React.CSSProperties}>
              <span className="pilot-path-node" aria-hidden="true" />
              <span className="pilot-path-when">{step.when}</span>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </div></section>

    <section className="faq" id="questions"><div className="shell faq-grid"><div className="faq-intro" data-reveal><div className="section-topline"><span>05 / QUESTIONS</span></div><h2>Before we talk.</h2></div><div className="faq-items" data-reveal>{faq.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={20} /></summary><p>{answer}</p></details>)}</div></div></section>

    <section className="contact" id="contact">
      <div className="contact-frame">
        <div className="contact-glow" aria-hidden="true" />
        <DotField className="contact-dots" color="255,206,128" gap={15} density={0.24} />
        <div className="grain" aria-hidden="true" />
        <div className="shell contact-grid">
          <div>
            <div className="section-topline"><span>06 / CONTACT</span></div>
            <h2>What keeps slowing <em>your plant down?</em></h2>
            <p>Bring one recurring challenge. In 30 minutes, we’ll explore how your team handles it today and whether an AI agent could help.</p>
          </div>
          <div className="contact-content">
            {!leadSubmitted ? (
              <form className="lead-form" onSubmit={handleLeadSubmit}>
                <div className="hp-field" aria-hidden="true">
                  <label htmlFor="lead-hp">Leave this field empty<input id="lead-hp" name="hp_extra" type="text" tabIndex={-1} autoComplete="off" /></label>
                </div>
                <div className="lead-form-grid">
                  <label className={leadFieldErrors.name ? "has-error" : undefined} htmlFor="lead-name">
                    <span>Name <i className="required-mark" aria-hidden="true">*</i></span>
                    <input id="lead-name" name="name" type="text" autoComplete="name" required aria-required="true" maxLength={120} aria-invalid={Boolean(leadFieldErrors.name)} aria-describedby={leadFieldErrors.name ? "lead-name-error" : undefined} />
                    {leadFieldErrors.name ? <small className="field-error" id="lead-name-error">{leadFieldErrors.name}</small> : null}
                  </label>
                  <label className={leadFieldErrors.email ? "has-error" : undefined} htmlFor="lead-email">
                    <span>Email <i className="required-mark" aria-hidden="true">*</i></span>
                    <input id="lead-email" name="email" type="email" autoComplete="email" required aria-required="true" maxLength={254} aria-invalid={Boolean(leadFieldErrors.email)} aria-describedby={leadFieldErrors.email ? "lead-email-error" : undefined} />
                    {leadFieldErrors.email ? <small className="field-error" id="lead-email-error">{leadFieldErrors.email}</small> : null}
                  </label>
                  <label className={leadFieldErrors.company ? "has-error" : undefined} htmlFor="lead-company">
                    <span>Company <i className="required-mark" aria-hidden="true">*</i></span>
                    <input id="lead-company" name="company" type="text" autoComplete="organization" required aria-required="true" maxLength={160} aria-invalid={Boolean(leadFieldErrors.company)} aria-describedby={leadFieldErrors.company ? "lead-company-error" : undefined} />
                    {leadFieldErrors.company ? <small className="field-error" id="lead-company-error">{leadFieldErrors.company}</small> : null}
                  </label>
                  <label className={leadFieldErrors.role ? "has-error" : undefined} htmlFor="lead-role">
                    <span>Role <i className="required-mark" aria-hidden="true">*</i></span>
                    <input id="lead-role" name="role" type="text" autoComplete="organization-title" required aria-required="true" maxLength={120} aria-invalid={Boolean(leadFieldErrors.role)} aria-describedby={leadFieldErrors.role ? "lead-role-error" : undefined} />
                    {leadFieldErrors.role ? <small className="field-error" id="lead-role-error">{leadFieldErrors.role}</small> : null}
                  </label>
                  <label className={`field-wide${leadFieldErrors.challenge ? " has-error" : ""}`} htmlFor="lead-challenge">
                    <span>What happened the last time work got stuck? <i className="optional-mark">optional</i></span>
                    <textarea id="lead-challenge" name="challenge" rows={4} maxLength={2000} placeholder="e.g. Every morning our planner checks the ERP and calls suppliers to find which orders are short on material." aria-invalid={Boolean(leadFieldErrors.challenge)} aria-describedby={leadFieldErrors.challenge ? "lead-challenge-error" : undefined} />
                    {leadFieldErrors.challenge ? <small className="field-error" id="lead-challenge-error">{leadFieldErrors.challenge}</small> : null}
                  </label>
                </div>
                {leadError ? <p className="form-error" role="alert">{leadError}</p> : null}
                <button className="button button-amber" type="submit" disabled={leadSubmitting} aria-busy={leadSubmitting}>
                  {leadSubmitting ? "Sending…" : "Request a 30-minute call"} <ArrowUpRight size={20} />
                </button>
                <small className="form-note">We’ll email you to arrange a time.</small>
              </form>
            ) : (
              <div className="lead-success" ref={successRef} tabIndex={-1} role="status">
                <p>Thanks. We’ll email you to arrange a time for the 30-minute call.</p>
                <button className="text-button" type="button" onClick={() => { setLeadSubmitted(false); setLeadError(""); setLeadFieldErrors({}); }}>Send another enquiry</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>

    <StickyCta />

    <footer className="site-footer"><div className="shell">
      <div className="footer-top">
        <div className="footer-col footer-brand"><h2>Office</h2><address className="footer-address">BTM 2nd Stage, Bengaluru 560076</address></div>
        <nav className="footer-col" aria-label="Contact"><h2>Contact</h2><a href={`mailto:${businessEmail}`}>Email</a><a href={linkedinProfile} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={15} /></a></nav>
        <nav className="footer-col" aria-label="Legal"><h2>Legal</h2><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav>
      </div>
      <div className="footer-mark" aria-hidden="true" data-reveal>Xplormate</div>
      <div className="footer-bar bracketed"><span suppressHydrationWarning>© {year} XPLORMATE</span><a href="#top" className="footer-top-link">BACK TO TOP <ArrowUp size={13} /></a></div>
    </div></footer>
  </main>;
}
