export type CatalogGroup = {
  slug: string;
  title: string;
  lede: string;
  items: CatalogItem[];
};

export type CatalogItem = {
  name: string;
  what: string;
  href: string;
  scored: boolean;
  note: string;
};

export const CATALOG: CatalogGroup[] = [
  {
    slug: "seats",
    title: "AI seats",
    lede: "Plans a person applies for. The check scores these from the public GitHub profile and does not invent a cutoff.",
    items: [
      {
        name: "Claude for Open Source",
        what: "Six months of Ultra, if a published maintainer route is visible.",
        href: "https://claude.ai",
        scored: true,
        note: "Scored on the check.",
      },
      {
        name: "Codex for Open Source",
        what: "Six months of ChatGPT Pro for a widely used project.",
        href: "https://openai.com",
        scored: true,
        note: "Scored on the check.",
      },
      {
        name: "Codex Open Source Fund",
        what: "API credits for the project, not a personal seat.",
        href: "https://openai.com",
        scored: true,
        note: "Scored on the check.",
      },
      {
        name: "GitHub Copilot Pro",
        what: "Ongoing, if GitHub already treats the repository as popular. The cutoff is not published.",
        href: "https://github.com/settings/copilot",
        scored: true,
        note: "Scored on the check.",
      },
      {
        name: "Qoder",
        what: "One month of Ultra, with a write-in if you miss the published numbers.",
        href: "https://qoder.com",
        scored: true,
        note: "Scored on the check.",
      },
      {
        name: "Exa",
        what: "No star minimum. An OSI license is required.",
        href: "https://exa.ai",
        scored: true,
        note: "Scored on the check.",
      },
      {
        name: "Kilo",
        what: "A permissive license. They set the tier.",
        href: "https://kilo.ai",
        scored: true,
        note: "Scored on the check.",
      },
      {
        name: "Ona for Open Source",
        what: "Monthly credits for maintainers of an established project. They decide what established means.",
        href: "https://ona.com",
        scored: false,
        note: "Not scored. No public number this check can test.",
      },
    ],
  },
  {
    slug: "review",
    title: "Review and quality",
    lede: "Tools you install on a repository, or apply for, without buying a seat first.",
    items: [
      {
        name: "Gitar",
        what: "Pull-request review for an OSI repository. Acceptance is not automatic.",
        href: "https://gitar.ai",
        scored: true,
        note: "Scored on the check.",
      },
      {
        name: "CodeRabbit",
        what: "AI review on a public repository. No form.",
        href: "https://coderabbit.ai",
        scored: true,
        note: "Scored on the check.",
      },
      {
        name: "Pullfrog",
        what: "Free for a personal account. You bring the model.",
        href: "https://pullfrog.com",
        scored: true,
        note: "Scored on the check.",
      },
      {
        name: "SonarQube Cloud",
        what: "Analysis on a public repository. No form.",
        href: "https://sonarcloud.io",
        scored: true,
        note: "Scored on the check.",
      },
      {
        name: "Sentry for Open Source",
        what: "A large free quota, including their AI debugger, for a project under a friendly license. Sentry still approves it.",
        href: "https://sentry.io/for/open-source/",
        scored: true,
        note: "Scored only as possible or unlikely. Approval is theirs.",
      },
      {
        name: "BrowserStack for Open Source",
        what: "Live, Automate, and Percy for an open-source project. The public page does not publish a star cutoff.",
        href: "https://www.browserstack.com/open-source",
        scored: true,
        note: "Scored only as possible or unlikely.",
      },
      {
        name: "Chromatic for open source",
        what: "A free snapshot plan for a design system or UI library. Their docs name 35,000 snapshots a month, Chrome only.",
        href: "https://www.chromatic.com/docs/open-source",
        scored: false,
        note: "Not scored. Published paths include 10,000 stars, 40,000 weekly npm downloads, or 100 contributors, and it has to be a UI library. Downloads are not on the GitHub profile.",
      },
    ],
  },
  {
    slug: "project",
    title: "Credits and team tools",
    lede: "These are for the project. GitHub cannot show commercial use, team role, or a private application, so the check does not pretend to.",
    items: [
      {
        name: "JetBrains for Open Source",
        what: "All Products Pack for someone leading a non-commercial open-source project.",
        href: "https://www.jetbrains.com/community/opensource/",
        scored: true,
        note: "License is scored. Non-commercial use is not visible.",
      },
      {
        name: "1Password for Open Source",
        what: "A free Teams account. They ask for a permissive license, an active project at least 30 days old, and no commercial product.",
        href: "https://github.com/1Password/for-open-source",
        scored: true,
        note: "License is scored. Age and commercial use are not.",
      },
      {
        name: "DigitalOcean credits",
        what: "Credits for open-source projects, tiered by them.",
        href: "https://www.digitalocean.com/open-source/credits-for-projects",
        scored: false,
        note: "Not scored. Their tiers change, and this check will not guess one.",
      },
      {
        name: "Cloudflare Project Alexandria",
        what: "Annual credits for Workers, R2, and related products.",
        href: "https://www.cloudflare.com/open-source/",
        scored: false,
        note: "Not scored.",
      },
      {
        name: "Algolia for Open Source",
        what: "Search for a qualifying project, free or discounted.",
        href: "https://www.algolia.com/for-open-source",
        scored: false,
        note: "Not scored.",
      },
      {
        name: "Crowdin for Open Source",
        what: "Localization for an open-source project.",
        href: "https://crowdin.com/page/open-source-project-setup-request",
        scored: false,
        note: "Not scored.",
      },
      {
        name: "Read the Docs",
        what: "Documentation hosting on the community plan.",
        href: "https://about.readthedocs.com/pricing/",
        scored: false,
        note: "Not scored. Import the project yourself.",
      },
      {
        name: "Vercel Open Source Program",
        what: "Platform credits. Applications were paused when this page was written.",
        href: "https://vercel.com/open-source-program",
        scored: false,
        note: "Paused as of 24 Dec 2026. Confirm before you apply.",
      },
    ],
  },
  {
    slug: "anyone",
    title: "Free for any developer",
    lede: "No open-source application. Limits are the vendor's, and several of them are unpublished.",
    items: [
      {
        name: "GitHub Copilot Free",
        what: "A small monthly allowance of completions, chat, and agent use.",
        href: "https://github.com/settings/copilot",
        scored: true,
        note: "Ready for any individual account.",
      },
      {
        name: "JetBrains AI Free",
        what: "Unlimited completion in their IDEs, plus a few AI credits a month.",
        href: "https://www.jetbrains.com/ai/",
        scored: false,
        note: "Not tied to a GitHub profile.",
      },
      {
        name: "Kiro",
        what: "A small monthly credit allowance, including some Claude models.",
        href: "https://kiro.dev/pricing/",
        scored: false,
        note: "Sign in. The allowance is the vendor's.",
      },
      {
        name: "Cline",
        what: "The agent is free. You pay the model, or use a key you already have.",
        href: "https://cline.bot",
        scored: false,
        note: "Apache-2.0. No application.",
      },
      {
        name: "OpenCode",
        what: "An open-source coding agent for the terminal and desktop. You bring the model.",
        href: "https://opencode.ai",
        scored: false,
        note: "No application.",
      },
      {
        name: "Aider",
        what: "An open-source pair programmer in the terminal. You bring the model.",
        href: "https://aider.chat",
        scored: false,
        note: "Apache-2.0. No application.",
      },
      {
        name: "Codex on the free ChatGPT plan",
        what: "A limited Codex surface in the desktop app for a free ChatGPT account. Not the open-source Pro grant.",
        href: "https://developers.openai.com",
        scored: false,
        note: "Availability depends on rollout. Not scored from GitHub.",
      },
      {
        name: "Ollama",
        what: "Run open models on your own machine. The app is free. Model weights keep their own licenses.",
        href: "https://ollama.com",
        scored: false,
        note: "No application. Not a GitHub check.",
      },
      {
        name: "Zed",
        what: "A free code editor. Optional AI uses a key or plan you already have.",
        href: "https://zed.dev",
        scored: false,
        note: "No application.",
      },
      {
        name: "Google AI Studio",
        what: "A free Gemini tier. The quota is Google's and it changes.",
        href: "https://aistudio.google.com",
        scored: false,
        note: "Not scored from GitHub. A free tier is not a grant.",
      },
    ],
  },
  {
    slug: "floor",
    title: "The free floor",
    lede: "Quotas a developer can use without an open-source application. When a number moves, this page points at the vendor instead of freezing it.",
    items: [
      {
        name: "GitHub Actions",
        what: "Standard GitHub-hosted runners in public repositories stay free and do not spend the private-minute quota.",
        href: "https://docs.github.com/en/billing/concepts/product-billing/github-actions",
        scored: true,
        note: "Scored. Ready when you own a public repository.",
      },
      {
        name: "GitHub Codespaces",
        what: "The free GitHub plan includes a monthly Codespaces quota.",
        href: "https://github.com/features/codespaces",
        scored: false,
        note: "Not scored. Included hours change, so they are not copied here.",
      },
      {
        name: "Cloudflare Workers",
        what: "A free Workers allocation, separate from Project Alexandria credits.",
        href: "https://developers.cloudflare.com/workers/platform/pricing/",
        scored: false,
        note: "Not scored. Read the current free allocation before you depend on it.",
      },
      {
        name: "Vercel Hobby",
        what: "Free for personal, non-commercial projects. This is not the Open Source Program.",
        href: "https://vercel.com/pricing",
        scored: false,
        note: "The Open Source Program was paused as of 24 Dec 2026. Hobby is a different plan.",
      },
      {
        name: "Supabase",
        what: "A free plan to start a project. Limits live on their pricing page.",
        href: "https://supabase.com/pricing",
        scored: false,
        note: "Not scored. Not an open-source grant.",
      },
      {
        name: "Neon",
        what: "A free Postgres plan. The quota is theirs.",
        href: "https://neon.tech/pricing",
        scored: false,
        note: "Not scored.",
      },
      {
        name: "Postman",
        what: "A free plan for one person. On 24 Dec 2026 the pricing page listed 100 AI credits a month, 1,000 monitoring requests, and 10,000 API calls.",
        href: "https://www.postman.com/pricing/",
        scored: false,
        note: "Not an open-source program. Those numbers are a snapshot, not a promise.",
      },
    ],
  },
];

export function catalogGroup(slug: string): CatalogGroup | undefined {
  return CATALOG.find((group) => group.slug === slug);
}

export const SCORED_TOTAL = CATALOG.reduce(
  (count, group) => count + group.items.filter((item) => item.scored).length,
  0,
);
