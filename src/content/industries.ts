export type Industry = {
  slug: string;
  title: string;
  short: string;
  overview: string;
  challenges: string[];
  solutions: { title: string; text: string }[];
  screen: { title: string; fields: string[] };
  considerations: string[];
  services: string[];
};

export const industries: Industry[] = [
  {
    slug: "healthcare",
    title: "Healthcare",
    short: "Patient records, appointments and billing for clinics, labs and hospitals.",
    overview:
      "Clinics and labs handle sensitive records under time pressure. Software has to be fast at the front desk, strict about who sees what, and reliable enough that staff stop keeping a paper backup.",
    challenges: [
      "Patient history spread across paper files and separate systems",
      "Long queues at registration and billing",
      "Lab results delivered by hand or phone",
      "No clear record of who viewed or changed a patient file",
    ],
    solutions: [
      { title: "Patient records", text: "One record per patient with visits, prescriptions, results and documents." },
      { title: "Appointments and queues", text: "Online booking, reminders by SMS and a live queue at reception." },
      { title: "Lab workflow", text: "Sample tracking from collection to report, with results sent securely to the patient." },
      { title: "Billing and panels", text: "Invoices, insurance and corporate panel billing in one place." },
    ],
    screen: { title: "Example interface: patient visit", fields: ["Patient and MR number", "Vitals and complaints", "Prescription", "Lab orders", "Follow-up date"] },
    considerations: ["Role-based access to medical records", "Full audit log of record access", "Encrypted backups and data retention rules"],
    services: ["custom-software-development", "mobile-app-development", "security"],
  },
  {
    slug: "finance-banking",
    title: "Finance and banking",
    short: "Loan origination, onboarding and back-office tools for lenders, microfinance and fintech.",
    overview:
      "Financial teams carry heavy documentation and strict controls. Good software shortens the time from application to decision while keeping every check recorded.",
    challenges: [
      "Applications collected on paper and re-entered",
      "Manual document checks slowing approvals",
      "Spreadsheets used for portfolio tracking",
      "Audit requests that take days to answer",
    ],
    solutions: [
      { title: "Loan origination", text: "Application, document collection, checks and approval in one flow." },
      { title: "Customer onboarding", text: "Digital forms with identity document capture and verification steps." },
      { title: "Collections", text: "Due lists, field visit apps and payment reconciliation." },
      { title: "Reporting", text: "Portfolio, risk and regulatory reports from one source." },
    ],
    screen: { title: "Example interface: loan application", fields: ["Applicant and CNIC", "Income documents", "Checks completed", "Credit officer notes", "Decision and limits"] },
    considerations: ["Maker-checker approvals", "Encryption of personal and financial data", "Integration with core banking and payment gateways"],
    services: ["custom-software-development", "api-integration", "security"],
  },
  {
    slug: "retail-ecommerce",
    title: "Retail and e-commerce",
    short: "Online stores, point of sale and stock systems that stay in sync.",
    overview:
      "Retailers sell across shops, websites and marketplaces. The hard part is keeping stock, prices and orders correct everywhere at once.",
    challenges: [
      "Stock counts that differ between shop and website",
      "Orders arriving from several channels into separate inboxes",
      "Manual price updates across branches",
      "No view of which products actually make money",
    ],
    solutions: [
      { title: "Online store", text: "A fast store connected to your stock, payments and couriers." },
      { title: "Point of sale", text: "Branch POS that works offline and syncs sales to head office." },
      { title: "Inventory", text: "Stock by location, transfers, reorder alerts and stock takes." },
      { title: "Order management", text: "All channels in one queue, from payment to delivery." },
    ],
    screen: { title: "Example interface: stock by branch", fields: ["Product and SKU", "Stock per branch", "Reorder level", "Transfers in progress", "Last sale"] },
    considerations: ["Offline operation in branches", "Courier and payment gateway integration", "Fast pages on mobile data"],
    services: ["web-development", "mobile-app-development", "api-integration"],
  },
  {
    slug: "manufacturing",
    title: "Manufacturing",
    short: "Production planning, shop floor tracking and quality records.",
    overview:
      "Factories need to know what is being made, with what material, and where every order stands. Much of this is still tracked on whiteboards and registers.",
    challenges: [
      "Production status known only on the floor",
      "Raw material shortages discovered too late",
      "Quality checks recorded on paper",
      "Machine downtime not measured",
    ],
    solutions: [
      { title: "Production planning", text: "Orders turned into job cards with materials and capacity checked." },
      { title: "Shop floor tracking", text: "Tablets at each stage to record start, finish and rejects." },
      { title: "Quality records", text: "Checklists per batch, with photos and sign-off." },
      { title: "Inventory of materials", text: "Consumption against plan and reorder alerts." },
    ],
    screen: { title: "Example interface: job card", fields: ["Order and product", "Stage and machine", "Quantity done and rejected", "Operator", "Quality sign-off"] },
    considerations: ["Rugged, simple screens for the floor", "Barcode and QR scanning", "Integration with ERP or accounting"],
    services: ["custom-software-development", "business-digitalization", "data-engineering"],
  },
  {
    slug: "logistics-supply-chain",
    title: "Logistics and supply chain",
    short: "Shipment tracking, warehouse management and driver apps.",
    overview:
      "Logistics runs on time. When customers have to call to find out where a shipment is, the system is missing a step.",
    challenges: [
      "Shipment status updated by phone calls",
      "Proof of delivery kept on paper",
      "Warehouse locations tracked in memory",
      "Billing delayed until paperwork returns",
    ],
    solutions: [
      { title: "Shipment tracking", text: "Status from booking to delivery, shared with customers by link or SMS." },
      { title: "Driver app", text: "Routes, stops, photos and signatures, working offline." },
      { title: "Warehouse management", text: "Receiving, put-away, picking and dispatch with barcode scanning." },
      { title: "Billing", text: "Invoices raised as soon as delivery is confirmed." },
    ],
    screen: { title: "Example interface: shipment", fields: ["Consignment number", "Origin and destination", "Current status and location", "Driver and vehicle", "Proof of delivery"] },
    considerations: ["Offline-first mobile apps", "GPS and map integration", "Customer notifications by SMS and WhatsApp"],
    services: ["mobile-app-development", "custom-software-development", "api-integration"],
  },
  {
    slug: "education",
    title: "Education",
    short: "Admissions, fees, attendance and parent communication for schools and institutes.",
    overview:
      "Schools juggle admissions, fee collection, attendance and results for hundreds of students, often with a small admin team.",
    challenges: [
      "Fee records kept in registers and receipt books",
      "Attendance taken on paper and never analysed",
      "Parents informed through scattered WhatsApp messages",
      "Result cards prepared by hand each term",
    ],
    solutions: [
      { title: "Admissions", text: "Online applications, document upload and test scheduling." },
      { title: "Fees", text: "Vouchers, online payment, reminders and defaulter lists." },
      { title: "Attendance and results", text: "Teacher app for attendance and marks, with report cards generated automatically." },
      { title: "Parent portal", text: "Notices, fee status and progress in one place." },
    ],
    screen: { title: "Example interface: student record", fields: ["Student and class", "Fee status", "Attendance this month", "Latest results", "Guardian contact"] },
    considerations: ["Simple screens for teachers", "Payment and bank integration", "Privacy of student data"],
    services: ["web-development", "mobile-app-development", "business-digitalization"],
  },
  {
    slug: "real-estate-proptech",
    title: "Real estate and PropTech",
    short: "Listings, bookings, installments and property management.",
    overview:
      "Developers and agencies manage inventory, buyers, installment plans and documents over many years. Errors in any of them are costly.",
    challenges: [
      "Unit availability tracked in spreadsheets",
      "Installment schedules calculated by hand",
      "Buyer documents stored in physical files",
      "Leads from portals and social media lost",
    ],
    solutions: [
      { title: "Inventory and booking", text: "Live availability by project, block and unit, with holds and bookings." },
      { title: "Installment management", text: "Payment plans, reminders, receipts and statements." },
      { title: "Lead management", text: "Leads from every channel in one pipeline for the sales team." },
      { title: "Buyer portal", text: "Statements, documents and construction updates for buyers." },
    ],
    screen: { title: "Example interface: unit booking", fields: ["Project, block and unit", "Buyer", "Payment plan", "Paid and due", "Documents"] },
    considerations: ["Long-term record keeping", "Accurate financial calculations", "Document security"],
    services: ["custom-software-development", "web-development", "data-engineering"],
  },
  {
    slug: "government-public-sector",
    title: "Government and public sector",
    short: "Citizen services, case management and records digitalization.",
    overview:
      "Public offices serve large numbers of people with limited staff. Digital services can cut queues, but they must be simple, accessible and well documented.",
    challenges: [
      "Applications submitted and tracked on paper",
      "Long queues for simple requests",
      "Records stored in physical archives",
      "Little visibility of pending cases",
    ],
    solutions: [
      { title: "Citizen services", text: "Online applications with status tracking by SMS." },
      { title: "Case management", text: "Cases assigned, escalated and closed with a full history." },
      { title: "Records digitalization", text: "Archives scanned, indexed and searchable." },
      { title: "Dashboards", text: "Pending, overdue and completed cases by office." },
    ],
    screen: { title: "Example interface: application tracking", fields: ["Application number", "Applicant", "Current desk", "Days pending", "Decision"] },
    considerations: ["Accessibility and Urdu language support", "Data hosting requirements", "Detailed audit trails"],
    services: ["business-digitalization", "digital-transformation", "security"],
  },
];

export const getIndustry = (slug: string) => industries.find((i) => i.slug === slug);
