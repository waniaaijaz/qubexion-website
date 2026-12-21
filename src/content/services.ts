export type Service = {
  slug: string;
  title: string;
  short: string;
  headline: string;
  intro: string;
  problems: string[];
  solutions: { title: string; text: string }[];
  deliverables: string[];
  technologies: string[];
  faqs: { q: string; a: string }[];
  related: string[];
  example: { title: string; rows: [string, string][] };
};

export const services: Service[] = [
  {
    slug: "custom-software-development",
    title: "Custom software development",
    short: "Systems built around your workflow, from the first version to a platform the whole company runs on.",
    headline: "Software that follows your process, not the other way round",
    intro:
      "Off-the-shelf tools make your team bend their process to fit the product. We start from how work actually moves through your business, then build the system that carries it.",
    problems: [
      "Work lives in spreadsheets, WhatsApp groups and paper registers that do not talk to each other.",
      "A tool you bought covers 70 percent of the job and the team works around the rest by hand.",
      "Nobody can see the status of an order, a case or an application without calling someone.",
      "The system you have was built years ago and every change is slow and risky.",
    ],
    solutions: [
      { title: "Internal business systems", text: "Order, inventory, case and approval systems that match the steps your team already follows." },
      { title: "Customer and partner portals", text: "Secure places where clients, dealers or vendors can submit, track and download what they need." },
      { title: "Replacing legacy software", text: "We move you off an old system in stages, so daily work keeps running while the new one takes over." },
      { title: "Automation of repeated work", text: "Approvals, reminders, reports and hand-offs that run on rules instead of follow-up calls." },
    ],
    deliverables: [
      "Process map and agreed scope",
      "Clickable design of the main screens",
      "Working software released every two weeks",
      "Admin tools, user roles and audit trail",
      "Source code, documentation and handover",
    ],
    technologies: ["TypeScript", "Next.js", "Node.js", "Python", "PostgreSQL", "Docker"],
    faqs: [
      { q: "How long does a first version take?", a: "Most first versions take 8 to 14 weeks. We agree the scope in discovery so you know the timeline before development starts." },
      { q: "Who owns the code?", a: "You do. The repository, documentation and deployment access are handed over to you." },
    ],
    related: ["web-development", "business-digitalization", "api-integration"],
    example: { title: "Example: order approval screen", rows: [["Order", "Status, items, customer"], ["Approval", "Who approved and when"], ["History", "Every change, with the user"]] },
  },
  {
    slug: "web-development",
    title: "Web development",
    short: "Fast, accessible websites and web applications that are easy for your team to update.",
    headline: "Web applications your customers can actually use",
    intro:
      "We build company websites, customer-facing web apps and dashboards with clean code, real performance budgets and content your team can edit without a developer.",
    problems: [
      "The website is slow on mobile data and visitors leave before it loads.",
      "Every text change needs a developer.",
      "The site looks fine but does not bring in enquiries.",
      "Web forms collect data that nobody can find later.",
    ],
    solutions: [
      { title: "Company and product websites", text: "Clear structure, fast pages and an editor for your team." },
      { title: "Web applications", text: "Booking, ordering, account and self-service tools that run in the browser." },
      { title: "Dashboards", text: "Operational views that pull from your systems and show what needs attention." },
      { title: "Performance and accessibility fixes", text: "Audits and fixes against Core Web Vitals and WCAG 2.2 AA." },
    ],
    deliverables: ["Information architecture", "Responsive design", "Content editing setup", "Analytics and SEO setup", "Performance and accessibility report"],
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Vercel"],
    faqs: [
      { q: "Can my team edit the content?", a: "Yes. Content is managed from an admin panel, so text, images and pages change without code." },
      { q: "Will it work on slow connections?", a: "We set a performance budget at the start and test on throttled mobile connections before launch." },
    ],
    related: ["custom-software-development", "mobile-app-development", "cloud-solutions"],
    example: { title: "Example: customer account page", rows: [["Orders", "Open and past orders"], ["Invoices", "Download as PDF"], ["Support", "Raise and track a request"]] },
  },
  {
    slug: "mobile-app-development",
    title: "Mobile app development",
    short: "Android and iOS apps for field teams, customers and partners.",
    headline: "Apps for the people who are not at a desk",
    intro:
      "Drivers, sales staff, inspectors and customers work from a phone. We build mobile apps that work on patchy networks, sync when they can and stay simple to use.",
    problems: [
      "Field staff report back by phone call or photo on WhatsApp.",
      "Data entered on paper in the field is typed again at the office.",
      "Customers want to order or track without calling.",
      "The current app breaks when the network drops.",
    ],
    solutions: [
      { title: "Field team apps", text: "Visits, deliveries, inspections and collections recorded on the spot, with photos and location." },
      { title: "Customer apps", text: "Ordering, booking, tracking and payments in one place." },
      { title: "Offline first", text: "Work continues without signal and syncs when the phone is back online." },
      { title: "Cross-platform builds", text: "One codebase for Android and iOS where it makes sense, native where it does not." },
    ],
    deliverables: ["User flows and screen designs", "Android and iOS builds", "Admin panel for the back office", "Store listing and release", "Crash and usage monitoring"],
    technologies: ["React Native", "Flutter", "Kotlin", "Swift", "Firebase", "Node.js"],
    faqs: [
      { q: "Android, iOS or both?", a: "We look at who will use it. Field teams in Pakistan are often Android only, which lowers cost." },
      { q: "Do you publish to the app stores?", a: "Yes, under your developer accounts, so the listing belongs to you." },
    ],
    related: ["custom-software-development", "api-integration", "cloud-solutions"],
    example: { title: "Example: delivery app", rows: [["Today", "Stops in route order"], ["Proof", "Photo and signature"], ["Sync", "Saved offline, sent later"]] },
  },
  {
    slug: "ai-solutions",
    title: "AI and intelligent solutions",
    short: "Practical AI that reads documents, answers questions from your data and removes repeated work.",
    headline: "AI where it saves real hours",
    intro:
      "We use AI for specific jobs with a measurable result: reading forms, sorting requests, drafting replies and answering questions from your own records. Each one is tested against your real data before it goes live.",
    problems: [
      "Staff spend hours reading and typing data from scanned documents.",
      "Customer questions repeat and the same answers are typed every day.",
      "Information is spread across files and nobody can find it quickly.",
      "Managers want answers from data without waiting for a report.",
    ],
    solutions: [
      { title: "Document reading", text: "Invoices, forms and IDs turned into structured data, with a person checking low-confidence fields." },
      { title: "Assistants on your knowledge", text: "Answers drawn from your policies, manuals and records, with the source shown." },
      { title: "Request sorting", text: "Emails and tickets classified and routed to the right person." },
      { title: "Forecasting and alerts", text: "Demand, stock and risk signals from your historical data." },
    ],
    deliverables: ["Use case and success measure", "Evaluation on your real data", "Integration into your workflow", "Human review step where needed", "Monitoring of accuracy and cost"],
    technologies: ["Python", "Claude and OpenAI APIs", "Open-source models", "pgvector", "FastAPI", "LangGraph"],
    faqs: [
      { q: "Is our data sent outside?", a: "We agree this up front. Options include providers with no training on your data, or models hosted on your own servers." },
      { q: "What if the AI is wrong?", a: "We measure accuracy before launch and add a review step for cases where the model is unsure." },
    ],
    related: ["data-engineering", "business-digitalization", "custom-software-development"],
    example: { title: "Example: invoice reader", rows: [["Upload", "PDF or photo"], ["Fields", "Vendor, date, total, tax"], ["Review", "Low-confidence fields flagged"]] },
  },
  {
    slug: "digital-transformation",
    title: "Digital transformation",
    short: "A planned move from manual operations to connected systems, one department at a time.",
    headline: "Change the way work moves, in stages your team can absorb",
    intro:
      "Transformation fails when everything changes at once. We map your operations, pick the department where software will help most, prove it there, then move to the next.",
    problems: [
      "Several systems hold the same data and none of them agree.",
      "Leadership cannot see operations without asking for reports.",
      "Previous software projects were bought but never adopted.",
      "Growth means hiring more people for paperwork.",
    ],
    solutions: [
      { title: "Operations mapping", text: "How work, data and approvals move today, and where time is lost." },
      { title: "Roadmap", text: "A sequence of projects ranked by value and effort, with costs." },
      { title: "Delivery in stages", text: "One department at a time, with training and support until the team is comfortable." },
      { title: "Adoption tracking", text: "Usage and process measures so you know the change is real." },
    ],
    deliverables: ["Current-state process maps", "Target-state design", "Prioritised roadmap with costs", "First system delivered", "Training material"],
    technologies: ["Process mapping", "Next.js", "PostgreSQL", "Power BI or Metabase", "Cloud hosting"],
    faqs: [
      { q: "Do we have to replace everything?", a: "No. We keep what works and connect it. Replacement only happens where the old tool blocks the process." },
      { q: "How do you get staff to use it?", a: "They are involved from mapping onwards, and we train them on their own data before go-live." },
    ],
    related: ["business-digitalization", "custom-software-development", "data-engineering"],
    example: { title: "Example: roadmap view", rows: [["Stage 1", "Sales orders"], ["Stage 2", "Warehouse and dispatch"], ["Stage 3", "Finance and reporting"]] },
  },
  {
    slug: "business-digitalization",
    title: "Business process digitalization",
    short: "Paper forms, registers and spreadsheets turned into simple screens with clear records.",
    headline: "From paper registers to records you can search",
    intro:
      "Many businesses still run on files, stamps and registers. We turn those forms into screens that are just as quick to fill, with every record searchable and every approval logged.",
    problems: [
      "Files get lost between departments.",
      "Approvals wait on a signature from someone who is away.",
      "The same information is written on three different forms.",
      "Finding an old record means searching cupboards.",
    ],
    solutions: [
      { title: "Digital forms", text: "Your existing forms rebuilt as screens, with checks that stop missing or wrong entries." },
      { title: "Approval flows", text: "Requests move to the next person automatically, with reminders and a full history." },
      { title: "Record archives", text: "Old paper records scanned and indexed so they can be found in seconds." },
      { title: "Reports", text: "Counts, totals and pending items without anyone compiling them by hand." },
    ],
    deliverables: ["Inventory of forms and registers", "Digital forms and approval flows", "Migration of existing records", "Staff training", "Support period after launch"],
    technologies: ["Next.js", "PostgreSQL", "Document scanning and OCR", "Role-based access", "PDF generation"],
    faqs: [
      { q: "Our staff are not comfortable with computers. Will this work?", a: "We design the screens to look like the forms they already know, and train them on site or by video." },
      { q: "Can it print the same paper forms?", a: "Yes. Where a printed copy is still required, the system generates it in your format." },
    ],
    related: ["digital-transformation", "ai-solutions", "custom-software-development"],
    example: { title: "Example: leave request form", rows: [["Request", "Dates and reason"], ["Approver", "Line manager, then HR"], ["Record", "Stored with the decision"]] },
  },
  {
    slug: "cloud-solutions",
    title: "Cloud solutions",
    short: "Hosting, migration and operations that keep your systems online and your costs predictable.",
    headline: "Infrastructure that keeps running when nobody is watching",
    intro:
      "We set up and run the infrastructure behind your software: hosting, backups, monitoring and deployments, with costs you can predict each month.",
    problems: [
      "The application runs on a single server with no backups.",
      "Deployments are manual and something breaks each time.",
      "The cloud bill grows and nobody knows why.",
      "Outages are found by customers before the team.",
    ],
    solutions: [
      { title: "Migration", text: "Moving from a local server or shared hosting to managed cloud, without downtime for users." },
      { title: "Automated deployments", text: "Every change tested and released the same way, with easy rollback." },
      { title: "Backups and recovery", text: "Scheduled backups and a recovery procedure that has been tested." },
      { title: "Monitoring and cost control", text: "Alerts before users notice, and a monthly view of spend." },
    ],
    deliverables: ["Architecture diagram", "Infrastructure as code", "CI/CD pipeline", "Backup and restore runbook", "Monitoring dashboards"],
    technologies: ["AWS", "Google Cloud", "Azure", "Docker", "Terraform", "GitHub Actions"],
    faqs: [
      { q: "Which cloud should we use?", a: "It depends on where your users are, your budget and existing contracts. We compare options before recommending one." },
      { q: "Can you take over an existing setup?", a: "Yes. We start with an audit of what is running and its risks." },
    ],
    related: ["security", "api-integration", "data-engineering"],
    example: { title: "Example: deployment pipeline", rows: [["Test", "Runs on every change"], ["Staging", "Checked by your team"], ["Production", "Released with rollback"]] },
  },
  {
    slug: "api-integration",
    title: "API development and integration",
    short: "Connecting your systems, payment providers and partners so data moves without re-typing.",
    headline: "Systems that pass data to each other on their own",
    intro:
      "Most businesses already own several systems. We build the APIs and connectors that let them share data reliably, with logs that show what moved and when.",
    problems: [
      "Data is exported from one system and imported into another by hand.",
      "Payment, SMS or courier services are not connected to your records.",
      "Partners ask for an API and you do not have one.",
      "An integration fails quietly and nobody knows until month end.",
    ],
    solutions: [
      { title: "Public and partner APIs", text: "Documented, versioned APIs with keys, limits and usage logs." },
      { title: "Third-party connections", text: "Payment gateways, SMS, email, couriers, ERPs and accounting software." },
      { title: "Sync jobs", text: "Scheduled and event-based syncs with retries and alerts on failure." },
      { title: "Integration monitoring", text: "A record of every message, so failures are found the same day." },
    ],
    deliverables: ["Integration map", "API specification (OpenAPI)", "Connectors and sync jobs", "Error handling and alerts", "Developer documentation"],
    technologies: ["REST", "GraphQL", "Webhooks", "Node.js", "Python", "OpenAPI"],
    faqs: [
      { q: "Can you connect to our old system?", a: "Usually yes, through its database, file exports or an existing API. We check this in discovery." },
      { q: "Do you work with local payment gateways?", a: "Yes. We integrate with the gateways and banks your business already uses." },
    ],
    related: ["custom-software-development", "cloud-solutions", "data-engineering"],
    example: { title: "Example: integration log", rows: [["Event", "Payment received"], ["Sent to", "Accounting system"], ["Result", "Delivered, or retried with alert"]] },
  },
  {
    slug: "data-engineering",
    title: "Data engineering",
    short: "Pipelines, warehouses and reports that give one trusted set of numbers.",
    headline: "One set of numbers everyone agrees on",
    intro:
      "When each department keeps its own figures, meetings turn into arguments about whose report is right. We build pipelines that collect data from your systems into one place and keep it correct.",
    problems: [
      "Monthly reports are assembled by hand in Excel.",
      "Sales and finance report different totals.",
      "Data is too messy to use for AI or forecasting.",
      "Dashboards exist but nobody trusts them.",
    ],
    solutions: [
      { title: "Data pipelines", text: "Scheduled loads from your systems with checks for missing or wrong data." },
      { title: "Data warehouse", text: "A single store designed for reporting, separate from your live systems." },
      { title: "Reporting", text: "Dashboards built on agreed definitions of each figure." },
      { title: "Data quality", text: "Rules and alerts that catch problems at the source." },
    ],
    deliverables: ["Source inventory", "Data model and definitions", "Pipelines with tests", "Dashboards", "Data quality report"],
    technologies: ["PostgreSQL", "BigQuery", "dbt", "Airflow", "Python", "Metabase"],
    faqs: [
      { q: "Do we need a data warehouse?", a: "Not always. For smaller volumes a reporting database next to your system is enough." },
      { q: "How fresh will the data be?", a: "From daily to every few minutes, depending on need and cost." },
    ],
    related: ["ai-solutions", "cloud-solutions", "digital-transformation"],
    example: { title: "Example: sales report", rows: [["Source", "Orders and invoices"], ["Check", "Totals match finance"], ["View", "By region and month"]] },
  },
  {
    slug: "security",
    title: "Security engineering",
    short: "Secure design, testing and fixes for the software and infrastructure you depend on.",
    headline: "Security built in from the first line of code",
    intro:
      "We design access control, data protection and logging into the systems we build, and we review and harden systems that already exist, using the OWASP Top 10 as a baseline.",
    problems: [
      "Staff share accounts and nobody knows who changed what.",
      "Customer data sits in a database with no access control or backups.",
      "The application has never been tested for common attacks.",
      "A client or regulator is asking for evidence of security practice.",
    ],
    solutions: [
      { title: "Security review", text: "Code and configuration review against OWASP guidance, with prioritised fixes." },
      { title: "Access control", text: "Roles, permissions, two-factor login and audit logs." },
      { title: "Hardening", text: "Security headers, secrets management, patching and backup encryption." },
      { title: "Secure development", text: "Dependency scanning and security tests in your release pipeline." },
    ],
    deliverables: ["Threat model", "Findings report with severity", "Fixes or fix guidance", "Access control design", "Security checklist for releases"],
    technologies: ["OWASP ASVS", "Dependency scanning", "Two-factor authentication", "Secrets managers", "WAF", "Audit logging"],
    faqs: [
      { q: "Do you do penetration testing?", a: "We do application security reviews and testing. For formal certification we work alongside an accredited tester." },
      { q: "Can you help with compliance?", a: "We implement the technical controls and produce evidence. Legal sign-off stays with your advisor." },
    ],
    related: ["cloud-solutions", "custom-software-development", "api-integration"],
    example: { title: "Example: audit log", rows: [["Who", "User and role"], ["What", "Record changed"], ["When", "Time and IP"]] },
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
