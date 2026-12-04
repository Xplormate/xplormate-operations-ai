"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { track } from "@vercel/analytics";
import { ArrowRight, ArrowUp, ArrowUpRight, ChartColumn, Check, ChevronDown, CircleAlert, Database, Menu, Repeat, ShieldCheck, UserCheck, Users, Wrench, X } from "lucide-react";
import AreaCarousel, { type Area } from "./components/AreaCarousel";
import DotField from "./components/DotField";
import HeroStory, { type HeroScene } from "./components/HeroStory";
import OperatingLoop from "./components/OperatingLoop";
import RotatingWord from "./components/RotatingWord";
import StickyCta from "./components/StickyCta";
import ToolConveyor, { type ToolGroup } from "./components/ToolConveyor";

const linkedinProfile = "https://www.linkedin.com/in/jeetendra-yadav-4363457a/";
const businessEmail = "jeetendra@xplormate.com";
const year = new Date().getFullYear();

// Hero: each scene shows one clip, adds one entry to the agent card and marks the spot on the clip. Sample data only.
const heroScenes: HeroScene[] = [
  { label: "Reporting", image: "/media/hero-planning.webp", video: "/media/hero-planning.mp4", alt: "Operator pressing buttons on a lit machine control panel", focus: [0.62, 0.52], readout: "DAILY REVIEW · 07:30", short: "Morning review sent", entry: { time: "07:30", area: "Reporting", text: "Morning review sent: 3 exceptions, 7 actions with owners", status: "done", statusLabel: "Done" } },
  { label: "Quality", image: "/media/hero-weld.webp", video: "/media/hero-weld.mp4", alt: "Welder at work, sparks lighting a dark fabrication bay", focus: [0.59, 0.53], readout: "NCR-0418 · EVIDENCE 2/3", short: "CAPA owner reminded", entry: { time: "09:12", area: "Quality", text: "CAPA evidence missing. Owner reminded, due Thursday", status: "done", statusLabel: "Done" } },
  { label: "Maintenance", image: "/media/hero-maintenance.webp", video: "/media/hero-maintenance.mp4", alt: "Cutting head moving over a metal sheet", focus: [0.49, 0.72], readout: "WR-2291 · NO RESPONSE 42 MIN", short: "Work order escalated", entry: { time: "11:40", area: "Maintenance", text: "Cutter 2 work order past response time. Escalated", status: "done", statusLabel: "Done" } },
  { label: "Materials", image: "/media/hero-materials.webp", video: "/media/hero-materials.mp4", alt: "Forklift moving through warehouse racking", focus: [0.5, 0.62], readout: "PACKING FILM · 2 DAYS LEFT", short: "Order needs approval", entry: { time: "14:05", area: "Materials", text: "Packing film short for Friday. Order to backup supplier drafted", status: "waiting", statusLabel: "Needs approval" } },
];

// Where agents help. In the carousel: friction = what it watches, ai = what it handles on its own, human = what waits for approval.
const agents: Area[] = [
  { id: "quality", label: "Quality", index: "01", icon: ShieldCheck, image: "/media/area-quality.webp", code: "NCR-0418\nCAPA · OPEN\nEVIDENCE 2/3", title: "CAPA follow-up", friction: "NCRs, CAPAs and audit findings in your quality system.", ai: "Assigns owners, collects evidence, reminds before due dates and flags overdue items ahead of audits.", human: "Closing a CAPA and deciding what happens to held material.", measure: "Time from issue to verified closure", question: "Where are issues, actions and evidence recorded today?" },
  { id: "maintenance", label: "Maintenance", index: "02", icon: Wrench, image: "/media/area-maintenance.webp", code: "WR-2291\nPRIORITY · B\nSPARES ✓", title: "Breakdown follow-up", friction: "Breakdowns and work orders in your maintenance system.", ai: "Updates work orders, checks spares, escalates when response time is missed and tells planning which orders are at risk.", human: "Taking a machine down or buying spares.", measure: "Open-request age and repeat follow-ups", question: "How does a breakdown move from report to confirmed fix?" },
  { id: "handovers", label: "Production", index: "03", icon: Repeat, image: "/media/area-handovers.webp", code: "SHIFT B → C\nOPEN ITEMS · 5\nACK 3/5", title: "Shift handover", friction: "Shift logs and open issues.", ai: "Builds the handover, carries open items to the next shift with owners and asks for acknowledgement.", human: "Marking an issue closed.", measure: "Open items missed or explained twice", question: "How is acknowledgement captured between shifts today?" },
  { id: "reporting", label: "Reporting", index: "04", icon: ChartColumn, image: "/media/area-reporting.webp", code: "DAILY · 07:30\nEXCEPTIONS · 3\nACTIONS · 7", title: "Morning review", friction: "Plan versus actual, downtime, quality and dispatch.", ai: "Prepares the morning review with exceptions and owners, and tracks every action point until it’s closed.", human: "Sending the review to anyone outside the plant.", measure: "Preparation time and open action points", question: "Which morning report takes the most manual work?" },
];

// Sample agent run for the example section.
const agentRun = [
  { number: "01", time: "14:32", title: "Shortage spotted", copy: "The agent sees a raw-material shortage in the ERP against tomorrow’s plan for Line 2.", icon: CircleAlert },
  { number: "02", time: "14:33", title: "Facts checked", copy: "It checks stock in other stores and open POs. One PO is two days late.", icon: Database },
  { number: "03", time: "14:35", title: "Owners asked", copy: "It flags three affected orders, proposes a new run order for Line 2 and asks the buyer to confirm the supplier date by 17:00.", icon: Users },
  { number: "04", time: "15:10", title: "Planner approves", copy: "The planner approves the new run order. The agent updates every owner.", icon: UserCheck },
  { number: "05", time: "17:00", title: "Issue closed", copy: "The buyer confirms the supplier date and closes the issue.", icon: Check },
];

// Common plant systems, shown by category. Examples only: never describe them as partners or customers.
const systemGroups: ToolGroup[] = [
  { id: "erp", label: "ERP & planning", tools: [{ brand: "SAP", logo: "sap", area: "ERP / orders" }, { brand: "Oracle", logo: "oracle", area: "ERP / supply" }, { brand: "Dynamics 365", logo: "dynamics365", area: "ERP / finance" }, { brand: "Tally", logo: "tally", area: "Stock / accounts" }, { brand: "Odoo", logo: "odoo", area: "Materials / dispatch" }] },
  { id: "production", label: "Production & shop floor", tools: [{ brand: "Siemens", logo: "siemens", area: "MES / shop floor" }, { brand: "Rockwell Automation", logo: "rockwellautomation", area: "MES / production data" }, { brand: "ABB", logo: "abb", area: "Line data via MES" }] },
  { id: "quality", label: "Quality & maintenance", tools: [{ brand: "IBM Maximo", logo: "ibm", area: "Maintenance" }, { brand: "Google Forms", logo: "googleforms", area: "Inspections" }, { brand: "Jira", logo: "jira", area: "Work requests" }] },
  { id: "everyday", label: "Everyday work", tools: [{ brand: "Gmail", logo: "gmail", area: "Email" }, { brand: "Google Sheets", logo: "googlesheets", area: "Trackers" }, { brand: "Microsoft Excel", logo: "microsoftexcel", area: "Plans" }, { brand: "Power BI", logo: "powerbi", area: "Reports" }] },
];

const controls = [
  { title: "You approve key steps", copy: "Changes to the plan, orders and anything sent outside the plant wait for a person." },
  { title: "Every action is logged", copy: "You can see what the agent did and who approved it." },
  { title: "Your data stays yours", copy: "Used only for your plant’s work. Access starts read-only and you can remove it any time." },
];

const pilotPath = [
  { when: "1 week", title: "Prototype", copy: "Built on your data and tried by your team on last month’s real cases." },
  { when: "3 weeks", title: "First workflow", copy: "Live on your systems and used by your team every day. The pilot ends here, and we review the results together." },
  { when: "3 months", title: "More workflows", copy: "If the pilot worked, we add more workflows across your plant on the same connections. If not, we stop." },
];

const faq = [
  ["Will this replace my people?", "No. It takes the routine follow-up off them."],
  ["Is this a finished product?", "No. We build the agent for your workflow during the pilot, on your systems and data. That’s why a pilot starts with one workflow."],
  ["Who will we work with?", "The person who scopes your pilot also builds it and stays with you until it ends."],
  ["What do you need from us?", "One person who owns the workflow, access to the systems it touches and an hour a week."],
  ["What does a pilot cost?", "It depends on the workflow and the systems involved. We agree the fee in writing before we start."],
  ["What happens on the call?", "You walk us through one workflow that gets stuck. We tell you plainly whether an agent can help and, if it can, what a pilot would cover."],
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
      <a className="wordmark" href="#top" aria-label="Xplormate home"><img className="brand-logo" src="/xplormate-logo.jpg" alt="" width="44" height="44" /><span>Xplormate<span className="brand-dot">.</span></span></a>
      <nav className={`site-nav${navOpen ? " is-open" : ""}`} id="site-navigation" aria-label="Main navigation"><a href="#example" onClick={closeNav}>Example</a><a href="#agents" onClick={closeNav}>Where agents help</a><a href="#pilot" onClick={closeNav}>Pilot</a><a href="#questions" onClick={closeNav}>FAQ</a></nav>
      <div className="header-actions">
        <a className="header-cta" href="#contact" onClick={() => { closeNav(); track("cta_click", { location: "header" }); }}>Book a 30-minute call <ArrowUpRight size={16} /></a>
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
          <div className="hero-kicker"><span className="signal-pulse" /> FOR PLANT HEADS, COOs AND MDs</div>
          <h1>AI agents for <em>manufacturing</em> operations.</h1>
          <div className="hero-actions">
            <p><span className="hero-problem">Your systems already record the problem. Closing it still runs on calls, reminders and the morning meeting.</span>Your team makes the decisions. Agents follow up on <RotatingWord words={["shortages", "breakdowns", "quality issues", "morning review actions"]} suffix="." /></p>
            <div className="hero-buttons"><a className="button button-amber" href="#contact" onClick={() => track("cta_click", { location: "hero" })}>Book a 30-minute call <ArrowRight size={18} /></a><a className="button button-ghost" href="#example" onClick={() => track("example_click", { location: "hero" })}>See an example</a></div>
          </div>
        </div>
      </div>
    </section>

    <span id="example" className="anchor-target" aria-hidden="true" />
    <OperatingLoop stages={agentRun} alertLabel="MATERIALS" alertTitle="Raw material short for Line 2 tomorrow" hint="SCROLL TO FOLLOW THE AGENT">
      <div className="section-topline"><span>01 / EXAMPLE</span><span>SAMPLE DATA</span></div>
      <div className="section-heading split-heading signal-heading"><h2>One shortage.<br /><span className="dim">Handled before the next shift.</span></h2><p>How an agent would handle it, step by step.</p></div>
    </OperatingLoop>

    <section className="explorer" id="agents"><div className="shell">
      <div className="section-topline" data-reveal><span>02 / WHERE AGENTS HELP</span></div>
      <div className="section-heading split-heading" data-reveal><h2>Four more places<br /><span className="dim">a pilot could start.</span></h2><p>Pick an area to see what its agent would watch, handle and leave to your team.</p></div>
      <div data-reveal><AreaCarousel areas={agents} /></div>
    </div></section>

    <section className="systems-section" id="systems"><div className="shell">
      <div className="section-topline" data-reveal><span>03 / YOUR SYSTEMS</span></div>
      <div className="section-heading split-heading" data-reveal><h2>Works on what you already run.<br /><span className="dim">You stay in control.</span></h2><p>Your ERP, MES, quality and maintenance systems stay as they are. An agent connects only to what its workflow needs.</p></div>
      <div className="systems-map bracketed" data-reveal>
        <ToolConveyor groups={systemGroups} title="Systems an agent could work with." />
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
          <h2>Pick one workflow.<br /><span>See if it works.</span></h2>
          <p>A small paid pilot at one plant, with a fixed scope, measured against your own records.</p>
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
        <p className="pilot-path-note" data-reveal>Times count from the day system access is ready.</p>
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
            <h2>Tell us where work <em>gets stuck in your plant.</em></h2>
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
                    <span>Which workflow should we look at first? <i className="optional-mark">optional</i></span>
                    <textarea id="lead-challenge" name="challenge" rows={4} maxLength={2000} placeholder="e.g. Every morning our planner checks the ERP and calls suppliers to find which orders are short on material." aria-invalid={Boolean(leadFieldErrors.challenge)} aria-describedby={leadFieldErrors.challenge ? "lead-challenge-error" : undefined} />
                    {leadFieldErrors.challenge ? <small className="field-error" id="lead-challenge-error">{leadFieldErrors.challenge}</small> : null}
                  </label>
                </div>
                {leadError ? <p className="form-error" role="alert">{leadError}</p> : null}
                <button className="button button-amber" type="submit" disabled={leadSubmitting} aria-busy={leadSubmitting}>
                  {leadSubmitting ? "Sending…" : "Book a 30-minute call"} <ArrowUpRight size={20} />
                </button>
                <small className="form-note">We use your details only to reply.</small>
              </form>
            ) : (
              <div className="lead-success" ref={successRef} tabIndex={-1} role="status">
                <p>Thanks. We’ll email you to fix a time for the 30-minute call.</p>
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
        <div className="footer-col footer-brand"><h2>Office</h2><address className="footer-address">BTM 2nd Stage, Bengaluru 560076</address><p className="footer-programs">Part of NVIDIA Inception and Razorpay Rize</p></div>
        <nav className="footer-col" aria-label="Contact"><h2>Contact</h2><a href={`mailto:${businessEmail}`}>Email</a><a href={linkedinProfile} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={15} /></a></nav>
        <nav className="footer-col" aria-label="Legal"><h2>Legal</h2><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav>
      </div>
      <div className="footer-mark" aria-hidden="true" data-reveal>Xplormate<span>.</span></div>
      <div className="footer-bar bracketed"><span suppressHydrationWarning>© {year} XPLORMATE</span><a href="#top" className="footer-top-link">BACK TO TOP <ArrowUp size={13} /></a></div>
    </div></footer>
  </main>;
}
