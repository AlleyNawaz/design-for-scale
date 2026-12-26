import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const WEB_BROWSER_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-076',
    domainId: 'DOM-11',
    courseId: 'CRS-18',
    moduleId: 'MOD-18-01',
    lessonType: 'networking',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-069', 'LES-072', 'LES-075'],
    relatedLessonIds: ['LES-077', 'LES-078', 'LES-079'],
    prevLessonId: 'LES-075',
    nextLessonId: 'LES-077',
    tags: ['browser-rendering', 'dom', 'cssom', 'layout', 'paint', 'compositing', 'end-to-end-url'],
    title: 'Browser Rendering Pipeline: DOM, CSSOM, Layout, Paint and Compositing',
    summary: 'Follow the flagship end-to-end journey of what really happens when you open a website, from URL parsing, DNS, TCP/QUIC, TLS 1.3, CDN, and backend queries to DOM, CSSOM, Layout, Paint, and GPU compositing.',
    outcomePreview: 'You will trace which browser steps run in parallel vs block rendering and avoid costly layout thrashing in UI code.',
    whyItMatters: 'Slow page loads rarely come from one single bug. Knowing the exact handoff from DNS/TLS bytes through the critical rendering path lets you fix both server TTFB and janky 60fps browser frames.',
    learningObjectives: [
      'Trace the end-to-end journey from typing a URL to painted pixels (including steps skipped by cache, keep-alive, or HTTP/3 0-RTT).',
      'Separate DOM, CSSOM, Render Tree, Layout (reflow), Paint, and Compositing layers inside a multi-process browser.',
      'Explain why CSS blocks rendering, how defer/async scripts differ, and why animating transform/opacity stays GPU-composited.',
    ],
    prerequisiteReview: [
      { concept: 'DNS, TLS 1.3 & HTTP/1-3', recap: 'Cached DNS and reused TLS keep-alive sockets skip multiple RTTs on repeat visits.', lessonId: 'LES-072' },
    ],
    coreExplanation: {
      intuition: 'Opening a website is a relay race between network delivery and a print shop. While the network fetches HTML, CSS, and scripts, the browser builds a content blueprint (DOM), a style rulebook (CSSOM), lays out box coordinates (Layout), paints pixels (Paint), and stacks transparent glass sheets on the GPU (Compositing).',
      definition: 'Modern browsers isolate tabs inside sandboxed Renderer processes coordinated by Browser, Network, and GPU processes. After URL parsing, cache checks, DNS lookup, TCP/QUIC handshake, TLS 1.3 negotiation, HTTP request/response, and backend DB handling, the renderer streams HTML into the DOM, parses CSS into the CSSOM, joins visible nodes into the Render Tree, computes geometry (Layout), rasterizes bitmaps (Paint), and composites layers onto screen.',
      keyTerms: [
        { term: 'Critical Rendering Path', meaning: 'The minimum chain of HTML, render-blocking CSS, and parser-blocking JS needed before first pixels appear.' },
        { term: 'Reflow (Layout) vs Repaint vs Composite', meaning: 'Changing width/top forces Layout + Paint + Composite; changing color skips Layout; changing transform/opacity runs strictly on the GPU compositor.' },
        { term: 'Multi-Process Sandbox', meaning: 'Renderer processes run untrusted web JS with stripped OS privileges so one tab crash or exploit stays contained.' },
      ],
      mechanics: [
        'This journey is NOT a rigid fixed list for every visit: HTTP cache hits skip the network completely; warm H2/H3 sockets skip DNS + TCP + TLS; preload scanners fetch images and CSS in parallel while HTML parses.',
        'Layout thrashing happens when JS writes a style (el.style.width = "200px") and immediately reads el.offsetHeight inside a loop, forcing synchronous browser layout recalculations on every iteration.',
      ],
      internalSteps: [
        'Parse URL, check HSTS/service worker/HTTP cache, resolve DNS if stale.',
        'Connect via TCP + TLS 1.3 (or QUIC + TLS 1.3), send HTTP request, traverse CDN/proxy/backend/DB.',
        'Stream HTML -> DOM tokens; preload CSS/JS; build CSSOM -> Render Tree.',
        'Execute Layout -> Paint -> Composite GPU layers; fire interactive events.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les076-e2e',
        kind: 'flowchart',
        title: 'End-to-End Request Journey (URL to Pixels)',
        caption: 'Cached assets and reused connections skip early hops on repeat visits.',
        explanation: 'Preload scanners fetch subresources in parallel while backend responses stream.',
        items: [
          { label: 'URL & Cache', detail: 'Parse + HSTS + HTTP cache', tone: 'default' },
          { label: 'DNS + TCP/QUIC', detail: 'IP lookup + TLS 1.3', tone: 'accent' },
          { label: 'CDN / LB / API', detail: 'Middleware + Auth + DB', tone: 'warn' },
          { label: 'DOM + CSSOM', detail: 'Render Tree', tone: 'accent' },
          { label: 'Layout / Paint / GPU', detail: 'Pixels on screen', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Why putting a plain <script> in <head> delays First Paint',
        scenario: 'HTML contains <link rel="stylesheet" href="app.css"> followed by <script src="bundle.js"></script>.',
        steps: [
          'Parser halts DOM construction until app.css downloads/parses (because JS might query computed styles).',
          'Parser then downloads and executes bundle.js synchronously before reading <body>.',
          'Adding defer downloads bundle.js in parallel and runs it cleanly right after HTML finishes parsing.',
        ],
        conclusion: 'Using defer/async and inlining tiny critical styles removes needless blank white screens.',
      },
    ],
    codeExamples: [
      {
        title: 'Classifying CSS property animation cost in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const RENDER_COST = {
  transform: ['Composite'],
  opacity: ['Composite'],
  color: ['Paint', 'Composite'],
  width: ['Layout', 'Paint', 'Composite'],
  top: ['Layout', 'Paint', 'Composite'],
};
for (const prop of ['width', 'color', 'transform']) {
  console.log(prop, '->', RENDER_COST[prop].join(' -> '));
}`,
        explanation: [
          'Properties affecting geometry (width, top, margin) trigger the full expensive pipeline; transform and opacity skip Layout and Paint completely.',
        ],
        expectedOutput: `width -> Layout -> Paint -> Composite
color -> Paint -> Composite
transform -> Composite`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Directly explains Core Web Vitals bottlenecks across real production sites.',
      realSystems: [
        { system: 'Chrome DevTools Performance Panel', howUsed: 'Shows exact Layout/Paint/Composite spans and render-blocking network waterfalls.' },
        { system: 'CSS Container Queries & Grid', howUsed: 'Builds responsive layouts cleanly with predictable reflow containment.' },
      ],
    },
    tradeoffs: {
      benefits: ['Smooth 60fps UI motion and faster First Contentful Paint (FCP).'],
      costsAndLimits: ['Promoting hundreds of elements to GPU layers via excessive will-change bloats GPU VRAM.'],
      whenToUse: ['Animate transform/opacity; apply defer on non-critical scripts; lazy-load below-the-fold images.'],
      whenNotToUse: ['Never slap will-change: transform onto every DOM node on a page.'],
      alternatives: [
        { option: 'CSS contain: layout paint', strengths: 'Scopes invalidation locally', weaknesses: 'Clips overflowing popovers if careless', bestFor: 'Complex virtualized dashboards' },
      ],
    },
    commonMistakes: [
      { mistake: 'Presenting the URL-to-pixels journey as strictly sequential with zero caching or parallelism.', whyItHappens: 'Memorizing an oversimplified checklist.', howToAvoid: 'Call out HTTP caches, warm H2/H3 pools, DNS TTLs, and preload scanning.' },
      { mistake: 'Animating height or top/left instead of transform.', whyItHappens: 'Quick prototype habit.', howToAvoid: 'Use translate()/scale()/opacity for smooth composite-only animations.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which CSS property change skips BOTH Layout and Paint steps on modern browsers?',
        options: ['width', 'margin-top', 'transform', 'border-width'],
        correctIndex: 2,
        explanation: 'transform and opacity execute directly on the GPU compositor layer.',
      },
      {
        id: 'q2',
        question: 'How does <script defer> behave compared to a plain <script> tag in <head>?',
        options: ['Blocks HTML parsing immediately', 'Downloads in parallel and executes in order after HTML parsing finishes', 'Disables JavaScript', 'Skips TLS'],
        correctIndex: 1,
        explanation: 'defer avoids blocking DOM construction while preserving script execution order.',
      },
    ],
    exercises: [
      {
        id: 'ex-les076-1',
        title: 'Eliminate layout thrashing in a DOM loop',
        prompt: 'A loop updates el.style.height and reads el.offsetHeight for 100 cards alternatingly. Explain why it stutters and write the batched read-then-write pattern.',
        requirements: ['Separate reads and writes cleanly.'],
        hints: ['Read all measurements into an array first, then apply all style writes.'],
        evaluationCriteria: ['Eliminates interleaved forced synchronous layouts.'],
        solution: 'Pass 1 (reads only): const heights = cards.map((c) => c.offsetHeight). Pass 2 (writes only): cards.forEach((c, i) => { c.style.transform = `scaleY(${...})`; }); batching drops 100 forced reflows to at most 1.',
      },
    ],
    interviewConnection: {
      summary: 'One of the single most iconic engineering interview questions ("What happens when you type a URL?").',
      qbankSubjects: ['computer-networking', 'web-backend'],
      commonPrompts: [
        'Walk through everything that happens from entering https://example.com to pixels rendered.',
        'Why do CSS animations on transform feel smoother than animating top/left?',
      ],
      followUps: ['How does the preload scanner accelerate parsing?', 'What steps disappear on a warm HTTP/3 connection?'],
    },
    furtherLearning: [
      { title: 'JavaScript Event Loop, Microtasks, Cookies, Storage and CORS', reason: 'Learn how browser JS scheduling and origin security work.', lessonId: 'LES-077' },
    ],
    references: [
      { title: 'MDN: How browsers work (Rendering Pipeline)', url: 'https://developer.mozilla.org/en-US/docs/Web/Performance/How_browsers_work', kind: 'doc', note: 'Clear step-by-step walkthrough from DNS to composite pixels.' },
      { title: 'web.dev: Critical Rendering Path', url: 'https://web.dev/articles/critical-rendering-path-constructing-the-object-model', kind: 'guide', note: 'DOM, CSSOM, Render Tree, and render-blocking rules.' },
    ],
  },
  {
    id: 'LES-077',
    domainId: 'DOM-11',
    courseId: 'CRS-18',
    moduleId: 'MOD-18-01',
    lessonType: 'networking',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-076'],
    relatedLessonIds: ['LES-078', 'LES-082', 'LES-116'],
    prevLessonId: 'LES-076',
    nextLessonId: 'LES-078',
    tags: ['event-loop', 'microtasks', 'cookies', 'localstorage', 'indexeddb', 'cors', 'sop', 'web-workers'],
    title: 'JavaScript Event Loop, Microtasks, Cookies, Storage and CORS',
    summary: 'Master call stack vs microtask vs macrotask queues, compare Cookie/localStorage/sessionStorage/IndexedDB security trade-offs, and understand Same-Origin Policy and CORS accurately.',
    outcomePreview: 'You will predict async execution order cleanly, pick safe session storage, and debug CORS preflight errors without misusing wildcards.',
    whyItMatters: 'Two huge misconceptions cause real breaches: storing sensitive auth tokens in localStorage (readable by XSS) and thinking CORS protects backend APIs from curl or malicious scripts.',
    learningObjectives: [
      'Predict exact output ordering across synchronous code, Promise microtasks, and setTimeout macrotasks.',
      'Compare Cookies (HttpOnly/Secure/SameSite), localStorage, sessionStorage, IndexedDB, Service Workers, and Web Workers.',
      'Explain Same-Origin Policy (scheme + host + port) and CORS preflight accurately: and why CORS is NOT authentication or authorization.',
    ],
    prerequisiteReview: [
      { concept: 'Multi-Process Browser', recap: 'Main thread runs both JS execution and UI rendering; long synchronous loops freeze clicks.', lessonId: 'LES-076' },
    ],
    coreExplanation: {
      intuition: 'The event loop is a single cashier handling quick promises right at the counter (microtasks) before calling the next ticket waiting in the lobby (macrotask / timer). Meanwhile, Same-Origin Policy prevents strangers from opening your mail inside another tab.',
      definition: 'An origin is the exact triple (scheme, host, port). Same-Origin Policy (SOP) prevents JS on origin A from reading responses from origin B. CORS is a browser-enforced HTTP response-header opt-in (Access-Control-Allow-Origin) relaxing SOP safely. It is NOT a server security wall against curl, scripts, or attackers.',
      keyTerms: [
        { term: 'Microtask Starvation', meaning: 'Draining Promise.then() microtasks completely before rendering or timers means an infinite microtask loop freezes the entire tab.' },
        { term: 'HttpOnly / Secure / SameSite Cookies', meaning: 'HttpOnly blocks document.cookie JS access (XSS defense); Secure requires HTTPS; SameSite=Lax/Strict mitigates CSRF.' },
        { term: 'CORS Preflight (OPTIONS)', meaning: 'Non-simple cross-origin requests (JSON Content-Type, Authorization header, PUT/DELETE) trigger an OPTIONS probe before sending the real call.' },
      ],
      mechanics: [
        'Storage comparison: Cookies (~4 KB, sent automatically on matching requests, supports HttpOnly). localStorage (~5 MB, sync string KV, readable by ANY JS/XSS). sessionStorage (tab-scoped). IndexedDB (async large structured DB for offline PWAs).',
        'Never combine Access-Control-Allow-Origin: * with Access-Control-Allow-Credentials: true: browsers reject it outright. Echo the exact allowlisted Origin header instead.',
      ],
      internalSteps: [
        'Run current synchronous call stack frame to completion.',
        'Drain ALL queued microtasks (Promise.then / queueMicrotask).',
        'Render frame if due, then pop ONE macrotask (setTimeout / I/O event) and repeat.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les077-store',
        kind: 'comparison',
        title: 'Browser storage security & capacity comparison',
        caption: 'JavaScript-readable storage is exposed to any XSS flaw on the origin.',
        explanation: 'Prefer HttpOnly Secure SameSite cookies for web session authentication.',
        table: {
          headers: ['Mechanism', 'Typical Limit', 'JS Accessible?', 'Sent with HTTP?'],
          rows: [
            ['Cookie (HttpOnly)', '~4 KB', 'No (blocks XSS theft)', 'Yes (auto)'],
            ['localStorage', '~5 MB', 'Yes (sync, XSS risk)', 'No'],
            ['sessionStorage', '~5 MB (tab)', 'Yes (tab-scoped)', 'No'],
            ['IndexedDB', 'Hundreds of MB+', 'Yes (async)', 'No'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why curl succeeds when a browser throws a CORS error',
        scenario: 'Developer sets Access-Control-Allow-Origin: https://app.example.com and thinks /api/admin is now locked to the web app.',
        steps: [
          'CORS headers are read ONLY by browsers enforcing Same-Origin Policy.',
          'Any script using curl or Python ignores CORS completely and hits /api/admin directly.',
          'Fix: enforce real server-side authentication + authorization on every endpoint; use CORS strictly to control browser cross-origin reads.',
        ],
        conclusion: 'CORS is a browser sharing permission, never a server authentication boundary.',
      },
    ],
    codeExamples: [
      {
        title: 'Event loop ordering: sync -> Promise microtask -> setTimeout macrotask',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const order = [];
order.push('sync-1');
setTimeout(() => {
  order.push('macrotask');
  console.log(order.join(' -> '));
}, 0);
Promise.resolve().then(() => order.push('microtask'));
order.push('sync-2');`,
        explanation: [
          'Synchronous calls execute first (sync-1, sync-2).',
          'Promise.then drains the microtask queue BEFORE the 0ms timer macrotask runs.',
        ],
        expectedOutput: `sync-1 -> sync-2 -> microtask -> macrotask`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Prevents async race glitches, UI freezes, and auth token theft.',
      realSystems: [
        { system: 'Web Workers & Service Workers', howUsed: 'Move heavy CPU parsing off the main thread (Web Worker) or intercept network calls for offline caching (Service Worker).' },
        { system: 'Browser Session Cookies + SameSite', howUsed: 'Store opaque session identifiers safely in HttpOnly cookies isolated from JavaScript XSS reads.' },
      ],
    },
    tradeoffs: {
      benefits: ['HttpOnly cookies hide session tokens from XSS reads; microtasks deliver fast Promise resolution.'],
      costsAndLimits: ['Cookies require CSRF defense (SameSite + CSRF token on unsafe cross-site forms).'],
      whenToUse: ['Use HttpOnly Secure SameSite cookies for web login sessions; Web Workers for heavy client compute.'],
      whenNotToUse: ['Never rely on CORS to hide private endpoints or store long-lived JWT refresh tokens inside localStorage.'],
      alternatives: [
        { option: 'Same-origin BFF Proxy', strengths: 'Eliminates cross-origin CORS preflight overhead', weaknesses: 'Adds thin edge hop', bestFor: 'Production SPA + API apps' },
      ],
    },
    commonMistakes: [
      { mistake: 'Treating CORS as API security/auth.', whyItHappens: 'Seeing red "Blocked by CORS" messages in Chrome DevTools.', howToAvoid: 'Always require server-side authn/authz independently of CORS.' },
      { mistake: 'Storing secret bearer/refresh tokens in localStorage.', whyItHappens: 'Easier than cookie setup.', howToAvoid: 'Use HttpOnly Secure SameSite cookies.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which runs immediately after synchronous code finishes and before setTimeout(fn, 0)?',
        options: ['Another setTimeout', 'Queued Promise microtasks', 'GPU paint only', 'DNS lookup'],
        correctIndex: 1,
        explanation: 'The JS runtime always drains the microtask queue completely before invoking the next macrotask.',
      },
      {
        id: 'q2',
        question: 'Which statement about CORS is strictly TRUE?',
        options: ['CORS stops curl scripts from calling your API', 'CORS relaxes browser Same-Origin Policy via HTTP headers and is NOT an auth mechanism', 'CORS encrypts JSON', 'CORS replaces HTTPS'],
        correctIndex: 1,
        explanation: 'Non-browser HTTP clients ignore CORS completely; real auth must run server-side.',
      },
    ],
    exercises: [
      {
        id: 'ex-les077-1',
        title: 'Define exact Same-Origin matches',
        prompt: 'Relative to https://app.example.com:443, say whether each URL is Same-Origin: (a) https://app.example.com/api, (b) http://app.example.com/api, (c) https://api.example.com, (d) https://app.example.com:8443.',
        requirements: ['Check scheme, host, AND port.'],
        hints: ['Only (a) matches all three components.'],
        evaluationCriteria: ['Accurate boolean + mismatched component for all 4.'],
        solution: '(a) YES (same scheme/host/port 443). (b) NO (scheme http != https). (c) NO (host api != app). (d) NO (port 8443 != 443).',
      },
    ],
    interviewConnection: {
      summary: 'Staple frontend and full-stack interview topic.',
      qbankSubjects: ['web-backend', 'security', 'programming-languages'],
      commonPrompts: [
        'Explain the JS event loop with microtasks vs macrotasks.',
        'Compare HttpOnly cookies vs localStorage for auth tokens, and explain CORS preflight.',
      ],
      followUps: ['Why do browsers reject ACAO:* with credentials=true?', 'How does SameSite=Lax handle normal link clicks vs POST forms?'],
    },
    furtherLearning: [
      { title: 'CSR, SSR, SSG, Web Performance and Frontend Security Basics', reason: 'Choose rendering architectures and measure Core Web Vitals.', lessonId: 'LES-078' },
    ],
    references: [
      { title: 'MDN: Cross-Origin Resource Sharing (CORS)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS', kind: 'doc', note: 'Official guide to simple requests, preflight OPTIONS, and credentials.' },
      { title: 'MDN: Using HTTP cookies', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies', kind: 'doc', note: 'HttpOnly, Secure, SameSite, and CSRF protections.' },
    ],
  },
  {
    id: 'LES-078',
    domainId: 'DOM-11',
    courseId: 'CRS-18',
    moduleId: 'MOD-18-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-076', 'LES-077'],
    relatedLessonIds: ['LES-079', 'LES-116'],
    prevLessonId: 'LES-077',
    nextLessonId: 'LES-079',
    tags: ['csr', 'ssr', 'ssg', 'isr', 'hydration', 'core-web-vitals', 'csp', 'web-architecture'],
    title: 'CSR, SSR, SSG, Web Performance and Frontend Security Basics',
    summary: 'Choose honestly among MPA, SPA/CSR, SSR, SSG, ISR, Streaming SSR, and BFF, measure Core Web Vitals (LCP, INP, CLS), and enforce Content Security Policy (CSP) defenses.',
    outcomePreview: 'You will match rendering strategies to real SEO, freshness, and interactivity needs instead of defaulting blindly to heavy SPAs or complex SSR.',
    whyItMatters: 'Rendering strategy affects TTFB, CDN cacheability, SEO indexing, JS bundle weight, and server bills simultaneously.',
    learningObjectives: [
      'Separate rendering strategy (CSR/SSR/SSG/ISR/Streaming) from overall application architecture (MPA/SPA/BFF).',
      'Explain hydration cost and Core Web Vitals (LCP <= 2.5s, INP <= 200ms, CLS <= 0.1).',
      'Explain Content Security Policy (CSP) defense-in-depth against XSS.',
    ],
    prerequisiteReview: [
      { concept: 'Browser Rendering Pipeline', recap: 'Server-rendered HTML lets the browser paint before waiting on giant JS bundles.', lessonId: 'LES-076' },
    ],
    coreExplanation: {
      intuition: 'SSG prints brochures ahead of time for instant pickup. SSR prints fresh personalized pages per visitor on demand. CSR hands visitors a blank binder plus an instruction kit they assemble inside their browser.',
      definition: 'CSR renders HTML via client JS after download. SSR generates HTML per request on the server, then hydrates interactivity in the browser. SSG pre-builds static HTML at deploy time. ISR regenerates cached static pages periodically in the background. Streaming SSR flushes page shells early while slower data fragments stream in.',
      keyTerms: [
        { term: 'Hydration', meaning: 'Attaching JS event listeners and client state onto already-rendered SSR/SSG HTML.' },
        { term: 'Core Web Vitals', meaning: 'LCP (loading: largest element visible), INP (responsiveness: input delay), CLS (visual stability: unexpected layout shift).' },
        { term: 'CSP (Content Security Policy)', meaning: 'HTTP header restricting allowed script/img/connect origins so injected inline XSS scripts refuse to run.' },
      ],
      mechanics: [
        'Always reserve width/height or aspect-ratio on images and skeletons to keep CLS near zero.',
        'Backend-for-Frontend (BFF): a dedicated lightweight layer tailoring responses and holding HttpOnly session cookies for a specific web/mobile client.',
      ],
      internalSteps: [
        'Check content freshness + SEO + personalization needs.',
        'Serve public stable pages via SSG/CDN; authenticated dashboards via CSR/hybrid.',
        'Split route JS lazily and ship strict CSP headers.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les078-modes',
        kind: 'comparison',
        title: 'Comparing web rendering strategies',
        caption: 'Mix strategies per route instead of forcing one mode across the entire product.',
        explanation: 'Public marketing/docs thrive on SSG; logged-in workspaces shine on CSR or hybrid.',
        table: {
          headers: ['Strategy', 'TTFB / CDN', 'SEO', 'Best Fit'],
          rows: [
            ['SSG', 'Fastest (static edge)', 'Excellent', 'Docs, blogs, marketing pages'],
            ['SSR / Streaming', 'Slower (per-req compute)', 'Excellent', 'Dynamic personalized public pages'],
            ['ISR', 'Fast (cached + stale refresh)', 'Excellent', 'Large e-commerce catalogs'],
            ['CSR (SPA)', 'Fast shell, slower data FCP', 'Weaker unless prerender', 'Logged-in SaaS tools & workbenches'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Hybrid route selection for a SaaS learning platform',
        scenario: 'Platform has public lesson pages (SEO-critical) and a private interactive topology workbench (auth-only).',
        steps: [
          'Public lessons -> SSG/ISR served globally from CDN with minimal JS.',
          'Private interactive canvas -> lazy-loaded CSR chunk inside authenticated shell.',
        ],
        conclusion: 'Matches speed, SEO, and ops simplicity per route.',
      },
    ],
    codeExamples: [
      {
        title: 'Evaluating Core Web Vitals thresholds against field metrics',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function rateVitals({ lcpMs, inpMs, cls }) {
  return {
    lcp: lcpMs <= 2500 ? 'good' : lcpMs <= 4000 ? 'needs-improvement' : 'poor',
    inp: inpMs <= 200 ? 'good' : inpMs <= 500 ? 'needs-improvement' : 'poor',
    cls: cls <= 0.1 ? 'good' : cls <= 0.25 ? 'needs-improvement' : 'poor',
  };
}
console.log(JSON.stringify(rateVitals({ lcpMs: 1800, inpMs: 140, cls: 0.04 })));
console.log(JSON.stringify(rateVitals({ lcpMs: 3200, inpMs: 600, cls: 0.15 })));`,
        explanation: [
          'Thresholds reflect published Google Web Vitals "good / needs improvement / poor" buckets.',
        ],
        expectedOutput: `{"lcp":"good","inp":"good","cls":"good"}
{"lcp":"needs-improvement","inp":"poor","cls":"needs-improvement"}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Keeps both page speed and frontend security grounded in measurable signals.',
      realSystems: [
        { system: 'Vite Lazy Route Splitting', howUsed: 'Emits heavy canvas/chart views as separate async chunks keeping initial shell small.' },
        { system: 'Next.js / Astro Hybrid Rendering', howUsed: 'Serves static documentation from edge CDNs while dynamically rendering authenticated personalized routes.' },
      ],
    },
    tradeoffs: {
      benefits: ['SSG slashes origin load; lazy CSR keeps complex web tools crisp after load.'],
      costsAndLimits: ['SSR adds per-request compute cost and hydration mismatch bugs if server/client clocks differ.'],
      whenToUse: ['Pick SSG for static content, SSR/ISR for SEO dynamic content, CSR for interactive authenticated apps.'],
      whenNotToUse: ['Do not spin up complex Node SSR clusters just to render static documentation pages.'],
      alternatives: [
        { option: 'Multi-Page App (MPA) + small JS islands', strengths: 'Zero heavy hydration tax', weaknesses: 'Full page nav transitions', bestFor: 'Content-heavy sites' },
      ],
    },
    commonMistakes: [
      { mistake: 'Omitting image width/height causing jumping CLS shifts.', whyItHappens: 'Waiting for image download before reserving box space.', howToAvoid: 'Always declare intrinsic width/height or CSS aspect-ratio.' },
      { mistake: 'Shipping unsafe-inline + unsafe-eval inside CSP headers.', whyItHappens: 'Working around inline script errors.', howToAvoid: 'Use nonce-based or hashed CSP directives.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which Core Web Vital measures unexpected page jumping while content loads?',
        options: ['LCP', 'INP', 'CLS', 'TTFB'],
        correctIndex: 2,
        explanation: 'Cumulative Layout Shift (CLS) quantifies visual stability during load and interaction.',
      },
      {
        id: 'q2',
        question: 'What is the main security benefit of a strict Content Security Policy (CSP)?',
        options: ['Compresses PNGs', 'Blocks unauthorized injected script origins as defense-in-depth against XSS', 'Encrypts cookies', 'Speeds up DNS'],
        correctIndex: 1,
        explanation: 'CSP restricts where scripts and assets may execute even if untrusted markup sneaks into the DOM.',
      },
    ],
    exercises: [
      {
        id: 'ex-les078-1',
        title: 'Choose rendering mode for 3 pages',
        prompt: 'Pick SSG, SSR/ISR, or CSR for: (a) API documentation portal, (b) live stock trading terminal behind login, (c) 200,000-SKU public e-commerce store.',
        requirements: ['Justify CDN cacheability + SEO + freshness.'],
        hints: ['Static docs, auth tool, periodic catalog.'],
        evaluationCriteria: ['Accurate pairing with honest trade-offs.'],
        solution: '(a) SSG served from CDN. (b) CSR SPA (zero SEO need, rich stateful updates). (c) ISR / SSR with edge caching (SEO + fresh price/stock).',
      },
    ],
    interviewConnection: {
      summary: 'Common in frontend architecture and full-stack performance interviews.',
      qbankSubjects: ['web-backend', 'security'],
      commonPrompts: [
        'Compare CSR, SSR, SSG, and ISR: when does each hurt performance?',
        'How do you diagnose and fix poor LCP, INP, and CLS?',
      ],
      followUps: ['What causes React hydration mismatch warnings?', 'Why is CSP paired with proper output escaping rather than replacing it?'],
    },
    furtherLearning: [
      { title: 'Application Server Request Lifecycle, Routing, Middleware and Errors', reason: 'Step across the network into backend server architecture.', lessonId: 'LES-079' },
    ],
    references: [
      { title: 'web.dev: Web Vitals', url: 'https://web.dev/articles/vitals', kind: 'doc', note: 'Canonical definitions and thresholds for LCP, INP, and CLS.' },
      { title: 'MDN: Content Security Policy (CSP)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP', kind: 'doc', note: 'Official directives and nonce/hash patterns.' },
    ],
  },
];
