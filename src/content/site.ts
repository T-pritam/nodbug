/**
 * All site copy lives here so it can change without touching components.
 * Copy follows the brief's copy bank and claims table: British spelling,
 * no exclamation marks, no guarantee words.
 */

export const site = {
  /** Flip to true when the live preview API is ready. Until then the hero is a waitlist. */
  previewLive: false,
  name: "Nodbug",
  url: "https://nodbug.com",
  description:
    "Nodbug tests apps built with AI tools. A robot uses your app like a customer, every problem comes with a fix prompt, and a person signs off a sample.",
  builders: ["Lovable", "Replit", "Bolt", "Cursor", "Base44"],
  nav: [
    { label: "How it works", href: "#how" },
    { label: "Sample report", href: "#sample" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ],
};

export const hero = {
  headline: "Find what is broken before your users do.",
  line: "Tested by a robot. Signed by a person.",
  waitlistHelper: "The free preview opens soon. Join to go first.",
  linkHelper: "Free. No sign-up to start.",
};

export const problem = {
  headline: "AI builds fast. Nobody checks.",
  fragments: [
    { id: "button", caption: "The Sign up button does nothing." },
    { id: "link", caption: "This link leads to a page that does not exist." },
    { id: "phone", caption: "On a phone, the menu runs off the screen." },
    { id: "key", caption: "A secret key is sitting in your code." },
  ],
};

export const steps = [
  {
    title: "Paste a link",
    body: "Tell us where your app lives. We only look at what any visitor can see.",
  },
  {
    title: "The robot tests it",
    body: "It opens every page, presses safe buttons and fills in forms, the way a customer would.",
  },
  {
    title: "Read it in plain English",
    body: "Each problem is one sentence, with why it matters and a fix prompt for your builder.",
  },
  {
    title: "A person signs off",
    body: "A person checks a sample of the results. If they agree, your badge goes live.",
  },
];

export type Group = "Broken" | "Unsafe" | "Slow" | "Looks off";
export type Severity = "critical" | "high" | "medium" | "low";

export type Finding = {
  id: string;
  group: Group;
  severity: Severity;
  title: string;
  why: string;
  fix: string;
};

/**
 * DEMO CONTENT. Modelled on the 12 planted problems in our deliberately broken demo app.
 * Replace with the real sample report output before launch.
 */
export const demoReport: { app: string; pages: number; findings: Finding[]; tested: string[] } = {
  app: "demo.nodbug.com",
  pages: 9,
  tested: [
    "Every link opens",
    "Pages open without errors",
    "Data and code load",
    "Buttons do something",
    "Forms respond",
    "Pages load quickly",
    "Fits a phone",
    "Everyone can use it",
    "Basic protections",
    "No secret keys in the code",
    "Database is closed to strangers",
  ],
  findings: [
    {
      id: "NB-101",
      group: "Broken",
      severity: "high",
      title: "The Sign up button does nothing when pressed.",
      why: "Visitors who try to join will think your app is broken and leave.",
      fix: "The Sign up button on the home page does nothing when pressed. Make it submit the sign-up form and show the next screen. Do not change anything else.",
    },
    {
      id: "NB-102",
      group: "Broken",
      severity: "medium",
      title: "The Pricing link leads to a page that does not exist.",
      why: "People who want to pay hit a dead end.",
      fix: "The Pricing link in the header goes to /prices, which does not exist. Point it to /pricing. Do not change anything else.",
    },
    {
      id: "NB-103",
      group: "Broken",
      severity: "high",
      title: "The contact form says sent, but nothing arrives.",
      why: "Messages from customers are lost without anyone knowing.",
      fix: "The contact form shows a success message but never sends the request. Send the form data to the contact endpoint and only show success when it returns OK. Do not change anything else.",
    },
    {
      id: "NB-104",
      group: "Broken",
      severity: "medium",
      title: "The product list stays empty because its data never loads.",
      why: "Visitors see a blank page where your products should be.",
      fix: "The product list request to /api/products returns an error. Fix the request so the list loads, and show a short message if it fails. Do not change anything else.",
    },
    {
      id: "NB-201",
      group: "Unsafe",
      severity: "critical",
      title: "A Stripe secret key is sitting in your code.",
      why: "Anyone who opens your site can download it and use your account.",
      fix: "A Stripe secret key is included in the browser code. Move it to a server-side environment variable, call Stripe only from the server, and rotate the key. Do not change anything else.",
    },
    {
      id: "NB-202",
      group: "Unsafe",
      severity: "critical",
      title: "Anyone can read your users table without logging in.",
      why: "Strangers can see your customers' details.",
      fix: "The users table in Supabase has row level security turned off. Turn it on and allow each user to read only their own row. Do not change anything else.",
    },
    {
      id: "NB-203",
      group: "Unsafe",
      severity: "medium",
      title: "Login cookies can be read by scripts on the page.",
      why: "A single bad script could take over a signed-in account.",
      fix: "Set the session cookie with HttpOnly, Secure and SameSite=Lax. Do not change anything else.",
    },
    {
      id: "NB-301",
      group: "Slow",
      severity: "medium",
      title: "The home page takes more than 3 seconds to open.",
      why: "Many visitors leave before they see anything.",
      fix: "The home page loads all product images at full size on first paint. Lazy-load images below the fold and serve them resized. Do not change anything else.",
    },
    {
      id: "NB-302",
      group: "Slow",
      severity: "low",
      title: "One image on the home page is over 3 MB.",
      why: "It eats mobile data and slows the first screen.",
      fix: "Compress the hero image to WebP under 300 KB at the size it is shown. Do not change anything else.",
    },
    {
      id: "NB-401",
      group: "Looks off",
      severity: "medium",
      title: "On a phone, the menu runs off the screen.",
      why: "Half your links cannot be reached on a phone.",
      fix: "Below 768px wide, collapse the header links into a menu button that opens a full-width panel. Do not change anything else.",
    },
    {
      id: "NB-402",
      group: "Looks off",
      severity: "low",
      title: "Buttons on the checkout page are too small to tap.",
      why: "People miss the button and tap the wrong thing.",
      fix: "Make every button on the checkout page at least 44 by 44 pixels. Do not change anything else.",
    },
    {
      id: "NB-403",
      group: "Looks off",
      severity: "low",
      title: "Some images have no description for screen readers.",
      why: "People who use a screen reader cannot tell what they show.",
      fix: "Add a short alt text to every product image describing the product. Do not change anything else.",
    },
  ],
};

export const sampling = {
  headline: "A robot finds. A person signs.",
  body: "A person checks a sample of problems and passes, starting with the ones the robot is least sure of. Every critical problem goes to a person.",
  total: 600,
  flagged: 50,
  checkedFlagged: 8,
  checkedPasses: 14,
};

export const badge = {
  headline: "A badge that says what it means.",
  lines: ["Tested and verified on a date. Nothing stronger.", "It links to a page anyone can open."],
  states: [
    { key: "verified", label: "Verified 14 Dec 2026", word: "Verified", color: "#0F766E" },
    { key: "pending", label: "Pending review", word: "Pending", color: "#B45309" },
    { key: "expired", label: "Expired", word: "Expired", color: "#6B7280" },
  ] as const,
  proof: {
    state: "Verified on 14 Dec 2026, valid until 13 Jan 2027",
    signed: "A person checked a sample of the results on 14 Dec 2026.",
  },
};

export const audiences = [
  {
    who: "Solo builder",
    title: "You built it yourself.",
    body: "Know it works before your first users find out.",
    gets: "Free preview, then Solo",
  },
  {
    who: "Agency",
    title: "You build for clients.",
    body: "Show them a person checked the work.",
    gets: "Agency plan and the badge",
  },
  {
    who: "Startup",
    title: "You are launching or raising.",
    body: "Get a deeper review before someone else does.",
    gets: "Deep review",
  },
];

/** Working prices from the planning calls. Edit here. */
export const pricing = {
  headline: "Start free. Pay when you want the badge.",
  plans: [
    {
      name: "Free preview",
      price: "$0",
      per: "",
      line: "A robot looks at every page and writes you a plain-English report.",
      cta: "Join the waitlist",
    },
    {
      name: "Solo",
      price: "$29",
      per: "a month",
      line: "A person checks a sample of your results, and your app is rechecked every month.",
      cta: "Join the waitlist",
      featured: true,
    },
    {
      name: "Agency",
      price: "$99",
      per: "a month",
      line: "Monthly rechecks for the apps you build for clients, each with its own badge.",
      cta: "Join the waitlist",
    },
  ],
  audit: {
    name: "Verified audit",
    price: "$199",
    per: "one time",
    line: "A full scan after you prove the app is yours. A person signs off. Your badge goes live.",
  },
  deep: "Launching or raising? A deeper review, by conversation.",
};

export const faq = [
  {
    q: "What does Nodbug do?",
    a: "A robot opens your app like a customer and tests pages, links, buttons and forms. It tells you what is broken in plain English, with a fix prompt for your AI builder.",
  },
  {
    q: "Is the preview really free?",
    a: "Yes. It only looks at what any visitor can see. It does not press buttons or send forms.",
  },
  {
    q: "Will it change or break my app?",
    a: "No. The robot never presses buttons that pay, delete, cancel or log out. It never changes your data and never stores what it reads from your database.",
  },
  {
    q: "What does verified mean?",
    a: "A person checked a sample of the results and agreed with the robot, on the date shown. It means tested and verified, and nothing more.",
  },
  {
    q: "Does it work with my builder?",
    a: "It tests any web app at a public link, including apps from Lovable, Replit, Bolt, Cursor and Base44. Android is next and iOS follows.",
  },
  {
    q: "Can you fix the problems for me?",
    a: "Not as part of the test. Each problem comes with a fix prompt you can paste into your builder.",
  },
];

export const finalCall = {
  headline: "Paste a link. See what is broken.",
};
