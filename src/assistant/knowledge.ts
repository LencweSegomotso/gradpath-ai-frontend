import { CAREER_PROFILES } from '@/services/careerProfiles';
import type { AssistantContext } from '@/assistant/types';

type KnowledgeEntry = {
  id: string;
  topics: string[];
  keywords: string[];
  answer: (context: AssistantContext | null) => string;
};

const list = (items: string[]) => items.map((item) => `  • ${item}`).join('\n');

export function buildStudentSummary(context: AssistantContext | null): string {
  if (!context) return '';
  const { user, latestAnalysis } = context;
  const parts: string[] = [];
  if (user.qualification) parts.push(`Your qualification: ${user.qualification}${user.fieldOfStudy ? ` in ${user.fieldOfStudy}` : ''}`);
  if (user.careerInterests) parts.push(`Your stated career interests: ${user.careerInterests}`);
  if (latestAnalysis?.matches[0]) {
    const top = latestAnalysis.matches[0];
    parts.push(`Your latest CV analysis suggests ${top.career.title} (${top.score}% estimated match).`);
    if (top.missingCore.length) parts.push(`Skills not yet evident in your CV for this career: ${top.missingCore.slice(0, 5).join(', ')}.`);
  }
  return parts.length ? `\n\nWhat I can see from your GradPath profile:\n${list(parts)}` : '';
}

export const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: 'career-paths-cs',
    topics: ['career paths', 'qualifications', 'computer science', 'advanced diploma'],
    keywords: ['career', 'qualification', 'diploma', 'computer science', 'path', 'suitable'],
    answer: (context) => `With an Advanced Diploma in Computer Science, several career families align well with the qualification itself. The strongest starting points are:

**Software development** — building applications (web, mobile or desktop). Core skills: a programming language (Java, Python, C# or JavaScript), data structures, Git, testing, REST APIs.
**Web development** — front-end (HTML, CSS, JavaScript, React) or back-end (Node.js, Spring Boot, databases). Often the fastest field to build a visible portfolio in.
**Mobile development** — Android (Kotlin/Java) or cross-platform (Flutter, React Native). Core skills: UI lifecycles, APIs, local storage.
**Data analytics** — SQL, Excel/Power BI, statistics. A common entry route into data science later.
**IT support and systems** — troubleshooting, networking, operating systems. A practical first job that builds broad exposure.

How to choose: look at your CV analysis in GradPath, the modules you enjoyed most, and which of these you can build a small portfolio project in within the next month.${buildStudentSummary(context)}`,
  },
  {
    id: 'rest-apis',
    topics: ['REST APIs', 'Retrofit', 'Node.js', 'backend'],
    keywords: ['rest', 'api', 'retrofit', 'node', 'backend', 'explain'],
    answer: () => `**What a REST API is**

REST (Representational State Transfer) is a style for designing web APIs. The server exposes **resources** at URLs, and clients act on them with standard HTTP methods:

  • GET — read a resource (e.g. GET /api/students/42)
  • POST — create one (POST /api/students)
  • PUT/PATCH — update one
  • DELETE — remove one

Each request is stateless: the server keeps no memory between requests, so every request must carry what it needs (such as an auth token).

**How Retrofit talks to a Node.js backend**

1. **The Node.js server defines routes.** With Express, for example, \`app.get('/api/students/:id', ...)\` reads the student from a database and responds with JSON.
2. **Retrofit describes those routes in an interface.** You declare methods with annotations:

\`\`\`kotlin
interface StudentApi {
  @GET("api/students/{id}")
  suspend fun getStudent(@Path("id") id: String): Student
}
\`\`\`

3. **Retrofit turns a call into an HTTP request.** You build the client once with a base URL and a converter (usually Gson or Moshi):
\`\`\`kotlin
val api = Retrofit.Builder()
  .baseUrl("https://yourserver.com/")
  .addConverterFactory(MoshiConverterFactory.create())
  .build()
  .create(StudentApi::class.java)
\`\`\`
4. **The converter maps JSON to your Kotlin objects.** The server's JSON response becomes a \`Student\` instance — you never parse strings by hand.
5. **Coroutines handle the waiting.** \`suspend fun\` runs the request off the main thread; the UI layer collects the result.

In short: Node.js owns the data and the routes; Retrofit is the typed client that calls those routes and converts the JSON into usable objects.`,
  },
  {
    id: 'java-vs-kotlin',
    topics: ['Java', 'Kotlin', 'Android'],
    keywords: ['java', 'kotlin', 'android', 'difference'],
    answer: () => `**Java and Kotlin for Android**

Both compile to the same bytecode and run on the same JVM, so they can coexist in one project. The practical differences:

**Conciseness** — Kotlin removes huge amounts of boilerplate. Getters/setters, equals/hashCode and toString are generated; data classes do this in one line.
**Null safety** — Kotlin's type system distinguishes \`String\` (never null) from \`String?\` (may be null) at compile time, eliminating most \`NullPointerException\`s. Java only checks these at runtime (or with annotations).
**Coroutines vs threads** — Kotlin's coroutines make asynchronous work (network calls, database access) sequential-looking and lightweight. Java uses threads, callbacks or RxJava.
**Interoperability** — both directions are smooth; Kotlin can call Java libraries and vice versa.
**Google's stance** — Android tooling, samples and new APIs (Jetpack Compose) are Kotlin-first.

**When Java still matters** — maintaining older codebases, or learning fundamentals that transfer to both languages.

**Recommendation:** start new Android projects in Kotlin. It is the industry default and what most job listings now expect.`,
  },
  {
    id: 'cv-missing-skills',
    topics: ['CV', 'missing skills', 'improve'],
    keywords: ['cv', 'missing', 'improve', 'skills'],
    answer: (context) => {
      const analysis = context?.latestAnalysis;
      if (!analysis?.matches[0]) {
        return `I don't have a CV analysis saved on your profile yet, so I can't tell you which specific skills are missing. To get a grounded answer:

1. Open **CV Analysis** and upload your CV (PDF or DOCX) or paste its text.
2. Your skills are compared against reference sets for 11 career families.
3. The results page lists exactly which core skills were not evident, and the roadmap turns them into tasks.

Once an analysis exists, ask me again and I will use your actual results. In general, software developer CVs from students are usually strengthened by: visible project work with source control, automated testing, working with an API, and clear evidence (numbers, outcomes) rather than skill lists alone.`;
      }
      const top = analysis.matches[0];
      return `Based on your latest CV analysis (${analysis.fileName}), your strongest recommended career is **${top.career.title}** at an estimated ${top.score}% match.

Skills identified in your CV: ${analysis.extracted.skills.length ? analysis.extracted.skills.join(', ') : 'none recognised'}.

For ${top.career.title}, the reference skills **not yet evident** in your CV are:
${top.missingCore.length ? list(top.missingCore) : '  • None — all core reference skills were matched.'}

Practical next steps:
${list(top.missingCore.slice(0, 3).map((skill) => `Build one small, demonstrable project that uses ${skill}, then re-analyse your CV so it appears as matched.`))}

This reflects what the analysis could see in the document — not a judgement of your actual ability.`;
    },
  },
  {
    id: 'learning-plan',
    topics: ['learning plan', 'roadmap', '12 weeks', 'android'],
    keywords: ['learning', 'plan', 'roadmap', 'weeks', 'android', 'stronger'],
    answer: (context) => {
      const tasks = context?.tasks ?? [];
      const personalNote = tasks.length
        ? `\n\nYour GradPath roadmap currently has ${tasks.length} tasks (${tasks.filter((task) => task.status === 'Completed').length} completed). Treat the weeks below as the frame and your roadmap tasks as the content that fills them.`
        : '';
      return `Here is a 12-week plan to become a stronger Android developer. Adjust the pace to roughly 6–8 focused hours a week.

**Weeks 1–2 · Kotlin fundamentals**
${list(['Kotlin syntax, null safety, collections, data classes', 'Convert a small Java snippet to Kotlin and compare'])}
**Weeks 3–4 · UI and lifecycle**
${list(['Build a two-screen app with ViewBinding or Jetpack Compose', 'Understand activity lifecycles and configuration changes'])}
**Weeks 5–6 · Architecture**
${list(['Introduce a ViewModel and LiveData or StateFlow', 'Separate UI, domain and data layers in the project'])}
**Weeks 7–8 · Networking and data**
${list(['Consume a public REST API with Retrofit (as discussed in my REST APIs answer)', 'Cache responses locally with Room'])}
**Weeks 9–10 · Quality**
${list(['Write unit tests for the ViewModel and repository', 'Learn to debug with breakpoints and Logcat effectively'])}
**Weeks 11–12 · Ship something**
${list(['Finish one complete portfolio app, publish the code on GitHub with a clear README', 'Prepare a short walkthrough of it for interviews'])}${personalNote}`;
    },
  },
  {
    id: 'interview-prep',
    topics: ['interview', 'technical interview', 'preparation'],
    keywords: ['interview', 'prepare', 'preparation'],
    answer: () => `Preparing for a technical interview, step by step:

**1. Foundations** — revise data structures (arrays, maps, stacks, trees) and big-O basics. Most student-level interviews test these, not exotic algorithms.
**2. Your own projects** — be ready to explain any line of your CV projects: why you chose the architecture, what you would improve.
**3. Live coding practice** — solve 2–3 small problems out loud per week (LeetCode easy/medium or similar). Narrate your thinking; interviewers grade the process.
**4. Behavioural questions** — prepare three short stories (a bug you fixed, a team conflict, something you learned fast) using the STAR structure.
**5. Questions to ask them** — about the team, the code review culture, and what a successful first six months looks like.

A useful habit: after each practice session, write down the one thing that cost you the most time, and drill exactly that next week.`,
  },
  {
    id: 'become-developer',
    topics: ['professional software developer', 'become'],
    keywords: ['become', 'professional', 'software developer'],
    answer: () => `The realistic path from student to professional software developer:

**1. Master one stack deeply** — depth beats breadth early on. One language, one framework, one database, used to build several real projects.
**2. Build a portfolio with evidence** — 2–3 finished projects on GitHub with clear READMEs, tests and a deployed demo where possible. Quality over quantity.
**3. Learn the professional workflow** — Git branching, pull requests, code review, issue trackers. These separate students from hires.
**4. Practise explaining your work** — a short write-up or demo video per project prepares you for interviews.
**5. Apply early and broadly** — internships, graduate programmes and junior roles. Treat every rejection as practice; the interview is a skill in itself.
**6. Keep a learning loop** — one new skill per month, tracked (your GradPath roadmap does this automatically from your CV analysis).`,
  },
  {
    id: 'data-science-vs-analytics',
    topics: ['data science', 'data analytics', 'difference'],
    keywords: ['data science', 'data analytics', 'difference'],
    answer: () => `**Data analytics vs data science**

**Data analytics** answers *what happened and why*, using existing data: SQL queries, dashboards (Power BI, Tableau), descriptive statistics. Output: reports and visualisations that inform business decisions. Entry barrier: lower — strong SQL and Excel can get you started.

**Data science** builds *predictive models*: machine learning, statistics, programming (Python/R). Output: models that forecast or classify (churn prediction, recommendation systems). Requires more mathematics and programming.

**Overlap:** both need SQL, statistics and communication. Analytics is frequently the first step into data science.

**For you:** check your CV analysis results — if your CV shows SQL/Excel/BI tools, analytics is the nearer target; if it shows Python/ML projects, science is in reach.`,
  },
  {
    id: 'skills-improve',
    topics: ['skills improve', 'technical skills'],
    keywords: ['skills', 'improve', 'technical', 'should'],
    answer: (context) => {
      const analysis = context?.latestAnalysis;
      if (analysis?.matches[0]) {
        const top = analysis.matches[0];
        return `From your latest analysis, your recommended career is ${top.career.title}. The highest-value improvements, in order:

${list(top.missingCore.length ? top.missingCore.slice(0, 5) : ['All core reference skills matched — deepen supporting skills or move to portfolio building'])}

Work on one at a time, with a small project to prove it. Your roadmap page already has these as trackable tasks.`;
      }
      return `Without a recent CV analysis I'll speak generally — for a computer science student targeting software careers, the highest-leverage skills are usually:

${list(['**Git and collaboration** — used in every professional team', '**Testing** — the most commonly missing graduate skill', '**One back-end framework** — Spring Boot, Node.js/Express or Django', '**SQL** — near-universal requirement', '**Communication** — explaining technical work clearly'])}

Run a CV analysis and ask me again for a list based on your actual document.`;
    },
  },
  {
    id: 'platform-how-it-works',
    topics: ['platform', 'how does gradpath work', 'match score', 'cv analysis works', 'recommendations generated', 'skills gap analysis works', 'learning roadmaps work'],
    keywords: ['how', 'gradpath', 'platform', 'score', 'calculated', 'works'],
    answer: () => `**How GradPath AI calculates your career match**

Your match score is a transparent, deterministic estimate — not a black box and not a live AI model:

1. **Extraction** — your CV text (uploaded PDF/DOCX or pasted) is scanned for known skills, qualification lines, experience and certifications, entirely on your device.
2. **Comparison** — your extracted skills are compared against curated skill sets for 11 career families (software, web, mobile, data, security, cloud, and more).
3. **Scoring** — each career scores: core skills matched ×4, supporting skills ×1.5, qualification keyword matches ×3 (capped at 2), plus a bonus for evidence of practical work. The total is normalised to a percentage (capped at 98%).
4. **Explanation** — every result shows which skills matched, which are missing, and the evidence lines that drove the score.

**Skills gap analysis** reuses the same comparison: your matched skills are the gap-free baseline; the missing core skills of your top career become your development priorities.

**Learning roadmap** converts those missing skills into prioritised, trackable tasks — high priority for the first three, medium for the next three, then consolidation tasks.

**Important caveat:** this is a planning guide based on what your CV says, not a scientifically validated prediction of employability.`,
  },
  {
    id: 'portfolio-projects',
    topics: ['projects', 'portfolio'],
    keywords: ['projects', 'portfolio', 'build'],
    answer: () => `Portfolio projects that impress employers (in rough order of impact):

${list(['**A full-stack app with auth and a database** — even simple, it proves end-to-end thinking', '**A well-tested API** — shows professional habits (validation, error handling)', '**A mobile app using a public API** — demonstrates async work and UI', '**A data project with a written conclusion** — shows you can communicate findings'])}

For each: a clear README (what, why, how to run), tests, and a live demo if possible. One finished, polished project beats five abandoned ones.`,
  },
];

function scoreEntry(entry: KnowledgeEntry, question: string): number {
  const lower = question.toLowerCase();
  let score = 0;
  for (const keyword of entry.keywords) if (lower.includes(keyword)) score += keyword.includes(' ') ? 3 : 2;
  for (const topic of entry.topics) if (topic.split(' ').every((word) => lower.includes(word))) score += 2;
  return score;
}

const NO_GROUNDED_ANSWER = `I don't have enough curated information on that topic to give you a reliable answer yet, and I won't guess.

What I can help with today:
  • Career paths for your qualification, and why a career was recommended to you
  • Technical explanations (REST APIs, Java vs Kotlin, databases, and more)
  • Your CV analysis results, missing skills and personalised learning plans
  • How the GradPath platform itself works

Try rephrasing your question around one of those areas.`;

export function generateFallbackAnswer(question: string, context: AssistantContext | null): string {
  const ranked = KNOWLEDGE_BASE
    .map((entry) => ({ entry, score: scoreEntry(entry, question) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
  if (!ranked.length) return NO_GROUNDED_ANSWER;
  return ranked[0].entry.answer(context);
}

export function assistantSystemPrompt(context: AssistantContext | null): string {
  const profiles = CAREER_PROFILES.map((profile) => profile.title).join(', ');
  return [
    'You are GradPath AI Career Assistant, an intelligent companion for career discovery, technical learning and professional development.',
    'You help university students and graduates with career direction, technical skills, CVs, interview preparation and professional development.',
    'Ground answers in the student context below when relevant. Never fabricate statistics, qualifications or employment figures.',
    'If uncertain, say so. Structure answers with headings and bullet points where helpful.',
    `Career families used by the platform: ${profiles}.`,
    context ? `Student context: ${JSON.stringify({ qualification: context.user.qualification, careerInterests: context.user.careerInterests, latestTopMatch: context.latestAnalysis?.matches[0]?.career.title ?? null })}` : 'No student context available.',
  ].join(' ');
}
