// Demonstration projects. These are NOT client work. They show the kind of system we build and are
// always labelled "Demonstration project" on the site. Real case studies replace them from /admin.
export type Project = {
  slug: string;
  title: string;
  isDemo: boolean;
  industry: string;
  services: string[];
  overview: string;
  problem: string;
  solution: string;
  architecture: string[];
  stack: string[];
  challenges: string;
  outcome: string;
  featured: boolean;
  screen: { title: string; columns: string[]; rows: string[][] };
};

export const projects: Project[] = [
  {
    slug: "clinic-records-and-queue",
    title: "Clinic records and queue system",
    isDemo: true,
    industry: "healthcare",
    services: ["custom-software-development", "security"],
    overview: "A demonstration of a records and queue system for a multi-doctor clinic.",
    problem: "Reception writes tokens by hand, patient files are paper, and doctors cannot see past visits during a consultation.",
    solution: "Reception registers the patient once, a token appears on the waiting screen, and the doctor sees history, prescriptions and lab results on one page.",
    architecture: ["Next.js web app for reception and doctors", "PostgreSQL with row-level access by role", "Queue screen updated in real time", "Nightly encrypted backup"],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Docker"],
    challenges: "Reception must register a patient in under a minute, so the form keeps only the fields needed at the desk.",
    outcome: "Demonstration only. No client results are claimed.",
    featured: true,
    screen: { title: "Today's queue", columns: ["Token", "Patient", "Doctor", "Status"], rows: [["A-014", "Patient A", "Dr. 1", "With doctor"], ["A-015", "Patient B", "Dr. 1", "Waiting"], ["B-007", "Patient C", "Dr. 2", "Vitals"]] },
  },
  {
    slug: "shipment-tracking-and-driver-app",
    title: "Shipment tracking and driver app",
    isDemo: true,
    industry: "logistics-supply-chain",
    services: ["mobile-app-development", "api-integration"],
    overview: "A demonstration of shipment tracking with an offline driver app and customer tracking links.",
    problem: "Customers call to ask where their shipment is, and proof of delivery returns days later on paper.",
    solution: "Drivers update each stop from the app, with photo and signature. Customers get a tracking link by SMS, and billing starts when delivery is confirmed.",
    architecture: ["React Native driver app with offline queue", "Node.js API with webhooks", "SMS gateway integration", "Admin web panel"],
    stack: ["React Native", "Node.js", "PostgreSQL", "Redis", "SMS API"],
    challenges: "Drivers lose signal on highways, so every update is stored on the phone and sent when the network returns.",
    outcome: "Demonstration only. No client results are claimed.",
    featured: true,
    screen: { title: "Shipments", columns: ["CN", "Route", "Driver", "Status"], rows: [["QX-2041", "Lahore to Multan", "Driver 4", "On the road"], ["QX-2042", "Karachi to Hyderabad", "Driver 2", "Delivered"], ["QX-2043", "Sialkot to Lahore", "Driver 7", "Picked up"]] },
  },
  {
    slug: "school-fees-and-attendance",
    title: "School fees and attendance",
    isDemo: true,
    industry: "education",
    services: ["web-development", "business-digitalization"],
    overview: "A demonstration of fee collection, attendance and a parent portal for a school.",
    problem: "Fee receipts are written by hand, defaulter lists take days to compile, and parents hear about absences late.",
    solution: "Fee vouchers are generated per student, payments are matched automatically, and parents get the same-day absence notice.",
    architecture: ["Next.js admin and parent portal", "Teacher attendance on mobile web", "Bank payment file import", "PDF voucher generation"],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
    challenges: "Teachers take attendance in two minutes at the start of class, so the screen shows the class list with one tap per student.",
    outcome: "Demonstration only. No client results are claimed.",
    featured: false,
    screen: { title: "Fees, March", columns: ["Class", "Students", "Paid", "Due"], rows: [["Grade 5", "34", "29", "5"], ["Grade 6", "31", "31", "0"], ["Grade 7", "36", "30", "6"]] },
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const process = [
  {
    key: "discovery",
    title: "Discovery",
    summary: "We learn how your business works today.",
    activities: ["Interviews with the people who do the work", "Review of forms, sheets and current tools", "Agreement on the problem to solve first"],
    deliverables: ["Discovery notes", "Problem statement", "First estimate"],
    you: "Give access to the people and documents involved.",
    us: "Lead the sessions and write everything down.",
    outcome: "Everyone agrees on what is being solved and why.",
  },
  {
    key: "requirements",
    title: "Requirements analysis",
    summary: "We turn the process into clear requirements.",
    activities: ["Process maps of current and future state", "User roles and permissions", "Rules, edge cases and reports"],
    deliverables: ["Process maps", "Requirements document", "Priority list"],
    you: "Review and confirm the requirements.",
    us: "Write requirements that a developer and a manager can both read.",
    outcome: "A scope that can be priced and planned.",
  },
  {
    key: "planning",
    title: "Planning and architecture",
    summary: "We decide how the system will be built.",
    activities: ["Choice of technology and hosting", "Data model and integrations", "Security and access design"],
    deliverables: ["Architecture diagram", "Data model", "Delivery plan with milestones"],
    you: "Confirm budget, timeline and hosting preferences.",
    us: "Design a system that fits the scope and can grow.",
    outcome: "A plan with dates and costs.",
  },
  {
    key: "design",
    title: "UI/UX design",
    summary: "We design the screens before writing code.",
    activities: ["Wireframes of key flows", "Clickable prototype", "Testing with real users"],
    deliverables: ["Prototype", "Design system", "Final screen designs"],
    you: "Try the prototype and give feedback.",
    us: "Design screens that match how your team works.",
    outcome: "Screens your users have already tried.",
  },
  {
    key: "development",
    title: "Development",
    summary: "We build in two-week cycles you can see.",
    activities: ["Sprints with a demo every two weeks", "Code review on every change", "Staging environment for your team"],
    deliverables: ["Working software every sprint", "Source code in your repository", "Sprint notes"],
    you: "Attend demos and test on staging.",
    us: "Build, review and show progress in working software.",
    outcome: "No surprises at the end.",
  },
  {
    key: "qa",
    title: "Quality assurance",
    summary: "We test before anything reaches your users.",
    activities: ["Automated unit and end-to-end tests", "Manual testing on target devices", "Security and performance checks"],
    deliverables: ["Test plan", "Test report", "Fixed defects list"],
    you: "Run user acceptance testing.",
    us: "Test every release and fix what is found.",
    outcome: "A release your team has signed off.",
  },
  {
    key: "deployment",
    title: "Deployment",
    summary: "We launch carefully, with a way back.",
    activities: ["Production setup and data migration", "Staff training", "Launch with rollback plan"],
    deliverables: ["Live system", "Training material", "Runbook"],
    you: "Plan the switch-over with your team.",
    us: "Deploy, migrate data and stay on call during launch.",
    outcome: "The system is live and people are using it.",
  },
  {
    key: "support",
    title: "Maintenance and support",
    summary: "We keep it running and improving.",
    activities: ["Monitoring and backups", "Security updates", "Improvements based on usage"],
    deliverables: ["Monthly report", "Support within agreed hours", "Update releases"],
    you: "Report issues and share new needs.",
    us: "Monitor, fix and improve under a support agreement.",
    outcome: "Software that stays useful as the business changes.",
  },
];

export const technology: { group: string; items: string[] }[] = [
  { group: "Frontend", items: ["TypeScript", "React", "Next.js", "Tailwind CSS"] },
  { group: "Backend", items: ["Node.js", "Python", "FastAPI", "REST and GraphQL APIs"] },
  { group: "Mobile", items: ["React Native", "Flutter", "Kotlin", "Swift"] },
  { group: "AI and machine learning", items: ["Claude and OpenAI APIs", "Open-source models", "pgvector", "scikit-learn"] },
  { group: "Databases", items: ["PostgreSQL", "MySQL", "MongoDB", "Redis"] },
  { group: "Cloud", items: ["AWS", "Google Cloud", "Azure", "Vercel"] },
  { group: "DevOps", items: ["Docker", "GitHub Actions", "Terraform", "Monitoring and logging"] },
  { group: "Security", items: ["OWASP ASVS", "Two-factor authentication", "Secrets management", "Dependency scanning"] },
  { group: "Integrations", items: ["Payment gateways", "SMS and WhatsApp", "Email providers", "Accounting and ERP"] },
];

export const homeFaqs = [
  { q: "What size of business do you work with?", a: "Mostly small and mid-sized companies and teams inside larger organisations, from a single department system to company-wide platforms." },
  { q: "How do you price a project?", a: "After discovery we give a fixed price for a defined first version, or a monthly team rate for ongoing work. You see the estimate before committing." },
  { q: "Do you work with clients outside Pakistan?", a: "Yes. We work remotely with clients in other countries and overlap working hours for calls and demos." },
  { q: "Who owns the software?", a: "You own the code, data and accounts. We hand over the repository and documentation." },
  { q: "Can you take over an existing system?", a: "Yes. We start with a technical audit so you know the state of the code and the risks before we change anything." },
  { q: "What happens after launch?", a: "We offer support agreements covering monitoring, backups, security updates and improvements." },
];

export const posts = [
  {
    slug: "before-you-buy-software-map-the-process",
    title: "Before you buy software, map the process",
    excerpt: "Most failed software projects were solving the wrong problem. A one-page process map prevents that.",
    category: "Process",
    tags: ["discovery", "planning"],
    author: "Qubexion team",
    date: "2026-12-01",
    minutes: 4,
    body: [
      "When a business decides it needs software, the first question is usually which product to buy or how much it will cost to build. A better first question is: how does this work move today?",
      "Take one piece of work, such as a customer order, and follow it from start to finish. Write down every person who touches it, every form or sheet it passes through, and every place someone waits.",
      "You will usually find three things. Some steps exist only because two systems do not share data. Some approvals add a day but rarely change the decision. And one or two steps cause most of the delay.",
      "Those findings tell you what the software needs to do. They also tell you what it does not need to do, which is where most of the budget is saved.",
      "A map like this takes a few hours with the right people in the room. It is the most useful document you will have when you speak to any vendor, including us.",
    ],
  },
  {
    slug: "what-to-ask-before-adding-ai",
    title: "Five questions to ask before adding AI to a business process",
    excerpt: "AI is useful for specific, measurable jobs. These questions help you find them.",
    category: "AI",
    tags: ["ai", "planning"],
    author: "Qubexion team",
    date: "2026-11-20",
    minutes: 5,
    body: [
      "1. What exact task will it do? Reading invoices is a task. Improving efficiency is not.",
      "2. How is that task done today, and how long does it take? Without a baseline you cannot tell whether the AI helped.",
      "3. What happens when it is wrong? Every model makes mistakes. Decide who checks the output and how errors are caught.",
      "4. Where does the data go? Know which provider processes it, whether it is stored, and whether that is acceptable for your customers.",
      "5. What does it cost per use? A small cost per document is fine at a hundred documents a day and very different at a hundred thousand.",
      "If you can answer all five, you have a project worth testing. Run it on a sample of real data first and measure the result against the baseline.",
    ],
  },
];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
