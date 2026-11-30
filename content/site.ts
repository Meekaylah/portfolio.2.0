export type SiteContent = {
  wordmark: string;
  legalName: string;
  /** Production URL, used for metadata, sitemap and Open Graph. */
  url: string | null;
  metadata: { title: string; description: string };
  hero: {
    lead: string;
    rest: string;
    cta: string;
    /** Shown beside the pulsing pink dot. */
    availability: string;
    location: string;
  };
  email: string;
  links: {
    cv: string;
    github: string;
    linkedin: string;
    /** LinkedIn's "write a recommendation" form for Michaela. */
    recommend: string;
    bookCall: string;
  };
  help: {
    title: string;
    note: string;
    teams: { eyebrow: string; title: string; body: string; points: string[]; cta: string };
    clients: { eyebrow: string; title: string; body: string[]; cta: string };
  };
  words: {
    /** The sentence under the notes: a lead, then the two links. */
    invite: {
      lead: string;
      /** Used on the blank letter, when there are no notes yet. */
      emptyLead: string;
      note: string;
      linkedin: string;
      linkedinAriaLabel: string;
    };
    form: {
      title: string;
      intro: string;
      whenPlaceholder: string;
      recommendationHint: string;
      permission: string;
      /** Shown beside Send until the permission box is ticked. */
      submitHint: string;
      sent: string;
      notReady: string;
    };
  };
  contact: {
    headline: string;
    labels: string[];
    body: string;
    form: {
      title: string;
      intro: string;
      /** The "I'm…" choice; each one changes what the message box asks for. */
      reasons: { value: "hiring" | "website" | "hi"; label: string; messageLabel: string }[];
      defaultMessageLabel: string;
      sent: string;
    };
  };
  footer: {
    location: string;
    builtWith: string;
    sourceRepo: { label: string; ariaLabel: string; href: string };
  };
};

export const site: SiteContent = {
  wordmark: "michaela",
  legalName: "Michaela Usanga",
  url: "https://www.michaelausanga.com",
  metadata: {
    title: "Michaela Usanga - Software Engineer & Product Builder",
    description:
      "Michaela Usanga is a software engineer and web developer specializing in building modern, responsive software. Explore her portfolio to see her projects, CV and skills. Contact her for software engineering roles or to discuss your project.",
  },
  hero: {
    lead: "Hi, I'm Michaela,",
    rest: "a software engineer building products that people enjoy.",
    cta: "Say hello",
    availability: "Open to software engineering roles",
    location: "United Kingdom",
  },
  email: "michaelausangaa@gmail.com",
  links: { cv: "/CV.pdf", github: "https://github.com/Meekaylah", linkedin: "https://www.linkedin.com/in/michaela-usanga/", recommend: "https://www.linkedin.com/in/michaela-usanga/edit/forms/recommendation/write", bookCall: "https://calendar.app.google/dHSEcLa4oybsQrjUA" },
  help: {
    title: "How I can help",
    note: "pick whichever sounds like you",
    teams: {
      eyebrow: "For teams",
      title: "Hiring a software engineer?",
      body: "I’m an engineer who looks at the whole picture: what the user sees, what the code does, and why it matters. Here’s what you’d get:",
      points: [
        "Features built end to end, with consistency all the way through",
        "Screens and features reworked until people actually want to use them",
        "New languages and tools, picked up fast when needed",
        "Building AI features, and building faster with AI tools"
      ],
      cta: "Read my CV",
    },
    clients: {
      eyebrow: "For projects",
      title: "Building a product?",
      body: [
        "Whether it’s a brand-new idea, a product that needs its next feature, a landing page that turns visitors into users, or an internal tool that takes the busywork off your team, I’ll help you get it built and in front of real people, fast.",
        "Whatever you have in mind, I’d love to hear about it",
      ],
      cta: "Tell me about your project",
    },
  },
  words: {
    invite: {
      lead: "Worked with me?",
      emptyLead: "If we've worked together, I'd love to hear how it went.",
      note: "Leave a note here",
      linkedin: "write one on LinkedIn",
      linkedinAriaLabel: "Write a recommendation on LinkedIn (opens in a new tab)",
    },
    form: {
      title: "Leave a note",
      intro: "If we've worked together, I'd love to hear how it went. I read every note before it goes on the page.",
      whenPlaceholder: "e.g. 2024 to 2025",
      recommendationHint: "2–4 sentences is perfect. What did we work on, and what was I like to work with?",
      permission: "I'm happy for this to appear on michaelausanga.com with my name and role.",
      submitHint: "Tick the box above to send",
      sent: "Thank you, this means a lot. I'll read it, then add it to the page.",
      notReady: "So close! This form isn't quite ready yet, so your note hasn't reached me.",
    },
  },
  contact: {
    headline: "Let's start with hello, world.",
    labels: ["Interfaces", "Accessibility", "Design systems", "Fullstack Development", "Software engineering"],
    body: "This is the part where you say hello 👋. Tell me about the role, the idea, or that bug that’s been bugging you 👾.",
    form: {
      title: "Leave a message",
      intro: "A few lines is plenty. I'll reply by email.",
      reasons: [
        { value: "hiring", label: "Hiring", messageLabel: "Tell me about the role" },
        { value: "website", label: "After a website", messageLabel: "Tell me about the website you have in mind" },
        { value: "hi", label: "Just saying hi", messageLabel: "Your message" },
      ],
      defaultMessageLabel: "Your message",
      sent: "Thank you, your message is on its way. I'll reply as soon as I can.",
    },
  },
  footer: {
    location: "United Kingdom",
    builtWith:
      "Built with Next.js, TypeScript, Tailwind CSS, and Playwright",
    sourceRepo: {
      label: "View on",
      ariaLabel: "View source on GitHub (opens in a new tab)",
      href: "https://github.com/Meekaylah/portfolio.2.0",
    },
  },
};
