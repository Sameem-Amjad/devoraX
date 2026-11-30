"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import {
  Star, MapPin, ExternalLink, Award, Briefcase, GraduationCap,
  HeartPulse, PhoneCall, Bot, ClipboardCheck, Building2, MessageSquare,
} from "lucide-react";
import { USMAN_PROFILES, USMAN_SITE as SITE } from "./usmanProfiles";

/**
 * Usman's profile, in the same style as the founder's above it (30 Nov 2026,
 * at Sameem's request), mirrored on wide screens so the two read as a pair.
 *
 * Every fact here comes from Usman's own site, muhammadusman.sameemamjad.com
 * (home page, /resume and /work, read 30 Nov 2026), so each one is checkable
 * where he publishes it. Nothing is inferred: no years-of-experience figure,
 * because his résumé dates his engineering work from 2024 and the older
 * "5+ years" line could not be matched to it.
 */

const STATS = [
  { value: "28",  label: "Products Built"   },
  { value: "16",  label: "Live Demos"       },
  { value: "5.0", label: "Fiverr Rating"    },
  { value: "3",   label: "Client Countries" },
];

const SKILLS = [
  { group: "AI & ML",  items: ["PyTorch", "scikit-learn", "Whisper", "Transformers", "OpenAI API", "Gemini", "Function calling"] },
  { group: "Frontend", items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "PWA / Workbox"] },
  { group: "Backend",  items: ["Node.js", "Express", "FastAPI", "Python", "PostgreSQL", "Supabase", "MongoDB"] },
  { group: "Security", items: ["Row-level security", "JWT & TOTP MFA", "Multi-tenancy", "Edge Functions"] },
  { group: "Cloud",    items: ["Docker", "AWS EC2", "Vercel", "CI/CD", "GitHub Actions", "Nginx"] },
];

// Each card says who the work was for, as his own /work page labels it, and
// opens that project's page on his site.
const PROJECTS = [
  { icon: HeartPulse,     name: "SehatSync",                 desc: "AI-assisted healthcare triage and teleconsultation",                stack: "PyTorch · FastAPI · Whisper · React",          where: "COMSATS capstone · co-lead engineer", slug: "sehatsync",           accent: "from-teal-500 to-emerald-500",  glow: "rgba(20,184,166,0.15)"  },
  { icon: PhoneCall,      name: "VoiceDesk",                 desc: "White-label AI voice receptionist that answers calls, books and qualifies leads", stack: "Node.js · Deepgram · Gemini · Twilio",  where: "DevoraX product · live demo",         slug: "voicedesk",           accent: "from-cyan-500 to-blue-500",     glow: "rgba(6,182,212,0.15)"   },
  { icon: Bot,            name: "NexusAgent",                desc: "Multi-agent AI that turns a product brief into a full architecture plan", stack: "Next.js 15 · Prisma · Gemini · Claude", where: "His own product · live demo",         slug: "nexusagent",          accent: "from-violet-500 to-purple-500", glow: "rgba(139,92,246,0.15)"  },
  { icon: ClipboardCheck, name: "RICS Home Survey Platform", desc: "Offline-first field reporting for chartered surveyors",              stack: "React · Supabase · 78 RLS policies · Workbox", where: "Freelance client delivery",           slug: "rics-survey",         accent: "from-emerald-500 to-teal-500",  glow: "rgba(16,185,129,0.15)"  },
  { icon: Building2,      name: "AI Property Matchmaker",    desc: "Recommendation engine that ranks listings and explains why",       stack: "React · Node.js · Express · MongoDB",           where: "Freelance client delivery",           slug: "property-matchmaker", accent: "from-pink-500 to-rose-500",     glow: "rgba(236,72,153,0.15)"  },
  { icon: MessageSquare,  name: "ChatGPT Agent Platform",    desc: "Custom AI agent with an Instruction Manager and one-line website embed", stack: "Node.js · OpenAI API · Function calling", where: "His own product · live demo",         slug: "chatgpt-agent",       accent: "from-orange-500 to-amber-500",  glow: "rgba(249,115,22,0.15)"  },
];

const CREDENTIALS = [
  { icon: GraduationCap, text: "COMSATS University Islamabad: BS Computer Science, 2023 to present" },
  { icon: Award,         text: "FlyRank AI: Backend AI Engineering Track, 2026 (in progress)" },
  { icon: Briefcase,     text: "QuantumLogics: AI Intern, 2026" },
];

export default function UsmanProfile() {
  return (
    <div id="usman" className="relative scroll-mt-28">
      <div className="absolute -top-10 left-0 w-[600px] h-[600px] bg-cyan-900/8 blur-[150px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: -8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative flex justify-center lg:justify-end mb-10"
      >
        <span className="text-xs font-semibold text-teal-400 uppercase tracking-widest px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 backdrop-blur-md">
          Meet the Co-founder
        </span>
      </motion.div>

      <div className="relative grid lg:grid-cols-[1fr_320px] gap-10 xl:gap-16 items-start">

        {/* Profile card: first on phones, on the right on wide screens */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center lg:items-start lg:order-2"
        >
          {/* Photo: a tall portrait, framed from the top */}
          <div className="relative mb-6 group">
            <div className="absolute -inset-3 rounded-full bg-gradient-to-br from-cyan-400/20 via-teal-400/10 to-emerald-400/20 blur-xl group-hover:blur-2xl transition-all duration-500 animate-pulse" />
            <div className="relative p-[2.5px] rounded-full bg-gradient-to-br from-cyan-400 via-teal-300 to-emerald-400 shadow-[0_0_30px_rgba(45,212,191,0.25)]">
              <div className="p-[2.5px] rounded-full bg-[#020202]">
                <div className="relative w-44 h-44 rounded-full overflow-hidden">
                  <Image src="/images/usman_cto.jpeg" alt="Usman, co-founder of DevoraX" fill className="object-cover object-top" sizes="176px" />
                </div>
              </div>
            </div>
            <div className="absolute bottom-3 right-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 border border-teal-500/40 backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 inline-block" />
              <span className="text-[0.6rem] font-semibold text-teal-300 uppercase tracking-wider">Co-founder</span>
            </div>
          </div>

          <h3 className="text-3xl font-bold text-white text-center lg:text-left leading-tight">Usman</h3>
          <p className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-400 font-semibold text-sm mt-1.5 text-center lg:text-left">
            Co-founder · DevoraX
          </p>
          <p className="text-gray-400 text-xs mt-0.5 text-center lg:text-left">AI & Full-Stack Engineer</p>

          <div className="flex items-center gap-1.5 mt-3 text-gray-400 text-xs">
            <MapPin className="w-3.5 h-3.5 text-teal-500 flex-shrink-0" />
            <span>Pakistan · Remote</span>
          </div>

          <div className="flex items-center gap-2.5 mt-4 px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-emerald-500/20 transition-colors">
            <div className="flex gap-0.5" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
              ))}
            </div>
            <span className="text-white font-bold text-sm font-mono">5.0</span>
            <span className="text-gray-400 text-xs">· Fiverr rating</span>
          </div>

          <div className="flex flex-wrap justify-center lg:justify-start gap-2 mt-4">
            {USMAN_PROFILES.map(({ label, href, hover }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/5 text-gray-300 text-xs font-medium transition-all duration-200 cursor-pointer ${hover}`}
              >
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                {label}
                <span className="sr-only"> (Usman, opens in a new tab)</span>
              </a>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-6 w-full">
            {STATS.map(({ value, label }, i) => (
              <motion.div key={label}
                initial={{ opacity: 0, scale: 0.85 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 + i * 0.06 }}
                className="p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-teal-500/15 transition-colors text-center"
              >
                <div className="text-2xl font-bold font-mono text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-400">{value}</div>
                <div className="text-[0.6rem] text-gray-400 uppercase tracking-wider mt-0.5">{label}</div>
              </motion.div>
            ))}
          </div>

          <div className="mt-5 w-full space-y-2">
            {CREDENTIALS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-white/[0.02] border border-white/5">
                <Icon className="w-3.5 h-3.5 text-teal-400/80 flex-shrink-0" aria-hidden="true" />
                <span className="text-xs text-gray-400 leading-snug">{text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Details: on the left on wide screens */}
        <div className="space-y-10 lg:order-1">

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="space-y-4">
            <p className="text-gray-200 text-lg leading-relaxed">
              Usman is an{" "}
              <span className="text-white font-semibold">AI and full-stack engineer</span>{" "}
              who builds production web platforms and applied machine-learning systems, from
              multi-tenant SaaS on Next.js and Supabase to calibrated clinical risk models served
              through FastAPI.
            </p>
            <p className="text-gray-400 text-base leading-relaxed">
              As DevoraX&apos;s <span className="text-teal-400 font-medium">co-founder</span>, he leads the
              technical side: the architecture, the build and the delivery process, and he works on
              every sprint with Sameem. He owns the engineering end to end, from the data model and its
              security to the APIs, the integrations and the interface. On Fiverr, where he has
              freelanced since April 2024, his profile holds a{" "}
              <span className="text-white font-medium">5.0 rating</span>.
            </p>
            <p className="text-gray-400 text-sm leading-relaxed">
              He co-leads <span className="text-gray-200">SehatSync</span>, an AI triage and
              teleconsultation platform, as his capstone at COMSATS University Islamabad, where he is
              completing a BS in Computer Science.
            </p>
          </motion.div>

          {/* Tech stack */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 }}>
            <span className="text-xs font-semibold text-teal-400 uppercase tracking-widest">Tech Stack</span>
            <div className="mt-4 space-y-3">
              {SKILLS.map(({ group, items }) => (
                <div key={group} className="flex flex-wrap items-start gap-2">
                  <span className="text-[0.6rem] text-gray-400 uppercase tracking-widest mt-1.5 w-20 flex-shrink-0">{group}</span>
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
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
            <span className="text-xs font-semibold text-teal-400 uppercase tracking-widest">Notable Projects</span>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 mt-4">
              {PROJECTS.map(({ icon: Icon, name, desc, stack, where, slug, accent, glow }, i) => (
                <motion.a key={name}
                  href={`${SITE}/work/${slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.06 }}
                  style={{ "--glow": glow } as React.CSSProperties}
                  className="group relative block p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all duration-300 overflow-hidden"
                >
                  <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-teal-500/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-xl"
                    style={{ background: `radial-gradient(ellipse at 30% 50%, var(--glow) 0%, transparent 70%)` }} />
                  <div className={`relative w-9 h-9 rounded-xl bg-gradient-to-br ${accent} p-[1.5px] mb-3`}>
                    <div className="w-full h-full rounded-[10px] bg-[#080808] flex items-center justify-center">
                      <Icon className="w-4 h-4 text-white/80" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="relative">
                    <div className="flex items-center gap-1.5 font-bold text-white text-sm mb-1">
                      {name}
                      <ExternalLink className="w-3 h-3 text-gray-500 group-hover:text-teal-400 transition-colors" aria-hidden="true" />
                    </div>
                    <div className="text-gray-400 text-xs leading-relaxed mb-2.5">{desc}</div>
                    <div className="text-[0.6rem] font-mono text-teal-400/80 tracking-wide">{stack}</div>
                    <div className="text-[0.6rem] text-gray-400 mt-1.5">{where}</div>
                  </div>
                  <span className="sr-only"> (on Usman&apos;s site, opens in a new tab)</span>
                </motion.a>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
