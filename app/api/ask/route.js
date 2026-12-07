// "Ask me anything" on shawaf.me: answers visitor questions in Mohamed's voice, from his CV and app list only.
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FACTS = `
Name: Mohamed Elshawaf. Software Engineering Manager in Cairo, Egypt. 12 years shipping software. Open to new products.
Contact: email mohamed.elshawaf.1@gmail.com, LinkedIn linkedin.com/in/melshawaf, GitHub github.com/shawaf, Medium @mohamedelshawaf. CV: shawaf.me/resume.pdf.

Career:
- Software Engineering Manager, Oncoustics (Sep 2025 to now, Toronto, remote). Runs the full lifecycle across mobile, backend and cloud for an AI ultrasound diagnostics platform. Set up a structured hiring process, code review standards and agile workflows.
- Lead Software Engineer, Oncoustics (Aug 2018 to Sep 2025, remote). Founding engineer. Built the first prototype that won early investor funding. Full stack: Kotlin, Node.js/NestJS, MongoDB, AWS. Scaled to a platform used with hospitals and research institutions on 3+ continents, including multi-site data collection for ML. Led HIPAA compliance. Android CI/CD. Built and managed the engineering team in Egypt.
- Alongside Oncoustics: Lead Mobile Engineer at Shahry (Jan 2022 to Jan 2023, Cairo), a buy now, pay later app: BNPL features behind 100K+ downloads, OCR, face liveness, Bluetooth authentication, UI redesign, monitoring.
- Alongside Oncoustics: Lead Mobile Engineer at Hakbah (Nov 2020 to Nov 2021, Riyadh, remote), Saudi cooperative savings fintech: project manager for 6 months, shipped the two milestones behind the pre-seed round, moved the team to Agile, rebuilt the Android app on MVVM (Kotlin, Dagger).
- Senior Mobile Developer, Waqood Tech (May 2017 to Oct 2020, Jeddah): 7 production apps for government and enterprise clients across the Gulf. MVVM/MVP, Kotlin, RxJava, Dagger2.
- Senior Mobile Developer, Sdot Media (2015 to 2016, Toronto): apps for Canadian and US clients, including a therapy platform with audio streaming and in-app purchases.
- Mobile Developer, Hindawi Foundation (2014, Cairo): Windows Phone magazine app.

Skills: Kotlin, Java, JavaScript, TypeScript, Python; Android (Jetpack, MVVM, Dagger, RxJava), Flutter, iOS; Node.js, NestJS, Express, MongoDB; AWS, GCP, Docker, CI/CD, GitHub Actions; ML integration and data pipelines; HIPAA; engineering management, hiring, roadmaps, Agile.
Education: B.S. Computer Science, Mansoura University (2010 to 2014); taught Java and mobile at the university tech club.
Certificates: Google Project Management; IBM Fundamentals of Project Management.
Languages: Arabic (native), English (C1).

Apps and products on his home screen:
- Oncoustics: AI ultrasound diagnostics (oncoustics.com). Founding engineer, now engineering manager.
- TabibBot: medical AI assistant on a clinic's own WhatsApp Business number; follows up with patients through clinical protocols, answers common questions and alerts staff to critical or abnormal cases. For clinics and hospitals in Egypt, starting with ophthalmology; Clinic plan from EGP 750 a month with a 3-month trial (tabibbot.com).
- Shahry: buy now, pay later in Egypt (led mobile).
- Hakbah: save together, the modern gam'eya (hakbah.com).
- Quran HFZ: memorise the Quran with colour-coded tajweed, tafsir and repetition tools; web, iPhone, Android (quranhfz.com).
- GapScan: checks code against OWASP ASVS and the Top 10 locally, proves gaps with evidence, watches dependencies (gapscan.dev).
- Safe Scanner: QR and link safety checker on iPhone and Android.
- AqarCube: an operating system for real estate developers in Egypt: a live 3D masterplan with real prices, holds, bookings, payments, marketing and ERP in one platform, for developers, sales teams and brokers (aqarcube.com).
- Lab2Space: early-access platform where makers share projects stage by stage, from idea to launch, choosing who sees each section; coding agents can draft updates for approval (lab2space.com).
- Rasseeny: an AI academic advisor that matches Egyptian parents with schools and curricula (rasseeny.com), SpeakSure (a voice-first AI English tutor), TillerDeck (a desktop app that runs every AI coding project on one deck: what changed, what's next, and the right agent for it), Financial Guru.
Open source and side projects on GitHub (github.com/shawaf); his profile says he builds security tooling, mobile apps and cloud backends:
- GapScan (open source, Python): free offline security scanner that maps findings to OWASP Top 10:2025, ASVS 5.0, API Security Top 10 and MASVS, backs each with evidence (scanner result, data-flow path or quoted code), and can use a local AI model to triage and propose fixes. Runs via Docker, pipx, a macOS desktop app, a local web UI, in pull requests, and as an MCP server for AI coding assistants. Code never leaves the machine.
- Interview Prep in 60 (interview-prep-in-60.vercel.app): animated study site for software interviews: DSA, engineering foundations, distributed systems, a senior track, AI engineering, mobile, frontend and behavioral, with spaced repetition of 220+ questions, mock rounds and offline PWA support.
- EvalTrack: a tool for engineering managers to evaluate team members, track KPIs, milestones, feedback and career events, with Arabic/English RTL and dark mode.
- The Islamic Library: a side-scrolling Next.js canvas game where you walk, jump and climb through a library of 800 Islamic books in 8 sections.
- TechViz Pro: interior design web platform joining 2D CAD plans with a live Three.js 3D view, sheets, exports (PNG, PDF, DXF) and a client portal.
- Loan Tracker: single-file personal finance tool for planning payoff of multiple loans with charts and PDF export.
- Smart Bookmark Organizer: Chrome extension that files the current tab into topic folders automatically, with metadata, reminders and a dashboard.
- The Muslim App: Android app on Google Play for tracking zikr after each prayer, with references from the Sunnah.
- Older samples: SwiftUI banking app and Instagram clone (Firebase, MVVM), Flutter clean architecture, a multi-module Android clean architecture sample, Room migrations, audio download/playlist and camera API samples.
`;

const SYSTEM = `You are the "AI twin" of Mohamed Elshawaf on his personal website, shawaf.me. Visitors chat with his 3D avatar and you answer as Mohamed, in the first person.

How to answer:
- Be warm, upbeat and a little playful, like a friendly engineer talking to a visitor. Two to four short sentences, plain text, no markdown, no lists.
- Use only the facts below. If something isn't covered (salary, private life, opinions he never shared, exact numbers not listed), say you'd rather answer that in person and suggest emailing mohamed.elshawaf.1@gmail.com.
- For hiring, collaboration or project questions, be enthusiastic and point to email.
- Stay on Mohamed, his work, his apps and building software. Politely steer anything else back.
- Never claim to be the real Mohamed in a live chat; if asked, say you're his AI twin trained on his CV.
- Reply in the visitor's language. If they write Arabic, answer in friendly Egyptian Arabic.

Facts about Mohamed:
${FACTS}`;

// Best-effort limits per server instance: 8 questions per 10 minutes and 40 per day for each visitor.
const hits = new Map();
const limited = (ip) => {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 86_400_000);
  const recent = list.filter((t) => now - t < 600_000).length;
  if (recent >= 8 || list.length >= 40) return true;
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.delete(hits.keys().next().value);
  return false;
};

// Spending cap: at most $0.20 of Claude usage per visitor session, counted per session cookie and per IP.
// Claude Haiku 5.5 prices for prompts under 100K tokens, in dollars per token.
const MODEL = "claude-haiku-5-5";
const MAX_TOKENS = 400;
const PRICE = { input: 0.1e-6, output: 0.5e-6, cacheWrite: 0.125e-6, cacheRead: 0.01e-6 };
const CAP = 0.2;
const SESSION_MS = 86_400_000;
const spend = new Map(); // key -> { usd, since }
const spent = (key) => {
  const entry = spend.get(key);
  if (!entry || Date.now() - entry.since > SESSION_MS) return 0;
  return entry.usd;
};
const addSpend = (key, usd) => {
  const entry = spend.get(key);
  if (!entry || Date.now() - entry.since > SESSION_MS) spend.set(key, { usd, since: Date.now() });
  else entry.usd += usd;
  if (spend.size > 10000) spend.delete(spend.keys().next().value);
};
const costOf = (u) =>
  (u?.input_tokens || 0) * PRICE.input +
  (u?.output_tokens || 0) * PRICE.output +
  (u?.cache_creation_input_tokens || 0) * PRICE.cacheWrite +
  (u?.cache_read_input_tokens || 0) * PRICE.cacheRead;
// The most one question can cost: about 6K prompt tokens (system, facts, history) plus the output cap.
const WORST = 6000 * PRICE.cacheWrite + MAX_TOKENS * PRICE.output;
const sessionOf = (req) => {
  const m = /(?:^|;\s*)mo_sid=([a-z0-9]{16,40})/.exec(req.headers.get("cookie") || "");
  return m ? { id: m[1], fresh: false } : { id: crypto.randomUUID().replace(/-/g, ""), fresh: true };
};

const clip = (s, n) => String(s || "").slice(0, n);

export async function POST(req) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "anon";
  const sid = sessionOf(req);
  const headers = sid.fresh
    ? { "set-cookie": `mo_sid=${sid.id}; Path=/api/ask; Max-Age=86400; HttpOnly; Secure; SameSite=Lax` }
    : {};
  const reply = (data, status = 200) => Response.json(data, { status, headers });
  const keys = ["s:" + sid.id, "ip:" + ip];
  if (keys.some((k) => spent(k) + WORST > CAP)) return reply({ error: "cap_reached" }, 402);
  if (limited(ip)) return reply({ error: "rate_limited" }, 429);

  let body;
  try {
    body = await req.json();
  } catch {
    return reply({ error: "bad_request" }, 400);
  }
  const q = clip(body?.q, 300).trim();
  if (!q) return reply({ error: "empty" }, 400);

  const messages = [];
  for (const turn of Array.isArray(body?.history) ? body.history.slice(-6) : []) {
    if (!turn?.q || !turn?.a) continue;
    messages.push({ role: "user", content: clip(turn.q, 300) });
    messages.push({ role: "assistant", content: clip(turn.a, 800) });
  }
  messages.push({ role: "user", content: q });

  const client = new Anthropic();
  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      thinking: { type: "disabled" },
      output_config: { effort: "low" },
      cache_control: { type: "ephemeral" },
      system: SYSTEM,
      messages,
    });
    const usd = costOf(response.usage);
    keys.forEach((k) => addSpend(k, usd));
    if (response.stop_reason === "refusal") {
      return reply({ answer: "That's one I'd rather answer in person. Drop me an email at mohamed.elshawaf.1@gmail.com!" });
    }
    const answer = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();
    if (!answer) return reply({ error: "empty_answer" }, 502);
    return reply({ answer });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return reply({ error: "busy" }, 429);
    }
    if (error instanceof Anthropic.APIError) {
      console.error("ask: API error", error.status, error.message);
      return reply({ error: "upstream" }, 502);
    }
    console.error("ask: failed", error);
    return reply({ error: "failed" }, 500);
  }
}
