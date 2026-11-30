"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import UsmanProfile from "./UsmanProfile";
import {
  Star, MapPin, ExternalLink, Award,
  Code2, Server, Smartphone, Zap, Globe, Briefcase,
  GraduationCap,
} from "lucide-react";

// ── Founder data ──────────────────────────────────────────────────────────────

// Checkable against the public Fiverr profile. "5+ Years" overstated it: Sameem
// has sold on Fiverr since January 2022. The review count is not shown because
// the figures in circulation (20, 21, 30+, 56) disagree with each other.
const STATS = [
  { value: "4+",   label: "Years Exp."        },
  { value: "50+",  label: "Fiverr Projects"   },
  { value: "5.0",  label: "Fiverr Rating"     },
  { value: "4",    label: "Client Countries"  },
];

const SKILLS = [
  { group: "Frontend",  items: ["Next.js", "React.js", "TypeScript", "Tailwind CSS", "React Native", "Flutter"] },
  { group: "Backend",   items: ["Node.js", "Nest.js", "Express.js", "BullMQ", "Microservices"] },
  { group: "Database",  items: ["MongoDB", "PostgreSQL", "Redis", "Supabase", "Firebase"] },
  { group: "Cloud",     items: ["AWS EC2/S3", "Docker", "Kubernetes", "CI/CD", "GitHub Actions"] },
];

// Each card says who the work was for: an employer, or Sameem's direct client.
const PROJECTS = [
  { icon: Zap,       name: "WOD Pro League", desc: "Functional-fitness competitions with live leaderboards", stack: "Socket.io · Redis · Stripe",          where: "As an engineer at Zencloud",            accent: "from-teal-500 to-emerald-500",   glow: "rgba(20,184,166,0.15)" },
  { icon: Server,    name: "JUJU",           desc: "Media streaming & upload processing pipeline",          stack: "Node.js · FFmpeg · BullMQ · AWS S3",  where: "Direct client work",                    accent: "from-cyan-500 to-blue-500",      glow: "rgba(6,182,212,0.15)"  },
  { icon: Globe,     name: "Barfly",         desc: "Flight-transfer risk check inside got2.travel",         stack: "Duffel API · Node.js · AWS",          where: "As an engineer at Zencloud",            accent: "from-violet-500 to-purple-500",  glow: "rgba(139,92,246,0.15)" },
  { icon: Code2,     name: "Afriva",         desc: "Fashion marketplace: storefront and seller dashboard",  stack: "Next.js 15 · Supabase · Redux",       where: "DevoraX client",                        accent: "from-emerald-500 to-teal-500",   glow: "rgba(16,185,129,0.15)" },
  { icon: Smartphone,name: "Bondly",         desc: "Pet-care subscriptions with push notifications",        stack: "Node.js · Firebase · Stripe",         where: "As an engineer at Webrange Solutions",  accent: "from-pink-500 to-rose-500",      glow: "rgba(236,72,153,0.15)" },
  { icon: Briefcase, name: "e-fuldmagt",     desc: "Danish digital power of attorney, built to GDPR requirements", stack: "MitID via Criipto · PDF-Lib · i18next", where: "As an engineer at Zencloud",       accent: "from-orange-500 to-amber-500",   glow: "rgba(249,115,22,0.15)" },
];

const SOCIALS = [
  // Portfolio first: it is Sameem's own site and the primary identity URL,
  // matching the first entry in the Person `sameAs` on this page. A real
  // anchor, not just schema — a hyperlink and an entity assertion are
  // different signals and this page should carry both.
  { label: "Portfolio", href: "https://sameemamjad.com",                      hover: "hover:border-teal-500/40 hover:text-teal-400 hover:bg-teal-500/5" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/sameem-amjad-dev/", hover: "hover:border-blue-500/40 hover:text-blue-400 hover:bg-blue-500/5" },
  { label: "Fiverr",   href: "https://www.fiverr.com/sameemamjad",            hover: "hover:border-emerald-500/40 hover:text-emerald-400 hover:bg-emerald-500/5" },
  // The same three addresses as FOUNDER_PROFILES in data/brand.ts.
  { label: "Upwork",         href: "https://www.upwork.com/freelancers/~01138a1c09cad4ab6e", hover: "hover:border-green-500/40 hover:text-green-400 hover:bg-green-500/5" },
  { label: "PeoplePerHour",  href: "https://www.peopleperhour.com/freelancer/sameem-amjad-senior-backend-full-stack-engineer-zzyjxjay", hover: "hover:border-amber-500/40 hover:text-amber-400 hover:bg-amber-500/5" },
  { label: "Freelancer.com", href: "https://www.freelancer.com/u/sameemamjadarsu7", hover: "hover:border-sky-500/40 hover:text-sky-400 hover:bg-sky-500/5" },
  { label: "Website", href: "https://thedevorax.tech/",                       hover: "hover:border-teal-500/40 hover:text-teal-400 hover:bg-teal-500/5" },
];

// ── Team ──────────────────────────────────────────────────────────────────────
// Real, verifiable people only. Five fabricated members (Ali Raza, Zara Khan,
// Fatima Shah, Hassan Malik, Nadia Qureshi) were removed: invented staff on a
// team page is a direct trust/E-E-A-T liability, and it undermines the credibility
// of the case studies and research the site is built to be cited for.

type Member = {
  initials: string;
  name: string;
  role: string;
  bio: string;
  skills: string[];
  gradient: string;
  location: string;
  /** Year joined. Omitted rather than guessed. */
  since?: string;
  image?: string;
  /** The person's own site, shown on the card and given as sameAs in page.tsx. */
  website?: string;
  lead?: boolean;
};

// Usman has a full profile of his own above the team grid (UsmanProfile.tsx,
// 30 Nov 2026). This grid is for anyone else who joins: it renders only when
// there is someone to list.
const TEAM: Member[] = [
  // Muneeb Jutt and Muhammad Fakhar belong here. Their entries are intentionally
  // absent until their real title, focus and skills are confirmed — LinkedIn
  // blocks automated reads (HTTP 999), and there are 100+ people sharing these
  // names, so anything inferred would risk publishing the wrong person's career
  // on a public page and in Person structured data.
];

// ── Component ─────────────────────────────────────────────────────────────────

export default function TeamClient() {
  return (
    <div className="min-h-screen bg-[#020202] text-white selection:bg-teal-500/30 font-sans">

      {/* This page used to draw its own fixed top bar (a logo and a Back
          button) from before the site had a shared header. Both were fixed at
          top-0 and z-50, so on /team the bar sat over the main navigation and
          the "Book a Call" button, and the page had two banner landmarks. The
          root layout's header now serves this page like every other. */}
      <main id="main-content" className="pt-24">

        {/* ════════════════════════════════════════════════
            FOUNDER SECTION
        ════════════════════════════════════════════════ */}
        <section id="founder" className="bg-[#030303] relative overflow-hidden">

          {/* Ambient glows */}
          <div className="absolute top-60 right-0 w-[700px] h-[700px] bg-teal-900/8 blur-[160px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 left-10 w-[500px] h-[500px] bg-cyan-900/8 blur-[130px] rounded-full pointer-events-none" />

          {/* Banner */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="relative h-56 sm:h-72 md:h-80 w-full overflow-hidden"
          >
            <Image
              src="/images/banner.jpg"
              alt="Sameem Amjad, founder of DevoraX"
              fill
              className="object-cover object-top"
              priority
              // Without `sizes`, next/image assumes 100vw for a `fill` image and
              // the browser picks the largest candidate in the srcSet — a
              // desktop-width file downloaded onto a phone.
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-[#030303]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#030303]/60 via-transparent to-[#030303]/60" />

            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="absolute top-6 left-6 md:left-10"
            >
              <span className="text-xs font-semibold text-teal-400 uppercase tracking-widest px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 backdrop-blur-md">
                Meet the Founder
              </span>
            </motion.div>
          </motion.div>

          {/* Content */}
          <div className="max-w-7xl mx-auto px-6 pb-24 -mt-28 relative z-10">
            <div className="grid lg:grid-cols-[320px_1fr] gap-10 xl:gap-16 items-start">

              {/* Left: Profile card */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-center lg:items-start"
              >
                {/* Photo */}
                <div className="relative mb-6 group">
                  <div className="absolute -inset-3 rounded-full bg-gradient-to-br from-teal-400/20 via-emerald-400/10 to-cyan-400/20 blur-xl group-hover:blur-2xl transition-all duration-500 animate-pulse" />
                  <div className="relative p-[2.5px] rounded-full bg-gradient-to-br from-teal-400 via-emerald-300 to-cyan-400 shadow-[0_0_30px_rgba(45,212,191,0.25)]">
                    <div className="p-[2.5px] rounded-full bg-[#030303]">
                      <div className="relative w-44 h-44 rounded-full overflow-hidden">
                        <Image src="/images/profile_image.jpg" alt="Sameem Amjad" fill className="object-cover" sizes="176px" />
                      </div>
                    </div>
                  </div>
                  <div className="absolute bottom-3 right-1 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 border border-emerald-500/40 backdrop-blur-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
                    <span className="text-[0.6rem] font-semibold text-emerald-400 uppercase tracking-wider">Available</span>
                  </div>
                </div>

                <h1 className="text-3xl font-bold text-white text-center lg:text-left leading-tight">Sameem Amjad</h1>
                <p className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400 font-semibold text-sm mt-1.5 text-center lg:text-left">
                  Founder & Lead Architect Engineer · DevoraX
                </p>
                <p className="text-gray-500 text-xs mt-0.5 text-center lg:text-left">Full-Stack Architect · Cloud Engineer</p>

                <div className="flex items-center gap-1.5 mt-3 text-gray-500 text-xs">
                  <MapPin className="w-3.5 h-3.5 text-teal-500 flex-shrink-0" />
                  <span>Pakistan · Remote · Clients in the US, UK, Canada, Hong Kong</span>
                </div>

                <div className="flex items-center gap-2.5 mt-4 px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-emerald-500/20 transition-colors">
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                    ))}
                  </div>
                  <span className="text-white font-bold text-sm font-mono">5.0</span>
                  <span className="text-gray-500 text-xs">· Fiverr rating</span>
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  {SOCIALS.map(({ label, href, hover }) => (
                    <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/5 text-gray-400 text-xs font-medium transition-all duration-200 cursor-pointer ${hover}`}
                    >
                      <ExternalLink className="w-3 h-3" />
                      {label}
                    </a>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5 mt-6 w-full">
                  {STATS.map(({ value, label }, i) => (
                    <motion.div key={label}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 + i * 0.06 }}
                      className="p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-teal-500/15 transition-colors text-center"
                    >
                      <div className="text-2xl font-bold font-mono text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400">{value}</div>
                      <div className="text-[0.6rem] text-gray-500 uppercase tracking-wider mt-0.5">{label}</div>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-5 w-full space-y-2">
                  {[
                    { icon: GraduationCap, text: "COMSATS University: B.Sc. CS, 2023" },
                    { icon: Award,         text: "GDSC Islamabad: Web Dev, 2023" },
                    { icon: Award,         text: "Fiverr: Freelancing Essentials, 2024" },
                  ].map(({ icon: Icon, text }) => (
                    <div key={text} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-white/[0.02] border border-white/5">
                      <Icon className="w-3.5 h-3.5 text-teal-400/70 flex-shrink-0" />
                      <span className="text-xs text-gray-400 leading-snug">{text}</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Right: Details */}
              <div className="space-y-10 pt-4 lg:pt-32">

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="space-y-4">
                  <p className="text-gray-200 text-lg leading-relaxed">
                    I&apos;m a{" "}
                    <span className="text-white font-semibold">Software Engineer specializing in scalable backend architectures</span>{" "}
                    and high-performance full-stack ecosystems. I don&apos;t just build applications: I engineer secure,
                    data-driven systems that solve complex business problems.
                  </p>
                  <p className="text-gray-400 text-base leading-relaxed">
                    As DevoraX&apos;s <span className="text-teal-400 font-medium">Founder & Lead Architect Engineer</span>, I run a
                    two-person studio with Usman, our co-founder, and we work on every sprint together. Sometimes a
                    designer or another specialist joins a project, and we name them to you before they start.
                    I have taken <span className="text-white font-medium">50+ projects on Fiverr since 2022</span>, and
                    as an engineer at Zencloud and Webrange Solutions I worked on real-time fitness leaderboards,
                    marketplaces and a Danish power-of-attorney service built to GDPR requirements, across the
                    MERN stack, Next.js, cloud infrastructure and mobile apps.
                  </p>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    My approach combines <span className="text-gray-300">clean, maintainable code</span> with
                    cloud infrastructure on AWS that can grow with the product.
                  </p>
                </motion.div>

                {/* Tech stack */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <span className="text-xs font-semibold text-teal-400 uppercase tracking-widest">Tech Stack</span>
                  <div className="mt-4 space-y-3">
                    {SKILLS.map(({ group, items }) => (
                      <div key={group} className="flex flex-wrap items-start gap-2">
                        <span className="text-[0.6rem] text-gray-600 uppercase tracking-widest mt-1.5 w-20 flex-shrink-0">{group}</span>
                        <div className="flex flex-wrap gap-1.5">
                          {items.map((skill) => (
                            <span key={skill} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white/[0.03] border border-white/5 text-gray-400 hover:border-teal-500/25 hover:text-teal-400 transition-all duration-150 cursor-default">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Notable projects */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                  <span className="text-xs font-semibold text-teal-400 uppercase tracking-widest">Notable Projects</span>
                  <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 mt-4">
                    {PROJECTS.map(({ icon: Icon, name, desc, stack, where, accent, glow }, i) => (
                      <motion.div key={name}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 + i * 0.06 }}
                        style={{ "--glow": glow } as React.CSSProperties}
                        className="group relative p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all duration-300 overflow-hidden cursor-default"
                      >
                        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-teal-500/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-xl"
                          style={{ background: `radial-gradient(ellipse at 30% 50%, var(--glow) 0%, transparent 70%)` }} />
                        <div className={`relative w-9 h-9 rounded-xl bg-gradient-to-br ${accent} p-[1.5px] mb-3`}>
                          <div className="w-full h-full rounded-[10px] bg-[#080808] flex items-center justify-center">
                            <Icon className="w-4 h-4 text-white/80" />
                          </div>
                        </div>
                        <div className="relative">
                          <div className="font-bold text-white text-sm mb-1">{name}</div>
                          <div className="text-gray-500 text-xs leading-relaxed mb-2.5">{desc}</div>
                          <div className="text-[0.6rem] font-mono text-teal-500/60 tracking-wide">{stack}</div>
                          <div className="text-[0.6rem] text-gray-600 mt-1.5">{where}</div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════
            TEAM SECTION
        ════════════════════════════════════════════════ */}
        <section className="py-28 bg-[#020202] border-t border-white/5 relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-teal-900/6 blur-[140px] rounded-full pointer-events-none" />

          <div className="max-w-7xl mx-auto px-6 relative z-10">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="inline-block text-xs font-semibold text-teal-400 uppercase tracking-widest mb-4 px-4 py-1.5 rounded-full bg-teal-500/5 border border-teal-500/20">
                The Team
              </span>
              <h2 className="text-4xl md:text-5xl font-bold text-white mt-2 mb-4">
                The People Behind{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400">
                  Every Build
                </span>
              </h2>
              <p className="text-gray-500 max-w-xl mx-auto text-base leading-relaxed">
                A small, senior team. Every person listed here works directly on client
                builds; we do not pad this page with profiles you will never meet.
              </p>
            </motion.div>

            {/* The co-founder's full profile, in the founder's style */}
            <UsmanProfile />

            {/* Team grid: anyone else who joins */}
            {TEAM.length > 0 && (
            <div className="mt-20 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {TEAM.map((member, i) => (
                <motion.div
                  key={member.name}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className={`group relative p-6 rounded-2xl bg-[#080808] border ${
                    member.lead ? "border-teal-500/25" : "border-white/5"
                  } hover:border-teal-500/30 transition-all duration-300 overflow-hidden`}
                >
                  {/* Top shimmer */}
                  <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-teal-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  {/* Avatar + name */}
                  <div className="flex items-start gap-4 mb-5">
                    {member.image ? (
                      // 96px, 112px from sm. The photo is a tall portrait, so it is
                      // framed from the top: a centred square cut off his hair.
                      <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 rounded-3xl p-[2px] bg-gradient-to-br from-teal-400 via-emerald-300 to-cyan-400 shadow-[0_0_24px_rgba(45,212,191,0.22)]">
                        <div className="relative w-full h-full rounded-[22px] overflow-hidden bg-[#030303]">
                          <Image src={member.image} alt={member.name} fill className="object-cover object-top" sizes="(min-width: 640px) 112px, 96px" />
                        </div>
                      </div>
                    ) : (
                      <div className={`w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br ${member.gradient} flex-shrink-0 flex items-center justify-center font-bold text-white text-lg shadow-lg`}>
                        {member.initials}
                      </div>
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-white text-base leading-tight">{member.name}</span>
                        {member.lead && (
                          <span className="text-[0.55rem] font-semibold text-teal-400 uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-teal-500/10 border border-teal-500/25">
                            Leadership
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-teal-400/80 mt-0.5 font-medium">{member.role}</div>
                      <div className="flex items-center gap-1 mt-1.5 text-gray-600 text-[0.65rem]">
                        <MapPin className="w-3 h-3" />
                        {member.location}
                      </div>
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="text-gray-500 text-xs leading-relaxed mb-5">{member.bio}</p>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {member.skills.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded-md text-[0.65rem] font-medium bg-white/[0.03] border border-white/5 text-gray-500">
                        {s}
                      </span>
                    ))}
                  </div>

                  {/* Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-4 border-t border-white/5">
                    <span className="text-[0.6rem] text-gray-600 uppercase tracking-wider font-mono">
                      {member.since ? `With DevoraX since ${member.since}` : "With DevoraX"}
                    </span>
                    {/* Only a link that is really published; no placeholder icons. */}
                    {member.website && (
                      <a
                        href={member.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-400 hover:text-teal-300 underline-offset-4 hover:underline transition-colors"
                      >
                        <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                        {member.website.replace(/^https?:\/\//, "")}
                        <span className="sr-only"> ({member.name}&apos;s website, opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
            )}

            {/* Hiring CTA */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="mt-16 text-center p-10 rounded-2xl bg-gradient-to-b from-teal-900/10 to-transparent border border-teal-500/10"
            >
              <h3 className="text-2xl font-bold text-white mb-3">Want to join the team?</h3>
              <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">
                We&apos;re always looking for exceptional engineers and designers who care about craft. Drop us a line.
              </p>
              <a
                href="mailto:business@thedevorax.tech"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-black text-sm font-bold hover:shadow-[0_0_25px_rgba(45,212,191,0.35)] transition-all duration-300"
              >
                Get in Touch
              </a>
            </motion.div>
          </div>
        </section>

      </main>
    </div>
  );
}
