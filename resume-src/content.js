// Single source of truth for the resume. Edit here, then run: npm run build
// Plain ASCII punctuation on purpose (safe for applicant tracking systems).
module.exports = {
  fileBase: "Nadir-Shaikh-Resume",
  meta: {
    title: "Nadir Shaikh - UI/UX & Product Designer - Resume",
    author: "Nadir Shaikh",
    subject: "Resume of Nadir Shaikh, UI/UX and Product Designer based in Mumbai, India",
    keywords: "UI/UX Designer, Product Designer, Design Systems, UX Research, Figma, HTML, CSS, JavaScript, jQuery, Mumbai, India",
  },
  name: "NADIR SHAIKH",
  title: "UI/UX & Product Designer",
  contact: "Mumbai, India | +91 82866 07726 | nadiruxdesign@gmail.com",
  links: [
    { label: "Portfolio", url: "https://uxraw.vercel.app" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/lucif3r72/" },
  ],
  summary:
    "UI/UX and product designer with 5+ years of end-to-end product design experience across healthcare, " +
    "maritime, logistics, real estate, finance and enterprise software. Stays with a product across its whole " +
    "lifecycle, from user research and UX strategy through design systems, prototyping and delivery, and works " +
    "hands-on in HTML, CSS, JavaScript and jQuery. Has delivered 40+ projects for 15+ clients, including an " +
    "accessible mobile design system now reused across Anglo-Eastern's app portfolio and an AI-assisted hiring " +
    "platform handling 10K+ candidate records.",
  skills: [
    ["Design", "Product Design, End-to-End Product Lifecycle, UI Design, UX Design, UX Research, UX Strategy, Information Architecture, User Flows, Wireframing, Prototyping, Interaction Design, Design Systems, Component Libraries, Usability Testing, Accessibility (WCAG), Responsive Design, Mobile App Design, Web Design, Branding"],
    ["Design Tools", "Figma, FigJam, Adobe XD, Sketch, InVision, Adobe Illustrator, Adobe Creative Suite"],
    ["Development (fully working)", "HTML, CSS, JavaScript, jQuery, Design-to-Code Handoff"],
    ["Familiar with", "PHP, MySQL, React, Node.js"],
    ["Ways of Working", "Design Thinking, Stakeholder Workshops, Agile Collaboration, Developer Handoff, AI-Assisted Research and Design Workflows"],
  ],
  experience: [
    {
      head: "UI/UX Developer", org: "Werq Labs", dates: "2023 - Present",
      bullets: [
        "Associate Team Lead: run and lead a team of 3 UX designers.",
        "Own the product design process end to end for digital products, from user research and UX strategy through UI design and design systems to delivery and hand-off.",
        "Build scalable design systems and component libraries, and work closely with engineering to hand off production-ready interfaces.",
        "Design web and mobile products in Figma and FigJam, building in HTML, CSS, JavaScript and jQuery where needed, and use AI tools to speed up research, iteration and delivery.",
      ],
    },
    {
      head: "UI/UX Designer (Freelance)", org: "Self-employed", dates: "2019 - Present",
      bullets: [
        "Partnered with startups and creative teams to build UX strategies and visual identities from the ground up.",
        "Delivered wireframes, prototypes, design systems and production-ready interfaces, grounded in the user's perspective and the product's actual requirements.",
      ],
    },
  ],
  projectsIntro: { before: "22 case studies with process and outcomes at ", url: "https://uxraw.vercel.app/work/", after: ". A selection:" },
  projects: [
    {
      head: "WeCare (Redesign)", org: "Anglo-Eastern", kind: "Mobile app, Android & iOS", dates: "2025",
      bullets: [
        "Redesigned a wellness, training and community app for 80,000+ seafarers and onshore staff, replacing a cluttered dark interface with an accessible, WCAG-compliant design system.",
        "Results: user feedback improved 42%, Appreciation feature usage rose 3.5x, and the design system is now reused across Anglo-Eastern's app portfolio.",
      ],
      url: "https://uxraw.vercel.app/work/we-care-aesm/",
    },
    {
      head: "AESM TAP (Talent Acquisition Portal)", org: "Anglo-Eastern", kind: "Web & mobile", dates: "2025",
      bullets: [
        "Digitised 10+ paper forms and unified 3 disconnected platforms into one hiring portal for a shipping group managing 80,000+ seafarers, adding maritime-specific candidate search and role-based approval routing (RBAC).",
      ],
      url: "https://uxraw.vercel.app/work/aesm-tap/",
    },
    {
      head: "En-Blocs (Collective-Sale Intelligence Platform)", kind: "Web portals & mobile, Singapore", dates: "2026",
      bullets: [
        "Designed a three-portal platform for Singapore's collective-sale market: an agent portal with licence verification, an opportunity dashboard and owner-intent reports; an admin portal for verification, subscriptions, government data sync and audit logs; and an owner portal with a moderated forum and mobile screens.",
        "Designed to the client's request, built on an understanding of the whole en-bloc process and how each part of it functions.",
      ],
      url: "https://uxraw.vercel.app/work/en-blocs/",
    },
    {
      head: "SIAA (AI-powered Applicant Tracking System)", kind: "Web", dates: "2026",
      bullets: [
        "Designed the AI-assisted screening and hiring workflow for a live applicant tracking system and candidate portal.",
        "Platform results: ~30% reduction in hiring time, ~90% AI screening accuracy and 10K+ candidate records handled.",
      ],
      url: "https://uxraw.vercel.app/work/siaa/",
    },
    {
      head: "Uberheal (Healthcare Operations Platform)", kind: "Web SaaS", dates: "2025",
      bullets: [
        "Designed a unified, role-based platform for clinic front desks, referral teams and campaign managers, combining a contact center (WhatsApp, SMS, AI and manual calls) with scheduling, referral and campaign tools, replacing multiple disconnected systems. Live in US clinics.",
      ],
      url: "https://uxraw.vercel.app/work/uberheal/",
    },
    {
      head: "AGEES (Consulting Website)", kind: "Design & frontend development", dates: "2026",
      bullets: [
        "Designed and built the company's first website: market research, a four-page conversion funnel and an integrated booking calendar.",
        "Results: consultation bookings up 40%, with ~1K monthly visitors.",
      ],
      url: "https://uxraw.vercel.app/work/agees/",
    },
    {
      head: "DayStar Montessori Childcare (Website & Admin Portal)", kind: "Full-stack, PHP & MySQL", dates: "2026",
      bullets: [
        "Converted pre-designed pages into a secure, database-driven website and designed the admin portal for events, photo galleries and parent enquiries, with CSRF protection, rate limiting and WebP image processing.",
      ],
      url: "https://uxraw.vercel.app/work/daystar-childcare/",
    },
  ],
  projectsMore: "Also in the portfolio: ManningFlo, Werq Labs website, Renttro, Welspun Michigan, BotXpert, Stellar AMC, Global Shipping DXB and more.",
  education: [
    { head: "Bachelor of Engineering (B.E.), Computer Engineering", org: "Mumbai University (AIKTC, Panvel)" },
  ],
  languages: "English (Professional), Hindi (Native)",
};
