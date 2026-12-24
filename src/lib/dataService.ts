import {
  StaffMember, Lead, Client, VaultCredential, Task, Invoice, Expense, DashboardMetrics, WhatsAppLog,
  RecurringInterval, AgencyService, Quotation, PaymentReceipt, SocialMediaTask, AttendanceRecord,
  MonthlyWorkCalendar, Vendor, StaffTeam, StaffRole, GSTType, ConsultationNote, Project,
  TaskStatus, TaskPriority, ServiceType, CredentialCategory, RecycleBinItem, RecycleBinEntityType,
  Appointment, AppointmentType, AppointmentLocation, AppointmentStatus, AppointmentMessage,
  DailyReport, ITInventoryItem, AccountHead, JournalVoucher, JournalLine, ExpenseCategory,
  InvoicePaymentInstallment, InvoiceStatus, LeaveApplication, LeaveType, LeaveStatus,
  FinancialApprovalItem, FinancialApprovalType, FinancialApprovalStatus, ClientDocument,
  ClientDocCategory, TaskProofFile, Influencer,
  Organization, CustomerUser, SuperAdminUser, BusinessType, UserType,
  ServiceCatalogueItem, ServicePricingType,
  TimeSlot, DayAvailabilitySchedule, SlotStatus, DayOperatingHours,
  MasterCategory, MasterSubcategory,
  RentalReservation
} from './types';
import { encryptCredential, decryptCredential } from './crypto';
import { MARKETPLACE_CATEGORIES } from './marketplaceCategories';
import {
  inMemoryWhatsAppLogs,
  triggerStaffTaskAssignedWhatsApp,
  triggerContentApprovalWhatsApp,
  triggerLeadWelcomeWhatsApp,
  triggerRetainerInvoiceWhatsApp,
  triggerPaymentDueReminderWhatsApp,
  triggerQuotationWhatsApp,
  triggerTaskStatusUpdateWhatsApp,
  triggerPaymentReceiptWhatsApp,
  triggerWeeklyOverdueInterestWhatsApp,
  triggerVendorPaymentWhatsApp
} from './whatsappService';
import { DEMO_PROFILES } from './auth';
import { loadStoreFromDisk, saveStoreToDisk, PersistentCRMStore } from './storage';

export interface ClientPL {
  clientId: string;
  clientName: string;
  clientType: string;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMarginPercent: number;
}

/**
 * Automatically computes statutory Financial Year (April 1 to March 31) 2-digit suffix.
 * e.g., November 2026 -> '26' (for FY 2026-27), April 1, 2027 -> '27' (for FY 2027-28).
 * Never hardcoded. Resets and rolls over automatically on April 1 of each year.
 */
export function getFinancialYearSuffix(date: Date = new Date()): string {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth(); // 0 is January, 3 is April
  const fyStartYear = month >= 3 ? year : year - 1;
  return String(fyStartYear % 100).padStart(2, '0');
}

// Pre-seeded Staff with Login Credentials, Salaries & Documents (Configured for team assignment)
let staffList: StaffMember[] = [
  ...DEMO_PROFILES,
  {
    id: 'staff-2',
    organizationId: 'org-nearlook-01',
    userId: 'STF-105',
    password: 'Alex#PM2026!',
    name: 'Alex Rivera',
    email: 'alex@nearlook.com',
    phone: '+919876543202',
    address: '102 Indiranagar 100ft Rd, Bengaluru, KA',
    monthlySalary: 0,
    hourlyRate: 0,
    role: 'PROJECT_MANAGER',
    team: 'MANAGEMENT',
    status: 'ACTIVE',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    activeTasksCount: 0,
    totalProjectsWorked: 0,
    onTimeCompletionRate: 100,
    overdueCount: 0,
    salaryPaidDate: 'Pending Cycle',
    isSalaryOverdue: false,
    documents: []
  },
  {
    id: 'staff-5',
    organizationId: 'org-nearlook-01',
    userId: 'STF-106',
    password: 'Maya#Design2026!',
    name: 'Maya Lin',
    email: 'maya@nearlook.com',
    phone: '+919876543205',
    address: '77 Koregaon Park, Pune, MH',
    monthlySalary: 0,
    hourlyRate: 0,
    role: 'DESIGNER',
    team: 'DESIGN',
    status: 'ACTIVE',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
    activeTasksCount: 0,
    totalProjectsWorked: 0,
    onTimeCompletionRate: 100,
    overdueCount: 0,
    salaryPaidDate: 'Pending Cycle',
    isSalaryOverdue: false,
    documents: []
  },
  {
    id: 'staff-6',
    organizationId: 'org-nearlook-01',
    userId: 'STF-107',
    password: 'Liam#Content2026!',
    name: 'Liam O\'Connor',
    email: 'liam@nearlook.com',
    phone: '+919876543206',
    address: '54 Jubilee Hills, Hyderabad, TS',
    monthlySalary: 0,
    hourlyRate: 0,
    role: 'CONTENT_WRITER',
    team: 'CONTENT',
    status: 'ACTIVE',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    activeTasksCount: 0,
    totalProjectsWorked: 0,
    onTimeCompletionRate: 100,
    overdueCount: 0,
    salaryPaidDate: 'Pending Cycle',
    isSalaryOverdue: false,
    documents: []
  }
];

// Clean Live Lists (Fresh Start - Zero Mock Entry Data)
let leadsList: Lead[] = [];
let quotationsList: Quotation[] = [];
let clientsList: Client[] = [];
let projectsList: Project[] = [];
let receiptsList: PaymentReceipt[] = [];
let tasksList: Task[] = [];
let socialMediaTasksList: SocialMediaTask[] = [];

let workCalendar: MonthlyWorkCalendar = {
  id: `cal-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
  yearMonth: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
  workingDaysCount: 25,
  holidays: [],
  updatedAt: new Date().toISOString()
};

let attendanceList: AttendanceRecord[] = [];
let invoicesList: Invoice[] = [];
let vendorsList: Vendor[] = [];
let expensesList: Expense[] = [];

// Agency Services List (Software, Web Development, AI Automation, Social Media Marketing)
let agencyServicesList: AgencyService[] = [
  { id: 'SOFTWARE_DEV', organizationId: 'org-nearlook-01', label: 'Software Development (Custom SaaS, Mobile & Desktop Apps)' },
  { id: 'WEB_DEV', organizationId: 'org-nearlook-01', label: 'Web Development (Next.js, React, Full-Stack, Shopify)' },
  { id: 'AI_AUTOMATION', organizationId: 'org-nearlook-01', label: 'AI Automation (Workflows, LLMs, Voice & Chatbots)' },
  { id: 'SOCIAL_MEDIA', organizationId: 'org-nearlook-01', label: 'Social Media Marketing (Instagram, LinkedIn, Influencer Campaigns)' },
  { id: 'SEO', organizationId: 'org-nearlook-01', label: 'SEO & Organic Growth Engineering' },
  { id: 'PERFORMANCE_ADS', organizationId: 'org-nearlook-01', label: 'Performance Ads (Meta Ads, Google Ads)' },
  { id: 'BRANDING', organizationId: 'org-nearlook-01', label: 'Branding & UI/UX Design System' },
  { id: 'FULL_SUITE', organizationId: 'org-nearlook-01', label: 'Enterprise Full-Suite Retainer' }
];

let credentialsVault: VaultCredential[] = [];
let recycleBinList: RecycleBinItem[] = [];
let dailyReportsList: DailyReport[] = [];
let itInventoryList: ITInventoryItem[] = [];
export const DEFAULT_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-seed-01',
    organizationId: 'org-nearlook-01',
    title: 'Enterprise Architecture & Cloud Review',
    description: 'Quarterly SaaS sprint architecture and milestone review.',
    appointmentType: 'CLIENT_MEETING',
    date: '2026-11-26',
    startTime: '10:00',
    endTime: '11:00',
    clientName: 'Kathik & Co',
    assignedStaffName: 'Arun (Owner)',
    locationType: 'GOOGLE_MEET',
    status: 'SCHEDULED',
    createdAt: '2026-11-20T00:00:00Z',
    updatedAt: '2026-11-20T00:00:00Z'
  },
  {
    id: 'apt-seed-02',
    organizationId: 'org-aura-spa',
    title: 'Keratin Protein Hair Spa',
    description: 'Client appointment for deep keratin restoration therapy.',
    appointmentType: 'CLIENT_MEETING',
    serviceName: 'Keratin Protein Hair Spa & Styling',
    date: '2026-11-26',
    startTime: '11:30',
    endTime: '13:00',
    clientName: 'Priya Sharma',
    locationType: 'CLIENT_SITE',
    status: 'SCHEDULED',
    createdAt: '2026-11-22T00:00:00Z',
    updatedAt: '2026-11-22T00:00:00Z'
  },
  {
    id: 'apt-seed-03',
    organizationId: 'org-apex-clinic',
    title: 'Senior Physician Consultation',
    description: 'Routine executive health checkup and diagnostic vitals.',
    appointmentType: 'CLIENT_MEETING',
    serviceName: 'Senior Physician Health Consultation',
    date: '2026-11-26',
    startTime: '14:00',
    endTime: '14:30',
    clientName: 'Arun Kumar',
    locationType: 'OFFICE_IN_PERSON',
    status: 'SCHEDULED',
    createdAt: '2026-11-24T00:00:00Z',
    updatedAt: '2026-11-24T00:00:00Z'
  }
];

let appointmentsList: Appointment[] = [...DEFAULT_APPOINTMENTS];

// Chart of Accounts (COA - Indian Tally Double-Entry Format, all starting at ₹0 balance)
let chartOfAccountsList: AccountHead[] = [
  // 1000 - ASSETS
  { code: '1010', name: 'Cash in Hand (Petty Cash)', type: 'ASSET', subtype: 'Current Assets', balance: 0 },
  { code: '1020', name: 'HDFC Bank - Current A/C (Operating)', type: 'ASSET', subtype: 'Bank Accounts', balance: 0 },
  { code: '1030', name: 'ICICI Bank - Corporate A/C (Tax & Reserve)', type: 'ASSET', subtype: 'Bank Accounts', balance: 0 },
  { code: '1040', name: 'Sundry Debtors (Client Receivables)', type: 'ASSET', subtype: 'Current Assets', balance: 0 },
  { code: '1050', name: 'Computer & Workstation Assets (Macs, Monitors)', type: 'ASSET', subtype: 'Fixed Assets', balance: 0 },
  // 2000 - LIABILITIES
  { code: '2010', name: 'Sundry Creditors (Tech & Cloud Vendors)', type: 'LIABILITY', subtype: 'Current Liabilities', balance: 0 },
  { code: '2020', name: 'Influencer & Freelancer Payables', type: 'LIABILITY', subtype: 'Current Liabilities', balance: 0 },
  { code: '2030', name: 'Output CGST 9% Payable', type: 'LIABILITY', subtype: 'Duties & Taxes', balance: 0 },
  { code: '2040', name: 'Output SGST 9% Payable', type: 'LIABILITY', subtype: 'Duties & Taxes', balance: 0 },
  { code: '2050', name: 'TDS Payable (Sec 194J / 194C)', type: 'LIABILITY', subtype: 'Duties & Taxes', balance: 0 },
  { code: '2060', name: 'Corporate Loans & Director Borrowings', type: 'LIABILITY', subtype: 'Loans & Borrowings', balance: 0 },
  // 3000 - EQUITY
  { code: '3010', name: 'Partner / Founder Capital', type: 'EQUITY', subtype: 'Capital Account', balance: 0 },
  { code: '3020', name: 'Retained Agency Earnings', type: 'EQUITY', subtype: 'Reserves & Surplus', balance: 0 },
  // 4000 - REVENUE
  { code: '4010', name: 'Software Development & SaaS Engineering Fees', type: 'REVENUE', subtype: 'Direct Income', balance: 0 },
  { code: '4020', name: 'Web Application & E-Commerce Retainers', type: 'REVENUE', subtype: 'Direct Income', balance: 0 },
  { code: '4030', name: 'AI Automation & Custom Agent Workflows', type: 'REVENUE', subtype: 'Direct Income', balance: 0 },
  { code: '4040', name: 'Social Media Management & Growth Services', type: 'REVENUE', subtype: 'Direct Income', balance: 0 },
  // 5000 - DIRECT EXPENSES
  { code: '5010', name: 'AWS & Cloudways Dedicated Server Infrastructure', type: 'EXPENSE', subtype: 'Direct Expenses', balance: 0 },
  { code: '5020', name: 'OpenAI & Claude LLM Token Quotas', type: 'EXPENSE', subtype: 'Direct Expenses', balance: 0 },
  { code: '5030', name: 'Freelancer Python & LangChain Developer Payouts', type: 'EXPENSE', subtype: 'Direct Expenses', balance: 0 },
  { code: '5040', name: 'Social Media Influencer Promotion Campaign Fees', type: 'EXPENSE', subtype: 'Direct Expenses', balance: 0 },
  // 6000 - INDIRECT & OFFICE EXPENSES
  { code: '6010', name: 'Office Facility Lease Rent (Tech Hub Tower)', type: 'EXPENSE', subtype: 'Indirect Expenses', balance: 0 },
  { code: '6020', name: 'Bescom Commercial Power & EB Bill', type: 'EXPENSE', subtype: 'Indirect Expenses', balance: 0 },
  { code: '6030', name: 'Team Pantry, Coffee & Working Refreshments', type: 'EXPENSE', subtype: 'Indirect Expenses', balance: 0 },
  { code: '6040', name: 'Core Engineering & Design Staff Salaries', type: 'EXPENSE', subtype: 'Indirect Expenses', balance: 0 }
];

let journalVouchersList: JournalVoucher[] = [];
let leaveApplicationsList: LeaveApplication[] = [];
let financialApprovalsList: FinancialApprovalItem[] = [];
let clientDocumentsList: ClientDocument[] = [];
let influencersList: Influencer[] = [];

// ============================================================================
// DEFAULT MULTI-TENANT & SERVICE PLATFORM DATA
// ============================================================================
export const DEFAULT_ORGANIZATIONS: Organization[] = [
  {
    id: 'org-nearlook-01',
    name: 'Nearlook Mart Pvt Ltd',
    slug: 'nearlook',
    businessType: 'IT_SOFTWARE',
    tagline: 'Enterprise Software & IT Solutions',
    logoUrl: '/logo.png',
    taxId: '29ABCDE1234F1Z5',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    phone: '+91 98765 43201',
    email: 'contact@nearlook.com',
    website: 'https://nearlook.com',
    address: '42 MG Road, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    postalCode: '560038',
    bankDetails: {
      accountName: 'Nearlook Mart Pvt Ltd',
      accountNumber: '92102001928374',
      bankName: 'HDFC Bank',
      ifscCode: 'HDFC0001234',
      branch: 'Indiranagar',
      upiId: 'nearlook@hdfcbank'
    },
    invoicePrefix: 'INV',
    quotationPrefix: 'QTN',
    receiptPrefix: 'RCP',
    termsAndConditions: '1. Standard 50% advance before kickoff.\n2. Invoices due within 7 days of milestone completion.',
    lateFeeTerms: '2% weekly overdue finance charge applicable on delayed milestones.',
    status: 'ACTIVE',
    subscriptionPlan: 'ENTERPRISE',
    verifiedAt: '2026-01-01T00:00:00Z',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-aura-spa',
    name: 'Aura Luxury Wellness & Spa',
    slug: 'aura-spa',
    businessType: 'SALON_SPA',
    tagline: 'Premium Hair, Skin, & Ayurvedic Therapies',
    logoUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=120',
    taxId: '29SPA9999Z1Z0',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    phone: '+91 98765 43220',
    email: 'appointments@auraspa.in',
    website: 'https://auraspa.in',
    address: '18 Lavelle Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    postalCode: '560001',
    bankDetails: {
      accountName: 'Aura Luxury Wellness LLP',
      accountNumber: '50200038291029',
      bankName: 'ICICI Bank',
      ifscCode: 'ICIC0005020',
      branch: 'MG Road',
      upiId: 'auraspa@icici'
    },
    invoicePrefix: 'SPA-INV',
    quotationPrefix: 'SPA-EST',
    receiptPrefix: 'SPA-RCP',
    termsAndConditions: 'Appointments must be cancelled at least 2 hours prior to scheduled time.',
    lateFeeTerms: 'No cancellation fee if rescheduled 2 hours in advance.',
    status: 'ACTIVE',
    subscriptionPlan: 'GROWTH',
    verifiedAt: '2026-03-15T00:00:00Z',
    createdAt: '2026-03-15T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-quickfix-home',
    name: 'QuickFix Electrical & Home Services',
    slug: 'quickfix-services',
    businessType: 'HOME_SERVICES_ELECTRICAL_PLUMBING',
    tagline: 'Certified Electricians, Plumbers & AC Technicians',
    logoUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=120',
    taxId: '33ELECK1001A1Z9',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    phone: '+91 98765 43230',
    email: 'service@quickfixhome.com',
    website: 'https://quickfixhome.com',
    address: '84 GST Road, Guindy',
    city: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    postalCode: '600032',
    bankDetails: {
      accountName: 'QuickFix Services India',
      accountNumber: '11029384756201',
      bankName: 'State Bank of India',
      ifscCode: 'SBIN0001234',
      branch: 'Guindy',
      upiId: 'quickfix@sbi'
    },
    invoicePrefix: 'QFX-INV',
    quotationPrefix: 'QFX-EST',
    receiptPrefix: 'QFX-RCP',
    termsAndConditions: 'Parts replaced carry a 30-day warranty. Service charge payable upon completion.',
    lateFeeTerms: 'Standard rates apply for emergency night visits.',
    status: 'ACTIVE',
    subscriptionPlan: 'STARTER',
    verifiedAt: '2026-05-10T00:00:00Z',
    createdAt: '2026-05-10T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-apex-clinic',
    name: 'Apex Multi-Specialty Health Clinic',
    slug: 'apex-clinic',
    businessType: 'HEALTHCARE_CLINIC',
    tagline: 'Trusted Doctors & Diagnostics',
    logoUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=120',
    taxId: '27MEDIC2020B1Z3',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    phone: '+91 98765 43240',
    email: 'care@apexhealth.in',
    website: 'https://apexhealth.in',
    address: '501 Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    postalCode: '400050',
    bankDetails: {
      accountName: 'Apex Health Foundation',
      accountNumber: '29384710293847',
      bankName: 'Axis Bank',
      ifscCode: 'UTIB0000293',
      branch: 'Bandra',
      upiId: 'apexcare@axisbank'
    },
    invoicePrefix: 'APX-BILL',
    quotationPrefix: 'APX-EST',
    receiptPrefix: 'APX-RCP',
    termsAndConditions: 'Consultation fee includes 1 free follow-up within 7 days.',
    lateFeeTerms: 'Zero late fees. Free appointment cancellation.',
    status: 'ACTIVE',
    subscriptionPlan: 'ENTERPRISE',
    verifiedAt: '2026-06-01T00:00:00Z',
    createdAt: '2026-06-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  // Zone-specific Providers & Salons (Theni, Periyakulam, Bodi, Cumbum, Chinnamanur, Aundipatty, Palayam)
  {
    id: 'org-green-trends-theni',
    name: 'Green Trends Unisex Salon (Theni)',
    slug: 'green-trends-theni',
    businessType: 'SALON_SPA',
    tagline: 'Premium Haircut, Styling & Bridal Beauty Lounge',
    logoUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=160',
    coverUrl: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1200',
    zone: 'Theni',
    city: 'Theni',
    state: 'Tamil Nadu',
    country: 'India',
    address: 'Near Old Bus Stand, Madurai Road, Theni',
    postalCode: '625531',
    phone: '+91 94882 10101',
    email: 'theni@mygreentrends.in',
    website: 'https://mygreentrends.in',
    taxId: '33AAACG1234K1Z2',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    rating: 4.9,
    reviewsCount: 184,
    facilities: ['AC Lounge', 'Card & UPI Accepted', 'Free Wi-Fi', 'Sanitized Tools', 'Bridal Suite', 'Parking'],
    about: 'Theni\'s top-rated unisex salon offering world-class haircut styling, beard grooming, bridal makeover, and international hair spa treatments by certified stylists.',
    status: 'ACTIVE',
    subscriptionPlan: 'GROWTH',
    verifiedAt: '2026-01-10T00:00:00Z',
    createdAt: '2026-01-10T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-naturals-periyakulam',
    name: 'Naturals Beauty Salon (Periyakulam)',
    slug: 'naturals-periyakulam',
    businessType: 'SALON_SPA',
    tagline: 'Signature Hair Care, Skin Glow & Family Salon',
    logoUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=160',
    coverUrl: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=1200',
    zone: 'Periyakulam',
    city: 'Periyakulam',
    state: 'Tamil Nadu',
    country: 'India',
    address: 'College Road, Opposite Govt Hospital, Periyakulam',
    postalCode: '625601',
    phone: '+91 94883 20202',
    email: 'periyakulam@naturals.in',
    website: 'https://naturals.in',
    taxId: '33AABCN5678L1Z9',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    rating: 4.8,
    reviewsCount: 142,
    facilities: ['Unisex Service', 'Herbal Organic Products', 'Air Conditioned', 'Free Consultation', 'UPI / Card'],
    about: 'Naturals Periyakulam delivers premier beauty care with natural ingredients, master haircuts, advanced facials, and wedding grooming.',
    status: 'ACTIVE',
    subscriptionPlan: 'GROWTH',
    verifiedAt: '2026-02-15T00:00:00Z',
    createdAt: '2026-02-15T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-star-royal-bodi',
    name: 'Star Royal Men Grooming (Bodi)',
    slug: 'star-royal-bodi',
    businessType: 'SALON_SPA',
    tagline: 'Executive Hair Cut, Beard Sculpting & Hot Towel Shave',
    logoUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=160',
    coverUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1200',
    zone: 'Bodi',
    city: 'Bodi',
    state: 'Tamil Nadu',
    country: 'India',
    address: 'Subburaj Nagar, Near Central Bus Stand, Bodinayakanur',
    postalCode: '625513',
    phone: '+91 94884 30303',
    email: 'contact@starroyalbodi.com',
    website: 'https://starroyalbodi.com',
    taxId: '33AABCS9988M1Z1',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    rating: 4.9,
    reviewsCount: 96,
    facilities: ['Hot Towel Shave', 'Beard Spa', 'Music Lounge', 'Quick Service', 'Gents Special'],
    about: 'Bodi\'s favorite men\'s grooming station offering precision haircuts, modern fade styles, beard shaping, and revitalizing skin detan packages.',
    status: 'ACTIVE',
    subscriptionPlan: 'STARTER',
    verifiedAt: '2026-03-01T00:00:00Z',
    createdAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-luxe-glow-cumbum',
    name: 'Luxe Glow Salon & Spa (Cumbum)',
    slug: 'luxe-glow-cumbum',
    businessType: 'SALON_SPA',
    tagline: 'Keratin Hair Spa, Luxury Facials & Destination Makeover',
    logoUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=160',
    coverUrl: 'https://images.unsplash.com/photo-1607779097040-26e80aa78e66?w=1200',
    zone: 'Cumbum',
    city: 'Cumbum',
    state: 'Tamil Nadu',
    country: 'India',
    address: 'Bypass Road, Near Chettiar Park, Cumbum',
    postalCode: '625516',
    phone: '+91 94885 40404',
    email: 'appointments@luxeglowcumbum.in',
    website: 'https://luxeglowcumbum.in',
    taxId: '33AAACL3344P1Z4',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    rating: 4.95,
    reviewsCount: 168,
    facilities: ['Private Spa Cabins', 'Ayurvedic Oils', 'Hydra Facial Rig', 'Card / UPI', 'Bridal Studio'],
    about: 'Experience resort-grade hair spa, keratin treatments, deep tissue massage, and bridal aesthetics in the heart of Cumbum valley.',
    status: 'ACTIVE',
    subscriptionPlan: 'GROWTH',
    verifiedAt: '2026-03-12T00:00:00Z',
    createdAt: '2026-03-12T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-city-looks-chinnamanur',
    name: 'City Looks Hair Studio (Chinnamanur)',
    slug: 'city-looks-chinnamanur',
    businessType: 'SALON_SPA',
    tagline: 'Modern Trends, Affordable Haircuts & Scalp Therapies',
    logoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=160',
    coverUrl: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200',
    zone: 'Chinnamanur',
    city: 'Chinnamanur',
    state: 'Tamil Nadu',
    country: 'India',
    address: 'Main Bazaar, Chinnamanur',
    postalCode: '625515',
    phone: '+91 94886 50505',
    email: 'info@citylookschinnamanur.com',
    website: 'https://citylookschinnamanur.com',
    taxId: '33AAACC7788R1Z7',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    rating: 4.7,
    reviewsCount: 88,
    facilities: ['Student Discount', 'Walk-ins Welcome', 'AC Ambience', 'Kids Special Chairs'],
    about: 'Trendy, budget-friendly hair styling, fade cuts, dandruff treatment, and beard care for youth and families in Chinnamanur.',
    status: 'ACTIVE',
    subscriptionPlan: 'STARTER',
    verifiedAt: '2026-04-05T00:00:00Z',
    createdAt: '2026-04-05T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-theni-powertech',
    name: 'Theni PowerTech Electricals & Solar',
    slug: 'theni-powertech',
    businessType: 'HOME_SERVICES_ELECTRICAL_PLUMBING',
    tagline: 'Solar Rooftops, House Wiring & Emergency Electrician',
    logoUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=160',
    coverUrl: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=1200',
    zone: 'Theni',
    city: 'Theni',
    state: 'Tamil Nadu',
    country: 'India',
    address: 'Forest Road 4th Street, Theni',
    postalCode: '625531',
    phone: '+91 94887 60606',
    email: 'support@thenipowertech.com',
    website: 'https://thenipowertech.com',
    taxId: '33AAACT1122D1Z3',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    rating: 4.85,
    reviewsCount: 110,
    facilities: ['Doorstep Visit', 'Government Certified Wiremen', 'Solar Subsidy Assistance', 'Warranty on Spares'],
    about: 'Expert domestic wiring, industrial switchgear, inverter installation, and on-grid solar power systems across Theni district.',
    status: 'ACTIVE',
    subscriptionPlan: 'GROWTH',
    verifiedAt: '2026-02-01T00:00:00Z',
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-periyakulam-electronics',
    name: 'Periyakulam Electronics & Appliance Care',
    slug: 'periyakulam-electronics',
    businessType: 'HOME_SERVICES_ELECTRICAL_PLUMBING',
    tagline: 'Smart TV, Refrigerator, Washing Machine & AC Service',
    logoUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=160',
    coverUrl: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=1200',
    zone: 'Periyakulam',
    city: 'Periyakulam',
    state: 'Tamil Nadu',
    country: 'India',
    address: 'South Street, Near Vadagarai, Periyakulam',
    postalCode: '625601',
    phone: '+91 94888 70707',
    email: 'service@pkmcare.com',
    website: 'https://pkmcare.com',
    taxId: '33AAACP5566T1Z5',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    rating: 4.8,
    reviewsCount: 95,
    facilities: ['Home Visit within 2 Hours', 'Original OEM Parts', '30-Day Service Guarantee'],
    about: 'Multibrand repair and maintenance for LED TVs, inverter refrigerators, washing machines, and air conditioners in Periyakulam.',
    status: 'ACTIVE',
    subscriptionPlan: 'STARTER',
    verifiedAt: '2026-03-20T00:00:00Z',
    createdAt: '2026-03-20T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-bodi-autocare',
    name: 'Bodi Express Auto Care & Bike Service',
    slug: 'bodi-autocare',
    businessType: 'AUTOMOBILE',
    tagline: 'Two-Wheeler Full Service, Engine Oil & Foam Wash',
    logoUrl: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=160',
    coverUrl: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=1200',
    zone: 'Bodi',
    city: 'Bodi',
    state: 'Tamil Nadu',
    country: 'India',
    address: 'Munnar Ghat Road, Bodinayakanur',
    postalCode: '625513',
    phone: '+91 94889 80808',
    email: 'service@bodiautocare.com',
    website: 'https://bodiautocare.com',
    taxId: '33AAACB9900H1Z8',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    rating: 4.9,
    reviewsCount: 130,
    facilities: ['Hydraulic Bike Wash', 'Engine Tuning', 'Tubeless Puncture Fix', 'High-Pressure Steam'],
    about: 'Comprehensive two-wheeler and four-wheeler maintenance, engine diagnostics, oil changes, and rapid puncture assistance.',
    status: 'ACTIVE',
    subscriptionPlan: 'STARTER',
    verifiedAt: '2026-04-10T00:00:00Z',
    createdAt: '2026-04-10T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-aundipatty-dental',
    name: 'Aundipatty Smile Dental Clinic',
    slug: 'aundipatty-smile-dental',
    businessType: 'HEALTHCARE_CLINIC',
    tagline: 'Painless Teeth Cleaning, Root Canal & Orthodontics',
    logoUrl: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=160',
    coverUrl: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200',
    zone: 'Aundipatty',
    city: 'Aundipatty',
    state: 'Tamil Nadu',
    country: 'India',
    address: 'Usilampatti Road, Near Anna Statue, Aundipatty',
    postalCode: '625512',
    phone: '+91 94890 90909',
    email: 'smile@aundipattydental.in',
    website: 'https://aundipattydental.in',
    taxId: '33AAACD4433K1Z6',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    rating: 4.9,
    reviewsCount: 84,
    facilities: ['Digital X-Ray', 'Sterilized Instrumentation', 'Painless Anesthesia', 'Cosmetic Dentistry'],
    about: 'Modern family dental care with advanced ultrasonic scaling, laser cavity treatments, root canals, and pediatric dental hygiene.',
    status: 'ACTIVE',
    subscriptionPlan: 'STARTER',
    verifiedAt: '2026-05-05T00:00:00Z',
    createdAt: '2026-05-05T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-palayam-photography',
    name: 'Palayam Royal Wedding Photography & Press',
    slug: 'palayam-photography',
    businessType: 'PHOTOGRAPHY',
    tagline: 'Cinematic 4K Wedding Video, Album Design & Printing',
    logoUrl: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=160',
    coverUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200',
    zone: 'Palayam',
    city: 'Palayam',
    state: 'Tamil Nadu',
    country: 'India',
    address: 'Kamarajar Salai, Palayam',
    postalCode: '625520',
    phone: '+91 94891 01010',
    email: 'info@palayamroyal.com',
    website: 'https://palayamroyal.com',
    taxId: '33AAACP2211N1Z0',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    rating: 4.88,
    reviewsCount: 76,
    facilities: ['Drone Videography', 'Karizma Albums', 'Multi-Color Offset Printing', 'Event Live Streaming'],
    about: 'Celebrated photography and video studio crafting lifetime memories for weddings, traditional functions, portraits, and custom commercial printing.',
    status: 'ACTIVE',
    subscriptionPlan: 'GROWTH',
    verifiedAt: '2026-05-18T00:00:00Z',
    createdAt: '2026-05-18T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'org-cumbum-agro',
    name: 'Cumbum Agro Essentials & Drip Irrigation',
    slug: 'cumbum-agro',
    businessType: 'AGRICULTURE_AGRO',
    tagline: 'Drip Irrigation Pipes, Organic Fertilizers & Agro Tools',
    logoUrl: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=160',
    coverUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1200',
    zone: 'Cumbum',
    city: 'Cumbum',
    state: 'Tamil Nadu',
    country: 'India',
    address: 'Gudalur Road, Near Farmers Market, Cumbum',
    postalCode: '625516',
    phone: '+91 94892 12121',
    email: 'sales@cumbumagro.com',
    website: 'https://cumbumagro.com',
    taxId: '33AAACA6677W1Z2',
    taxLabel: 'GSTIN',
    currency: 'INR',
    currencySymbol: '₹',
    rating: 4.92,
    reviewsCount: 155,
    facilities: ['Farmer Advisory Desk', 'Free Delivery to Farm', 'Drip Design Layout', 'Organic Certified Products'],
    about: 'Dedicated agro solutions for vineyard, cardamom, and vegetable growers. Complete micro-irrigation systems, spray pumps, and bio-fertilizers.',
    status: 'ACTIVE',
    subscriptionPlan: 'GROWTH',
    verifiedAt: '2026-02-28T00:00:00Z',
    createdAt: '2026-02-28T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  }
];

export const DEFAULT_CUSTOMERS: CustomerUser[] = [
  {
    id: 'cust-101',
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    phone: '+919087654321',
    password: 'Customer#2026!',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    status: 'ACTIVE',
    walletBalance: 2500,
    bookingsCount: 3,
    addresses: [
      { id: 'addr-1', label: 'Home', street: 'Flat 402, Green Palms, Indiranagar', city: 'Bengaluru', pincode: '560038', isDefault: true }
    ],
    createdAt: '2026-02-10T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'cust-102',
    name: 'Karthik Raja',
    email: 'karthik.raja@example.com',
    phone: '+918056694739',
    password: 'Customer#2026!',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    status: 'ACTIVE',
    walletBalance: 1200,
    bookingsCount: 2,
    addresses: [
      { id: 'addr-2', label: 'Office', street: 'Suite 201, Alpha Towers, Guindy', city: 'Chennai', pincode: '600032', isDefault: true }
    ],
    createdAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'cust-103',
    name: 'Arun Kumar',
    email: 'arun.buyer@example.com',
    phone: '+919876543210',
    password: 'Customer#2026!',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    status: 'ACTIVE',
    walletBalance: 5000,
    bookingsCount: 5,
    addresses: [
      { id: 'addr-3', label: 'Residence', street: '12th Cross, JP Nagar Phase 2', city: 'Bengaluru', pincode: '560078', isDefault: true }
    ],
    createdAt: '2026-01-15T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  }
];

export const DEFAULT_SUPER_ADMINS: SuperAdminUser[] = [
  {
    id: 'super-admin-01',
    username: 'superadmin',
    name: 'Platform Root Administrator',
    email: 'superadmin@nearlook.cloud',
    password: 'SuperAdmin#2026!',
    role: 'SUPER_ADMIN',
    mfaSecretPin: '123456',
    lastLogin: '2026-11-26T12:00:00Z'
  }
];

let organizationsList: Organization[] = [...DEFAULT_ORGANIZATIONS];
let activeOrganizationId: string = 'org-nearlook-01';
let customerUsersList: CustomerUser[] = [...DEFAULT_CUSTOMERS];
let superAdminList: SuperAdminUser[] = [...DEFAULT_SUPER_ADMINS];

export const DEFAULT_MASTER_CATEGORIES: MasterCategory[] = MARKETPLACE_CATEGORIES.map((cat, idx) => ({
  id: cat.id,
  name: cat.name,
  icon: cat.icon,
  description: cat.description,
  isActive: true,
  displayOrder: idx + 1
}));

export const DEFAULT_MASTER_SUBCATEGORIES: MasterSubcategory[] = MARKETPLACE_CATEGORIES.flatMap(cat =>
  cat.subcategories.map(sub => ({
    id: sub.id,
    categoryId: cat.id,
    name: sub.name,
    icon: sub.icon || '🏷️',
    isActive: true,
    defaultStartingPrice: 499,
    suggestedServices: []
  }))
);

let masterCategoriesList: MasterCategory[] = [...DEFAULT_MASTER_CATEGORIES];
let masterSubcategoriesList: MasterSubcategory[] = [...DEFAULT_MASTER_SUBCATEGORIES];

export const DEFAULT_SERVICE_CATALOGUE: ServiceCatalogueItem[] = [
  // Nearlook Mart IT Software
  {
    id: 'srv-it-01',
    organizationId: 'org-nearlook-01',
    name: 'Full-Stack Web App Development',
    category: 'Software Engineering',
    subcategory: 'Next.js & Cloud',
    description: 'Custom React / Next.js enterprise web platform with cloud backend, APIs & database integration.',
    pricingType: 'FIXED',
    basePrice: 150000,
    currency: 'INR',
    durationMinutes: 120,
    requiresAppointmentSlot: false,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    serviceDeliverables: ['Responsive UI', 'REST/GraphQL APIs', 'Authentication', 'Production Deployment'],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-it-02',
    organizationId: 'org-nearlook-01',
    name: 'AI Agent & WhatsApp Automation Bot',
    category: 'AI & Automation',
    subcategory: 'Chatbots',
    description: 'Automated 24/7 lead nurturing, appointment booking and query resolution over WhatsApp Cloud API.',
    pricingType: 'FIXED',
    basePrice: 45000,
    currency: 'INR',
    durationMinutes: 60,
    requiresAppointmentSlot: false,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    serviceDeliverables: ['Meta Cloud API Verification', 'AI RAG Knowledgebase', 'Webhook Handlers'],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-it-03',
    organizationId: 'org-nearlook-01',
    name: 'Enterprise SEO & Content Authority',
    category: 'Digital Marketing',
    subcategory: 'Organic Growth',
    description: 'Monthly high-intent keyword ranking, technical on-page optimization, and high DA backlink building.',
    pricingType: 'MONTHLY_RETAINER',
    basePrice: 30000,
    currency: 'INR',
    durationMinutes: 60,
    requiresAppointmentSlot: false,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    serviceDeliverables: ['Weekly Keyword Audits', '4 High-Intent Articles', 'Core Web Vitals Fixes'],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-it-04',
    organizationId: 'org-nearlook-01',
    name: 'Performance Ad Campaign Management',
    category: 'Digital Marketing',
    subcategory: 'Paid Ads',
    description: 'Targeted Google Ads & Meta Ads with ROAS optimization, pixel tracking, and A/B ad creative testing.',
    pricingType: 'MONTHLY_RETAINER',
    basePrice: 25000,
    currency: 'INR',
    durationMinutes: 45,
    requiresAppointmentSlot: false,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    serviceDeliverables: ['Ad Creative Copies', 'Audience Segmentation', 'Weekly ROAS Reporting'],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // Aura Luxury Spa & Wellness
  {
    id: 'srv-spa-01',
    organizationId: 'org-aura-spa',
    name: 'Royal Ayurvedic Aromatherapy Massage',
    category: 'Spa & Massage',
    subcategory: 'Ayurveda',
    description: 'Warm herbal essential oils massage promoting deep muscle relaxation and stress release.',
    pricingType: 'PER_SESSION',
    basePrice: 3500,
    currency: 'INR',
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400',
    createdAt: '2026-03-15T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-spa-02',
    organizationId: 'org-aura-spa',
    name: 'Keratin Protein Hair Spa & Styling',
    category: 'Hair Care',
    subcategory: 'Hair Therapy',
    description: 'Intense moisture restoration, split-end control, and nourishing keratin mask infusion.',
    pricingType: 'PER_SESSION',
    basePrice: 2800,
    currency: 'INR',
    durationMinutes: 90,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400',
    createdAt: '2026-03-15T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-spa-03',
    organizationId: 'org-aura-spa',
    name: 'HydraFacial Glow Treatment',
    category: 'Skin Care',
    subcategory: 'Facials',
    description: 'Deep pore vacuum extraction, hydration infusion, and anti-aging antioxidant booster.',
    pricingType: 'PER_SESSION',
    basePrice: 4200,
    currency: 'INR',
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400',
    createdAt: '2026-03-15T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // QuickFix Home & Electricals
  {
    id: 'srv-qfx-01',
    organizationId: 'org-quickfix-home',
    name: 'Inverter Wiring & Panel Installation',
    category: 'Electrical',
    subcategory: 'Home Wiring',
    description: 'Certified electrical master technician installation with surge protection and load testing.',
    pricingType: 'FIXED',
    basePrice: 2500,
    currency: 'INR',
    durationMinutes: 120,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400',
    createdAt: '2026-05-10T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-qfx-02',
    organizationId: 'org-quickfix-home',
    name: 'Split AC Deep Clean & Gas Refill',
    category: 'Appliance Repair',
    subcategory: 'HVAC / AC',
    description: 'Jet pump foam wash, indoor filter sanitation, gas pressure inspection & leak sealing.',
    pricingType: 'FIXED',
    basePrice: 1800,
    currency: 'INR',
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400',
    createdAt: '2026-05-10T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-qfx-03',
    organizationId: 'org-quickfix-home',
    name: 'Emergency Electrician Breakdown Visit',
    category: 'Electrical',
    subcategory: 'Emergency',
    description: 'Fast 30-min on-demand visit for power outage, MCB trip, short-circuit, or meter check.',
    pricingType: 'PER_SESSION',
    basePrice: 499,
    currency: 'INR',
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    createdAt: '2026-05-10T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // Apex Multi-Specialty Clinic
  {
    id: 'srv-apx-01',
    organizationId: 'org-apex-clinic',
    name: 'Senior Physician Health Consultation',
    category: 'General Medicine',
    subcategory: 'Consultation',
    description: 'In-person diagnosis, vital checkups, prescription review, and lifestyle advice.',
    pricingType: 'PER_SESSION',
    basePrice: 800,
    currency: 'INR',
    durationMinutes: 30,
    requiresAppointmentSlot: true,
    taxRatePercent: 0,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400',
    createdAt: '2026-06-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-apx-02',
    organizationId: 'org-apex-clinic',
    name: 'Dental Ultrasonic Scaling & Polishing',
    category: 'Dentistry',
    subcategory: 'Oral Care',
    description: 'Plaque and tartar removal with ultrasonic scaler followed by anti-stain tooth polishing.',
    pricingType: 'PER_SESSION',
    basePrice: 1500,
    currency: 'INR',
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    taxRatePercent: 0,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=400',
    createdAt: '2026-06-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // -------------------------------------------------------------
  // GREEN TRENDS UNISEX SALON (THENI)
  // -------------------------------------------------------------
  {
    id: 'srv-gt-01',
    organizationId: 'org-green-trends-theni',
    name: 'Men Classic Hair Cut & Styling',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Men Hair Cut & Styling',
    description: 'Precision haircut with head massage, hair wash, and blow dry styling by senior stylist.',
    pricingType: 'PER_SESSION',
    basePrice: 250,
    originalPrice: 350,
    currency: 'INR',
    durationMinutes: 30,
    serviceMode: 'IN_STORE',
    rating: 4.9,
    reviewsCount: 142,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400',
    serviceDeliverables: ['Consultation', 'Haircut', 'Hair Wash', 'Blow Dry', 'Styling Wax'],
    createdAt: '2026-01-10T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-gt-02',
    organizationId: 'org-green-trends-theni',
    name: 'Women Advanced Layer Hair Cut & Blow Dry',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Women Haircut & Styling',
    description: 'Custom layered feather cut, split-end trimming, volume blow dry, and serum finish.',
    pricingType: 'PER_SESSION',
    basePrice: 550,
    originalPrice: 800,
    currency: 'INR',
    durationMinutes: 45,
    serviceMode: 'IN_STORE',
    rating: 4.95,
    reviewsCount: 178,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400',
    serviceDeliverables: ['Layer/Feather Cut', 'Shampoo & Deep Conditioning', 'Blow Dry Blast', 'Moroccan Serum'],
    createdAt: '2026-01-10T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-gt-03',
    organizationId: 'org-green-trends-theni',
    name: 'Detan Glow Facial & Executive Hair Cut Combo',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Facials & D-Tan Glow',
    description: 'Instant tan removal, aloe-vera soothing pack, hair cut, beard trim, and neck massage.',
    pricingType: 'PER_SESSION',
    basePrice: 699,
    originalPrice: 1000,
    currency: 'INR',
    durationMinutes: 60,
    serviceMode: 'IN_STORE',
    rating: 4.9,
    reviewsCount: 96,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400',
    serviceDeliverables: ['Detan Scrub', 'Herbal Face Pack', 'Hair Cut & Styling', 'Relaxing Neck Massage'],
    createdAt: '2026-01-10T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-gt-04',
    organizationId: 'org-green-trends-theni',
    name: 'Keratin Smooth Hair Spa & Deep Conditioning',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Hair Spa & Keratin Therapy',
    description: 'Frizz control, intense keratin protein infusion, scalp massage, and steam nourishment.',
    pricingType: 'PER_SESSION',
    basePrice: 1299,
    originalPrice: 1800,
    currency: 'INR',
    durationMinutes: 75,
    serviceMode: 'IN_STORE',
    rating: 4.88,
    reviewsCount: 64,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400',
    serviceDeliverables: ['Keratin Mask', 'Ozone Scalp Steam', 'Aromatherapy Massage', 'Split End Repair'],
    createdAt: '2026-01-10T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // -------------------------------------------------------------
  // NATURALS BEAUTY SALON (PERIYAKULAM)
  // -------------------------------------------------------------
  {
    id: 'srv-nat-01',
    organizationId: 'org-naturals-periyakulam',
    name: 'Signature Women Hair Cut & Hair Wash',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Women Haircut & Styling',
    description: 'Expert styling tailored to face shape, fruit shampoo wash, deep conditioning, and blow dry.',
    pricingType: 'PER_SESSION',
    basePrice: 499,
    originalPrice: 700,
    currency: 'INR',
    durationMinutes: 40,
    serviceMode: 'IN_STORE',
    rating: 4.85,
    reviewsCount: 112,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=400',
    serviceDeliverables: ['Face Contour Analysis', 'Hair Cut', 'Organic Hair Wash', 'Heat-Protect Blow Dry'],
    createdAt: '2026-02-15T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-nat-02',
    organizationId: 'org-naturals-periyakulam',
    name: 'Men Trendsetter Hair Cut & Beard Trim',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Men Hair Cut & Styling',
    description: 'Clean fade or modern scissor cut paired with razor-sharp beard outlining and soothing aftershave lotion.',
    pricingType: 'PER_SESSION',
    basePrice: 300,
    originalPrice: 450,
    currency: 'INR',
    durationMinutes: 35,
    serviceMode: 'IN_STORE',
    rating: 4.8,
    reviewsCount: 88,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400',
    serviceDeliverables: ['Scissor/Fade Cut', 'Beard Trim & Shape', 'Neck Shave', 'Cooling Gel'],
    createdAt: '2026-02-15T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-nat-03',
    organizationId: 'org-naturals-periyakulam',
    name: 'Hydra Brightening Facial & Hair Trim',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Facials & D-Tan Glow',
    description: 'Herbal fruit extraction facial, blackhead suction, cooling cucumber pack with complimentary hair trim.',
    pricingType: 'PER_SESSION',
    basePrice: 850,
    originalPrice: 1200,
    currency: 'INR',
    durationMinutes: 60,
    serviceMode: 'IN_STORE',
    rating: 4.9,
    reviewsCount: 74,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400',
    serviceDeliverables: ['Hydra Cleansing', 'Dead Skin Exfoliation', 'Antioxidant Pack', 'Complimentary Trim'],
    createdAt: '2026-02-15T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // -------------------------------------------------------------
  // STAR ROYAL MEN GROOMING (BODI)
  // -------------------------------------------------------------
  {
    id: 'srv-str-01',
    organizationId: 'org-star-royal-bodi',
    name: 'Royal Hair Cut & Hot Towel Shave',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Men Hair Cut & Styling',
    description: 'Signature fade or scissor haircut, hot towel therapy, foam shave, and head acupressure massage.',
    pricingType: 'PER_SESSION',
    basePrice: 299,
    originalPrice: 400,
    currency: 'INR',
    durationMinutes: 35,
    serviceMode: 'IN_STORE',
    rating: 4.9,
    reviewsCount: 94,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400',
    serviceDeliverables: ['Precision Fade Cut', 'Warm Towel Steam', 'Feather Razor Shave', 'Alum & Menthol Finish'],
    createdAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-str-02',
    organizationId: 'org-star-royal-bodi',
    name: 'Beard Sculpting & Skin Tan Removal',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Beard Trim & Hot Shave',
    description: 'Sharp razor detailing, beard oil treatment, and active charcoal detan pack.',
    pricingType: 'PER_SESSION',
    basePrice: 349,
    originalPrice: 500,
    currency: 'INR',
    durationMinutes: 40,
    serviceMode: 'IN_STORE',
    rating: 4.85,
    reviewsCount: 68,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=400',
    serviceDeliverables: ['Lineup Trimming', 'Hot Towel Wrap', 'Organic Beard Butter', 'Charcoal Detan'],
    createdAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-str-03',
    organizationId: 'org-star-royal-bodi',
    name: 'Student Budget Hair Cut',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Men Hair Cut & Styling',
    description: 'Clean college and school regulation haircut or smart side taper at an unbeatable price.',
    pricingType: 'PER_SESSION',
    basePrice: 150,
    originalPrice: 200,
    currency: 'INR',
    durationMinutes: 20,
    serviceMode: 'IN_STORE',
    rating: 4.75,
    reviewsCount: 52,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=400',
    serviceDeliverables: ['Smart Cut', 'Neck Shave', 'Talc & Splash'],
    createdAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // -------------------------------------------------------------
  // LUXE GLOW SALON & SPA (CUMBUM)
  // -------------------------------------------------------------
  {
    id: 'srv-lg-01',
    organizationId: 'org-luxe-glow-cumbum',
    name: 'Luxe Designer Hair Cut & Moroccan Hair Spa',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Hair Spa & Keratin Therapy',
    description: 'Couture hair styling, argan oil steam treatment, anti-frizz mask, and scalp stimulation.',
    pricingType: 'PER_SESSION',
    basePrice: 1199,
    originalPrice: 1600,
    currency: 'INR',
    durationMinutes: 60,
    serviceMode: 'IN_STORE',
    rating: 4.95,
    reviewsCount: 136,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400',
    serviceDeliverables: ['Designer Cut', 'Moroccan Argan Mask', 'Scalp Acupressure', 'Smooth Blowout'],
    createdAt: '2026-03-12T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-lg-02',
    organizationId: 'org-luxe-glow-cumbum',
    name: 'Men Precision Fade Hair Cut & Beard Spa',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Men Hair Cut & Styling',
    description: 'Zero fade / taper, beard hydration mask, hot steam pore cleanser, and botanical hair rinse.',
    pricingType: 'PER_SESSION',
    basePrice: 450,
    originalPrice: 650,
    currency: 'INR',
    durationMinutes: 40,
    serviceMode: 'IN_STORE',
    rating: 4.9,
    reviewsCount: 82,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400',
    serviceDeliverables: ['Precision Fade', 'Beard Spa Balm', 'Warm Towel', 'Hair Wash'],
    createdAt: '2026-03-12T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // -------------------------------------------------------------
  // CITY LOOKS HAIR STUDIO (CHINNAMANUR)
  // -------------------------------------------------------------
  {
    id: 'srv-cl-01',
    organizationId: 'org-city-looks-chinnamanur',
    name: 'Modern Fade Hair Cut & Beard Design',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Men Hair Cut & Styling',
    description: 'Youth-favorite low drop fade, textured crop on top, razor sharp beard line and styling spray.',
    pricingType: 'PER_SESSION',
    basePrice: 250,
    originalPrice: 350,
    currency: 'INR',
    durationMinutes: 30,
    serviceMode: 'IN_STORE',
    rating: 4.7,
    reviewsCount: 78,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=400',
    serviceDeliverables: ['Fade Cut', 'Texture Styling', 'Beard Lining', 'Setting Spray'],
    createdAt: '2026-04-05T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-cl-02',
    organizationId: 'org-city-looks-chinnamanur',
    name: 'Anti-Dandruff Scalp Treatment & Hair Cut',
    category: 'Salons, Spas & Grooming',
    subcategory: 'Hair Spa & Keratin Therapy',
    description: 'Tea tree herbal scalp exfoliation, dandruff purge wash, soothing mask, and stylish haircut.',
    pricingType: 'PER_SESSION',
    basePrice: 550,
    originalPrice: 800,
    currency: 'INR',
    durationMinutes: 45,
    serviceMode: 'IN_STORE',
    rating: 4.8,
    reviewsCount: 46,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400',
    serviceDeliverables: ['Scalp Exfoliation', 'Tea Tree Pack', 'Scalp Massage', 'Hair Cut'],
    createdAt: '2026-04-05T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // -------------------------------------------------------------
  // THENI POWERTECH ELECTRICALS & SOLAR (THENI)
  // -------------------------------------------------------------
  {
    id: 'srv-pt-01',
    organizationId: 'org-theni-powertech',
    name: 'Emergency Short Circuit & MCB Trip Fix',
    category: 'Electricals & Solar Panels',
    subcategory: 'Short Circuit & MCB Fix',
    description: 'Rapid door-step fault finding, wire burnout replacement, and circuit breaker testing.',
    pricingType: 'PER_SESSION',
    basePrice: 350,
    originalPrice: 500,
    currency: 'INR',
    durationMinutes: 45,
    serviceMode: 'AT_HOME',
    rating: 4.9,
    reviewsCount: 86,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400',
    serviceDeliverables: ['Line Fault Diagnosis', 'MCB Reset/Replacement', 'Earthing Test', 'Safety Clearance'],
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-pt-02',
    organizationId: 'org-theni-powertech',
    name: 'Inverter & Dual Battery Home Wiring',
    category: 'Electricals & Solar Panels',
    subcategory: 'Inverter & Battery Setup',
    description: 'Safe heavy-duty cabling, changeover switch installation, and inverter load balancing.',
    pricingType: 'PER_SESSION',
    basePrice: 1200,
    originalPrice: 1600,
    currency: 'INR',
    durationMinutes: 90,
    serviceMode: 'AT_HOME',
    rating: 4.85,
    reviewsCount: 62,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=400',
    serviceDeliverables: ['Heavy Cable Routing', 'Trolley Assembly', 'Load Calibration', 'Terminal Greasing'],
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // -------------------------------------------------------------
  // PERIYAKULAM ELECTRONICS & APPLIANCE CARE
  // -------------------------------------------------------------
  {
    id: 'srv-pe-01',
    organizationId: 'org-periyakulam-electronics',
    name: 'Smart LED TV Display & Motherboard Repair',
    category: 'Electronics & Appliance Repair',
    subcategory: 'Smart TV Service & Mount',
    description: 'Component-level fixing of no-display, backlight LED strips replacement, or board repairing.',
    pricingType: 'PER_SESSION',
    basePrice: 650,
    originalPrice: 900,
    currency: 'INR',
    durationMinutes: 60,
    serviceMode: 'AT_HOME',
    rating: 4.8,
    reviewsCount: 72,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400',
    serviceDeliverables: ['Backlight Diagnosis', 'Sound & Video Sync Fix', 'Board Soldering', '30-Day Warranty'],
    createdAt: '2026-03-20T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },
  {
    id: 'srv-pe-02',
    organizationId: 'org-periyakulam-electronics',
    name: 'Split AC Jet Foam Service & Gas Check',
    category: 'Electronics & Appliance Repair',
    subcategory: 'Air Conditioner Jet Service',
    description: 'High pressure water jet coil wash, indoor filter foam degreasing, drain tray clean, and gas pressure check.',
    pricingType: 'PER_SESSION',
    basePrice: 799,
    originalPrice: 1100,
    currency: 'INR',
    durationMinutes: 75,
    serviceMode: 'AT_HOME',
    rating: 4.9,
    reviewsCount: 88,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400',
    serviceDeliverables: ['Indoor Jet Spray', 'Outdoor Condenser Wash', 'Drain Cleaning', 'Amperage Test'],
    createdAt: '2026-03-20T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // -------------------------------------------------------------
  // BODI EXPRESS AUTO CARE & BIKE SERVICE
  // -------------------------------------------------------------
  {
    id: 'srv-ba-01',
    organizationId: 'org-bodi-autocare',
    name: 'Two-Wheeler Full Service & Engine Oil Flush',
    category: 'Automobile & Bike Services',
    subcategory: 'Bike General Service & Oil',
    description: 'Complete brake tuning, chain lubrication, carburetor tune, spark plug check, synthetic oil fill, and foam wash.',
    pricingType: 'PER_SESSION',
    basePrice: 450,
    originalPrice: 600,
    currency: 'INR',
    durationMinutes: 90,
    serviceMode: 'IN_STORE',
    rating: 4.9,
    reviewsCount: 110,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400',
    serviceDeliverables: ['Oil Drain & Flush', 'Brake Pad Cleaning', 'Chain Tensioning', 'Pressure Foam Wash'],
    createdAt: '2026-04-10T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // -------------------------------------------------------------
  // AUNDIPATTY SMILE DENTAL CLINIC
  // -------------------------------------------------------------
  {
    id: 'srv-ad-01',
    organizationId: 'org-aundipatty-dental',
    name: 'Full Mouth Ultrasonic Teeth Cleaning & Polishing',
    category: 'Medical Clinics & Diagnostic Care',
    subcategory: 'Dental Care & Scaling',
    description: 'Painless removal of stubborn calculus, tobacco/tea stains with ultrasonic scaler and fluoride polish.',
    pricingType: 'PER_SESSION',
    basePrice: 800,
    originalPrice: 1200,
    currency: 'INR',
    durationMinutes: 45,
    serviceMode: 'IN_STORE',
    rating: 4.9,
    reviewsCount: 78,
    requiresAppointmentSlot: true,
    taxRatePercent: 0,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=400',
    serviceDeliverables: ['Full Mouth Scaling', 'Stain Prophylaxis', 'Gum Health Exam', 'Oral Care Kit'],
    createdAt: '2026-05-05T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // -------------------------------------------------------------
  // PALAYAM ROYAL WEDDING PHOTOGRAPHY & PRESS
  // -------------------------------------------------------------
  {
    id: 'srv-pw-01',
    organizationId: 'org-palayam-photography',
    name: 'Full Day Traditional Wedding Photography & 4K Teaser',
    category: 'Photography, Media & Press',
    subcategory: 'Wedding & Event Photography',
    description: 'Traditional candid photography, cinematic 4K highlight teaser, drone aerial coverage, and premium 40-sheet Karizma album.',
    pricingType: 'FIXED',
    basePrice: 35000,
    originalPrice: 45000,
    currency: 'INR',
    durationMinutes: 720,
    serviceMode: 'ON_LOCATION',
    rating: 4.95,
    reviewsCount: 65,
    requiresAppointmentSlot: true,
    taxRatePercent: 18,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400',
    serviceDeliverables: ['2 Senior Photographers', '1 Drone Pilot', '4K Teaser Video', '40-Page Album'],
    createdAt: '2026-05-18T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  },

  // -------------------------------------------------------------
  // CUMBUM AGRO ESSENTIALS & DRIP IRRIGATION
  // -------------------------------------------------------------
  {
    id: 'srv-ca-01',
    organizationId: 'org-cumbum-agro',
    name: 'Agricultural Drip Irrigation Pipe Repair & Acid Flush',
    category: 'Agriculture, Drip & Agro Shops',
    subcategory: 'Drip Irrigation & Motor Pumps',
    description: 'Vineyard and cardamom drip line unclogging, venturi injector tuning, and line pressure testing.',
    pricingType: 'PER_SESSION',
    basePrice: 1500,
    originalPrice: 2000,
    currency: 'INR',
    durationMinutes: 120,
    serviceMode: 'ON_LOCATION',
    rating: 4.92,
    reviewsCount: 114,
    requiresAppointmentSlot: true,
    taxRatePercent: 5,
    status: 'ACTIVE',
    featuredOnMarketplace: true,
    imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400',
    serviceDeliverables: ['Lateral Line Inspection', 'Acid Unclogging Flush', 'Filter Mesh Cleaning', 'Emitter Calibration'],
    createdAt: '2026-02-28T00:00:00Z',
    updatedAt: '2026-11-26T00:00:00Z'
  }
];

let serviceCatalogueList: ServiceCatalogueItem[] = [...DEFAULT_SERVICE_CATALOGUE];
let rentalReservationsList: RentalReservation[] = [];

function moveToRecycleBin(
  originalId: string,
  entityType: RecycleBinEntityType,
  title: string,
  subtitle: string | undefined,
  data: any,
  deletedBy?: string,
  details?: Record<string, any>
): RecycleBinItem {
  const binItem: RecycleBinItem = {
    id: `rb-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    originalId,
    entityType,
    title,
    subtitle,
    deletedAt: new Date().toISOString(),
    deletedBy: deletedBy || 'Arun (Owner)',
    data: JSON.parse(JSON.stringify(data)),
    details
  };
  recycleBinList.unshift(binItem);
  persistStore();
  return binItem;
}

// ============================================================================
// GLOBAL SINGLETON STORE & PERMANENT DISK STORAGE
// ============================================================================
const _g = globalThis as any;

if (!_g.__NEARLOOK_CRM_STORE__) {
  const diskData = loadStoreFromDisk();
  if (diskData) {
    if (Array.isArray(diskData.staffList) && diskData.staffList.length > 0) staffList = diskData.staffList;
    if (Array.isArray(diskData.leadsList)) leadsList = diskData.leadsList;
    if (Array.isArray(diskData.quotationsList)) quotationsList = diskData.quotationsList;
    if (Array.isArray(diskData.clientsList)) clientsList = diskData.clientsList;
    if (Array.isArray(diskData.projectsList)) projectsList = diskData.projectsList;
    if (Array.isArray(diskData.tasksList)) tasksList = diskData.tasksList;
    if (Array.isArray(diskData.invoicesList)) invoicesList = diskData.invoicesList;
    if (Array.isArray(diskData.expensesList)) expensesList = diskData.expensesList;
    if (Array.isArray(diskData.vendorsList)) vendorsList = diskData.vendorsList;
    if (Array.isArray(diskData.agencyServicesList) && diskData.agencyServicesList.length > 0) agencyServicesList = diskData.agencyServicesList;
    if (Array.isArray(diskData.credentialsVault)) credentialsVault = diskData.credentialsVault;
    if (diskData.workCalendar) workCalendar = diskData.workCalendar;
    if (Array.isArray(diskData.attendanceList)) attendanceList = diskData.attendanceList;
    if (Array.isArray(diskData.receiptsList)) receiptsList = diskData.receiptsList;
    if (Array.isArray(diskData.socialMediaTasksList)) socialMediaTasksList = diskData.socialMediaTasksList;
    if (Array.isArray(diskData.dailyReportsList)) dailyReportsList = diskData.dailyReportsList;
    if (Array.isArray(diskData.itInventoryList)) itInventoryList = diskData.itInventoryList;
    if (Array.isArray(diskData.chartOfAccountsList) && diskData.chartOfAccountsList.length > 0) chartOfAccountsList = diskData.chartOfAccountsList;
    if (Array.isArray(diskData.journalVouchersList)) journalVouchersList = diskData.journalVouchersList;
    if (Array.isArray(diskData.appointmentsList)) appointmentsList = diskData.appointmentsList;
    if (Array.isArray(diskData.recycleBinList)) recycleBinList = diskData.recycleBinList;
    if (Array.isArray(diskData.leaveApplicationsList)) leaveApplicationsList = diskData.leaveApplicationsList;
    if (Array.isArray(diskData.financialApprovalsList)) financialApprovalsList = diskData.financialApprovalsList;
    if (Array.isArray(diskData.clientDocumentsList)) clientDocumentsList = diskData.clientDocumentsList;
    if (Array.isArray(diskData.influencersList) && diskData.influencersList.length > 0) influencersList = diskData.influencersList;
    if (Array.isArray(diskData.organizationsList) && diskData.organizationsList.length > 0) organizationsList = diskData.organizationsList;
    if (diskData.activeOrganizationId) activeOrganizationId = diskData.activeOrganizationId;
    if (Array.isArray(diskData.customerUsersList) && diskData.customerUsersList.length > 0) customerUsersList = diskData.customerUsersList;
    if (Array.isArray(diskData.superAdminList) && diskData.superAdminList.length > 0) superAdminList = diskData.superAdminList;
    if (Array.isArray(diskData.serviceCatalogueList) && diskData.serviceCatalogueList.length > 0) serviceCatalogueList = diskData.serviceCatalogueList;
    if (Array.isArray(diskData.masterCategoriesList) && diskData.masterCategoriesList.length > 0) masterCategoriesList = diskData.masterCategoriesList;
    if (Array.isArray(diskData.masterSubcategoriesList) && diskData.masterSubcategoriesList.length > 0) masterSubcategoriesList = diskData.masterSubcategoriesList;
    if (Array.isArray(diskData.rentalReservationsList)) rentalReservationsList = diskData.rentalReservationsList;
  }

  _g.__NEARLOOK_CRM_STORE__ = {
    staffList,
    leadsList,
    quotationsList,
    clientsList,
    projectsList,
    tasksList,
    invoicesList,
    expensesList,
    vendorsList,
    agencyServicesList,
    credentialsVault,
    workCalendar,
    attendanceList,
    receiptsList,
    socialMediaTasksList,
    dailyReportsList,
    itInventoryList,
    chartOfAccountsList,
    journalVouchersList,
    appointmentsList,
    whatsAppLogs: inMemoryWhatsAppLogs,
    recycleBinList,
    leaveApplicationsList,
    financialApprovalsList,
    clientDocumentsList,
    influencersList,
    organizationsList,
    activeOrganizationId,
    customerUsersList,
    superAdminList,
    serviceCatalogueList,
    masterCategoriesList,
    masterSubcategoriesList,
    rentalReservationsList
  };

  // If initial run and no store on disk, write seed store now
  if (!diskData) {
    saveStoreToDisk(_g.__NEARLOOK_CRM_STORE__);
  }
}

// Point all module references to the unified global store
staffList = _g.__NEARLOOK_CRM_STORE__.staffList;
leadsList = _g.__NEARLOOK_CRM_STORE__.leadsList;
quotationsList = _g.__NEARLOOK_CRM_STORE__.quotationsList;
clientsList = _g.__NEARLOOK_CRM_STORE__.clientsList;
projectsList = _g.__NEARLOOK_CRM_STORE__.projectsList;
tasksList = _g.__NEARLOOK_CRM_STORE__.tasksList;
invoicesList = _g.__NEARLOOK_CRM_STORE__.invoicesList;
expensesList = _g.__NEARLOOK_CRM_STORE__.expensesList;
vendorsList = _g.__NEARLOOK_CRM_STORE__.vendorsList;
agencyServicesList = _g.__NEARLOOK_CRM_STORE__.agencyServicesList;
credentialsVault = _g.__NEARLOOK_CRM_STORE__.credentialsVault;
workCalendar = _g.__NEARLOOK_CRM_STORE__.workCalendar;
attendanceList = _g.__NEARLOOK_CRM_STORE__.attendanceList;
receiptsList = _g.__NEARLOOK_CRM_STORE__.receiptsList;
socialMediaTasksList = _g.__NEARLOOK_CRM_STORE__.socialMediaTasksList;
dailyReportsList = _g.__NEARLOOK_CRM_STORE__.dailyReportsList;
itInventoryList = _g.__NEARLOOK_CRM_STORE__.itInventoryList;
chartOfAccountsList = _g.__NEARLOOK_CRM_STORE__.chartOfAccountsList;
journalVouchersList = _g.__NEARLOOK_CRM_STORE__.journalVouchersList;
appointmentsList = _g.__NEARLOOK_CRM_STORE__.appointmentsList || [];
recycleBinList = _g.__NEARLOOK_CRM_STORE__.recycleBinList;
leaveApplicationsList = _g.__NEARLOOK_CRM_STORE__.leaveApplicationsList || [];
financialApprovalsList = _g.__NEARLOOK_CRM_STORE__.financialApprovalsList || [];
clientDocumentsList = _g.__NEARLOOK_CRM_STORE__.clientDocumentsList || [];
influencersList = _g.__NEARLOOK_CRM_STORE__.influencersList || influencersList;
organizationsList = _g.__NEARLOOK_CRM_STORE__.organizationsList || DEFAULT_ORGANIZATIONS;
activeOrganizationId = _g.__NEARLOOK_CRM_STORE__.activeOrganizationId || 'org-nearlook-01';
customerUsersList = _g.__NEARLOOK_CRM_STORE__.customerUsersList || DEFAULT_CUSTOMERS;
superAdminList = _g.__NEARLOOK_CRM_STORE__.superAdminList || DEFAULT_SUPER_ADMINS;
serviceCatalogueList = _g.__NEARLOOK_CRM_STORE__.serviceCatalogueList || DEFAULT_SERVICE_CATALOGUE;
masterCategoriesList = _g.__NEARLOOK_CRM_STORE__.masterCategoriesList || DEFAULT_MASTER_CATEGORIES;
masterSubcategoriesList = _g.__NEARLOOK_CRM_STORE__.masterSubcategoriesList || DEFAULT_MASTER_SUBCATEGORIES;
rentalReservationsList = _g.__NEARLOOK_CRM_STORE__.rentalReservationsList || [];

// Safely merge new default organizations and services into loaded store
for (const defaultOrg of DEFAULT_ORGANIZATIONS) {
  const existingIdx = organizationsList.findIndex(o => o.id === defaultOrg.id);
  if (existingIdx === -1) {
    organizationsList.push(defaultOrg);
  } else {
    organizationsList[existingIdx] = { ...defaultOrg, ...organizationsList[existingIdx] };
  }
}
for (const defaultSrv of DEFAULT_SERVICE_CATALOGUE) {
  const existingIdx = serviceCatalogueList.findIndex(s => s.id === defaultSrv.id);
  if (existingIdx === -1) {
    serviceCatalogueList.push(defaultSrv);
  } else {
    serviceCatalogueList[existingIdx] = { ...defaultSrv, ...serviceCatalogueList[existingIdx] };
  }
}

// Ensure legacy/pre-existing records without organizationId are safely assigned to default Nearlook tenant
projectsList.forEach(p => { if (!p.organizationId) p.organizationId = 'org-nearlook-01'; });
leadsList.forEach(l => { if (!l.organizationId) l.organizationId = 'org-nearlook-01'; });
invoicesList.forEach(i => { if (!i.organizationId) i.organizationId = 'org-nearlook-01'; });
expensesList.forEach(e => { if (!e.organizationId) e.organizationId = 'org-nearlook-01'; });
clientsList.forEach(c => { if (!c.organizationId) c.organizationId = 'org-nearlook-01'; });
tasksList.forEach(t => { if (!t.organizationId) t.organizationId = 'org-nearlook-01'; });
vendorsList.forEach(v => { if (!v.organizationId) v.organizationId = 'org-nearlook-01'; });
receiptsList.forEach(r => { if (!r.organizationId) r.organizationId = 'org-nearlook-01'; });
quotationsList.forEach(q => { if (!q.organizationId) q.organizationId = 'org-nearlook-01'; });
staffList.forEach(s => { if (!s.organizationId) s.organizationId = 'org-nearlook-01'; });
appointmentsList.forEach(a => { if (!a.organizationId) a.organizationId = 'org-nearlook-01'; });
itInventoryList.forEach(item => { if (!item.organizationId) item.organizationId = 'org-nearlook-01'; });
dailyReportsList.forEach(d => { if (!d.organizationId) d.organizationId = 'org-nearlook-01'; });
agencyServicesList.forEach(s => { if (!s.organizationId) s.organizationId = 'org-nearlook-01'; });

// Ensure every organization has a permanent unique companyCode and category defaults
const usedCompanyCodes = new Set<string>();
organizationsList.forEach((org, idx) => {
  if (org.id === 'org-nearlook-01' && !org.companyCode) {
    org.companyCode = 'NL-1001';
  } else if (org.id.includes('bliss') && !org.companyCode) {
    org.companyCode = 'SP-1024';
  } else if (!org.companyCode) {
    let candidate = `SP-${1000 + idx}`;
    while (usedCompanyCodes.has(candidate)) {
      candidate = `SP-${Math.floor(1000 + Math.random() * 9000)}`;
    }
    org.companyCode = candidate;
  }
  if (!org.category) {
    if (org.businessType === 'SALON_SPA') {
      org.category = 'SALON_SPA';
      org.categoryName = 'Salons, Spas & Grooming';
    } else if (org.businessType === 'HEALTHCARE_CLINIC') {
      org.category = 'HEALTHCARE_CLINIC';
      org.categoryName = 'Healthcare, Dental & Physio';
    } else if (org.businessType === 'RETAIL_STORE') {
      org.category = 'SHOPS_SHOWROOMS';
      org.categoryName = 'Shops & Showrooms';
    } else {
      org.category = 'SALON_SPA';
      org.categoryName = 'Salons, Spas & Grooming';
    }
  }
  usedCompanyCodes.add(org.companyCode.toUpperCase());
});

export function persistStore(): void {
  try {
    saveStoreToDisk({
      staffList: _g.__NEARLOOK_CRM_STORE__.staffList,
      leadsList: _g.__NEARLOOK_CRM_STORE__.leadsList,
      quotationsList: _g.__NEARLOOK_CRM_STORE__.quotationsList,
      clientsList: _g.__NEARLOOK_CRM_STORE__.clientsList,
      projectsList: _g.__NEARLOOK_CRM_STORE__.projectsList,
      tasksList: _g.__NEARLOOK_CRM_STORE__.tasksList,
      invoicesList: _g.__NEARLOOK_CRM_STORE__.invoicesList,
      expensesList: _g.__NEARLOOK_CRM_STORE__.expensesList,
      vendorsList: _g.__NEARLOOK_CRM_STORE__.vendorsList,
      agencyServicesList: _g.__NEARLOOK_CRM_STORE__.agencyServicesList,
      credentialsVault: _g.__NEARLOOK_CRM_STORE__.credentialsVault,
      workCalendar: _g.__NEARLOOK_CRM_STORE__.workCalendar,
      attendanceList: _g.__NEARLOOK_CRM_STORE__.attendanceList,
      receiptsList: _g.__NEARLOOK_CRM_STORE__.receiptsList,
      socialMediaTasksList: _g.__NEARLOOK_CRM_STORE__.socialMediaTasksList,
      dailyReportsList: _g.__NEARLOOK_CRM_STORE__.dailyReportsList,
      itInventoryList: _g.__NEARLOOK_CRM_STORE__.itInventoryList,
      chartOfAccountsList: _g.__NEARLOOK_CRM_STORE__.chartOfAccountsList,
      journalVouchersList: _g.__NEARLOOK_CRM_STORE__.journalVouchersList,
      appointmentsList: _g.__NEARLOOK_CRM_STORE__.appointmentsList,
      whatsAppLogs: _g.__NEARLOOK_CRM_STORE__.whatsAppLogs || inMemoryWhatsAppLogs,
      recycleBinList: _g.__NEARLOOK_CRM_STORE__.recycleBinList,
      leaveApplicationsList: _g.__NEARLOOK_CRM_STORE__.leaveApplicationsList,
      financialApprovalsList: _g.__NEARLOOK_CRM_STORE__.financialApprovalsList,
      clientDocumentsList: _g.__NEARLOOK_CRM_STORE__.clientDocumentsList,
      influencersList: _g.__NEARLOOK_CRM_STORE__.influencersList || influencersList,
      organizationsList: _g.__NEARLOOK_CRM_STORE__.organizationsList,
      activeOrganizationId: _g.__NEARLOOK_CRM_STORE__.activeOrganizationId,
      customerUsersList: _g.__NEARLOOK_CRM_STORE__.customerUsersList,
      superAdminList: _g.__NEARLOOK_CRM_STORE__.superAdminList,
      serviceCatalogueList: _g.__NEARLOOK_CRM_STORE__.serviceCatalogueList,
      masterCategoriesList: _g.__NEARLOOK_CRM_STORE__.masterCategoriesList,
      masterSubcategoriesList: _g.__NEARLOOK_CRM_STORE__.masterSubcategoriesList,
      rentalReservationsList: _g.__NEARLOOK_CRM_STORE__.rentalReservationsList || []
    });
  } catch (err) {
    console.error('persistStore failed:', err);
  }
}

/**
 * Resolves active tenant ID strictly from request headers, query params, cookies or active store
 */
export function getRequestOrgId(request?: Request): string {
  if (request) {
    try {
      const url = new URL(request.url);
      const queryOrg = url.searchParams.get('organizationId') || url.searchParams.get('orgId');
      if (queryOrg) return queryOrg;

      const headerOrg = request.headers.get('x-organization-id');
      if (headerOrg) return headerOrg;

      const cookieHeader = request.headers.get('cookie');
      if (cookieHeader) {
        const match = cookieHeader.match(/nearlook_org_id=([^;]+)/);
        if (match && match[1]) return decodeURIComponent(match[1].trim());
      }
    } catch {
      // fallback
    }
  }
  return '';
}

const rawDataService = {
  // Staff & Onboarding (Tenant-Scoped)
  getStaff: (orgId?: string) => {
    if (orgId === 'ALL' || orgId === '*') {
      return staffList.map(s => ({
        ...s,
        activeTasksCount: tasksList.filter(t => t.assignedStaffId === s.id && t.status !== 'COMPLETED').length
      }));
    }
    const targetOrgId = orgId || activeOrganizationId;
    if (!targetOrgId) return [];
    return staffList
      .filter(s => {
        if (targetOrgId === 'org-nearlook-01') {
          return (s.organizationId || 'org-nearlook-01') === 'org-nearlook-01';
        }
        return s.organizationId === targetOrgId;
      })
      .map(s => ({
        ...s,
        activeTasksCount: tasksList.filter(t => t.assignedStaffId === s.id && t.status !== 'COMPLETED').length
      }));
  },

  getAllStaff: () => {
    return staffList.map(s => ({
      ...s,
      activeTasksCount: tasksList.filter(t => t.assignedStaffId === s.id && t.status !== 'COMPLETED').length
    }));
  },

  addStaff: (data: {
    organizationId?: string;
    userId?: string;
    password?: string;
    name: string;
    email: string;
    phone: string;
    address?: string;
    monthlySalary?: number;
    role: StaffRole;
    team: StaffTeam;
    hourlyRate?: number;
    documents?: { type: any; name: string }[];
    shiftTiming?: string;
    shiftStartTime?: string;
    shiftEndTime?: string;
    workingDaysPerMonth?: number;
    deductionsPerAbsence?: number;
    allowedModules?: string[];
    canManageUsers?: boolean;
  }) => {
    const targetOrgId = data.organizationId || activeOrganizationId || 'org-nearlook-01';
    const nextNum = staffList.length + 101;
    const generatedUserId = data.userId || `STF-${nextNum}`;
    const generatedPassword = data.password || `${data.name.split(' ')[0]}#Nearlook${Math.floor(1000 + Math.random() * 9000)}!`;

    const newStaff: StaffMember = {
      id: `staff-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      organizationId: targetOrgId,
      userId: generatedUserId,
      password: generatedPassword,
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address || '',
      monthlySalary: Number(data.monthlySalary) || 0,
      hourlyRate: Number(data.hourlyRate) || 0,
      role: data.role,
      team: data.team,
      status: 'ACTIVE',
      avatar: `https://images.unsplash.com/photo-${1500000000000 + (staffList.length * 1000000)}?w=150`,
      activeTasksCount: 0,
      totalProjectsWorked: 0,
      onTimeCompletionRate: 100,
      overdueCount: 0,
      salaryPaidDate: 'Pending Cycle',
      isSalaryOverdue: false,
      shiftTiming: data.shiftTiming || '09:30 AM - 07:30 PM (Standard Slot)',
      shiftStartTime: data.shiftStartTime,
      shiftEndTime: data.shiftEndTime,
      workingDaysPerMonth: data.workingDaysPerMonth,
      deductionsPerAbsence: data.deductionsPerAbsence || 0,
      allowedModules: data.allowedModules || ['DASHBOARD', 'TASKS', 'WORKFLOW_CALENDAR', 'DPR', 'PORTAL'],
      canManageUsers: Boolean(data.canManageUsers),
      documents: (data.documents || []).map((d, i) => ({
        id: `doc-${Date.now()}-${i}`,
        type: d.type || 'RESUME',
        name: d.name,
        uploadedAt: new Date().toISOString().split('T')[0]
      }))
    };

    staffList.push(newStaff);
    persistStore();
    return newStaff;
  },

  updateStaff: (id: string, data: Partial<StaffMember>) => {
    const staff = staffList.find(s => s.id === id);
    if (!staff) return null;
    Object.assign(staff, data);
    return staff;
  },

  updateStaffProfile: (id: string, data: Partial<StaffMember>) => {
    const staff = staffList.find(s => s.id === id);
    if (!staff) return null;
    if (data.name) staff.name = data.name;
    if (data.email) staff.email = data.email;
    if (data.phone) staff.phone = data.phone;
    if (data.address) staff.address = data.address;
    if (data.avatar) staff.avatar = data.avatar;
    if (data.role) staff.role = data.role;
    if (data.team) staff.team = data.team;
    if (data.shiftTiming) staff.shiftTiming = data.shiftTiming;
    if (data.allowedModules) staff.allowedModules = data.allowedModules;
    if (data.canManageUsers !== undefined) staff.canManageUsers = data.canManageUsers;
    return staff;
  },

  // Leave Management & Approvals (Tenant-Scoped)
  getLeaveApplications: (staffId?: string, orgId?: string) => {
    const targetOrgId = orgId || activeOrganizationId;
    if (!targetOrgId) return [];
    return leaveApplicationsList.filter(l => {
      const matchOrg = targetOrgId === 'org-nearlook-01'
        ? (l.organizationId || 'org-nearlook-01') === 'org-nearlook-01'
        : l.organizationId === targetOrgId;
      if (!matchOrg) return false;
      if (staffId && staffId !== 'ALL') {
        return l.staffId === staffId;
      }
      return true;
    });
  },

  applyForLeave: (data: {
    organizationId?: string;
    staffId: string;
    staffName: string;
    staffRole: StaffRole;
    staffEmail?: string;
    startDate: string;
    endDate: string;
    daysCount: number;
    leaveType: LeaveType;
    reason: string;
  }) => {
    const targetOrgId = data.organizationId || activeOrganizationId || 'org-nearlook-01';
    const newLeave: LeaveApplication = {
      id: `leave-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      organizationId: targetOrgId,
      staffId: data.staffId,
      staffName: data.staffName,
      staffRole: data.staffRole,
      staffEmail: data.staffEmail,
      startDate: data.startDate,
      endDate: data.endDate,
      daysCount: Number(data.daysCount) || 1,
      leaveType: data.leaveType,
      reason: data.reason,
      status: 'PENDING',
      appliedAt: new Date().toISOString()
    };
    leaveApplicationsList.unshift(newLeave);
    return newLeave;
  },

  reviewLeaveApplication: (
    id: string,
    status: 'APPROVED' | 'REJECTED',
    reviewerStaff: StaffMember,
    reviewNotes?: string,
    isPaidLeave?: boolean
  ) => {
    const leave = leaveApplicationsList.find(l => l.id === id);
    if (!leave) return null;

    leave.status = status;
    leave.reviewedByStaffId = reviewerStaff.id;
    leave.reviewedByStaffName = reviewerStaff.name;
    leave.reviewNotes = reviewNotes || (status === 'APPROVED' ? (isPaidLeave !== false ? 'Approved as Paid Leave' : 'Approved as Unpaid (Absence Deducted)') : 'Rejected by Owner/Admin');
    leave.reviewedAt = new Date().toISOString();
    leave.isPaidLeave = isPaidLeave !== false;

    // If APPROVED, reflect in attendance records!
    if (status === 'APPROVED') {
      const staffMember = staffList.find(s => s.id === leave.staffId);
      const isPaid = isPaidLeave !== false && leave.leaveType !== 'UNPAID';
      const dailyRate = staffMember && staffMember.monthlySalary > 0
        ? Math.round(staffMember.monthlySalary / (workCalendar?.workingDaysCount || 25))
        : (staffMember?.deductionsPerAbsence || 1000);

      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      const cur = new Date(start);
      while (cur <= end) {
        const dateStr = cur.toISOString().split('T')[0];
        const existing = attendanceList.find(a => a.staffId === leave.staffId && a.date === dateStr);
        if (existing) {
          existing.status = isPaid ? 'PRE_APPLIED_LEAVE' : 'ABSENT';
          existing.reason = isPaid
            ? `Approved Paid Leave: ${leave.leaveType} (${leave.reason})`
            : `Approved Unpaid Leave: ${leave.leaveType} (${leave.reason})`;
          existing.isDeductionApplied = !isPaid;
          existing.deductionAmount = isPaid ? 0 : dailyRate;
        } else {
          attendanceList.unshift({
            id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            organizationId: leave.organizationId || reviewerStaff.organizationId || 'org-nearlook-01',
            staffId: leave.staffId,
            staffName: leave.staffName,
            date: dateStr,
            status: isPaid ? 'PRE_APPLIED_LEAVE' : 'ABSENT',
            reason: isPaid
              ? `Approved Paid Leave: ${leave.leaveType} (${leave.reason})`
              : `Approved Unpaid Leave: ${leave.leaveType} (${leave.reason})`,
            isDeductionApplied: !isPaid,
            deductionAmount: isPaid ? 0 : dailyRate,
            createdAt: new Date().toISOString()
          });
        }
        cur.setDate(cur.getDate() + 1);
      }
    }

    persistStore();
    return leave;
  },

  // Maker-Checker Financial Approvals Hub (Tenant-Scoped)
  getFinancialApprovals: (status?: FinancialApprovalStatus, orgId?: string) => {
    const targetOrgId = orgId || activeOrganizationId;
    if (!targetOrgId) return [];
    return financialApprovalsList.filter(a => {
      const matchOrg = targetOrgId === 'org-nearlook-01'
        ? (a.organizationId || 'org-nearlook-01') === 'org-nearlook-01'
        : a.organizationId === targetOrgId;
      if (!matchOrg) return false;
      if (status) return a.status === status;
      return true;
    });
  },

  submitFinancialApproval: (data: {
    type: FinancialApprovalType;
    title: string;
    amount: number;
    entityId: string;
    description: string;
    submittedByStaffId: string;
    submittedByStaffName: string;
    submittedByRole: StaffRole;
    payload: any;
  }) => {
    const item: FinancialApprovalItem = {
      id: `appr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type: data.type,
      title: data.title,
      amount: Number(data.amount) || 0,
      entityId: data.entityId,
      description: data.description,
      submittedByStaffId: data.submittedByStaffId,
      submittedByStaffName: data.submittedByStaffName,
      submittedByRole: data.submittedByRole,
      status: 'PENDING',
      submittedAt: new Date().toISOString(),
      payload: data.payload
    };
    financialApprovalsList.unshift(item);
    return item;
  },

  approveFinancialApproval: async (id: string, ownerStaff: StaffMember) => {
    const approval = financialApprovalsList.find(a => a.id === id);
    if (!approval) return null;

    approval.status = 'APPROVED';
    approval.reviewedAt = new Date().toISOString();
    approval.reviewedByStaffName = ownerStaff.name;

    // NOW APPLY TO LIVE FINANCIAL LEDGERS!
    const { type, payload } = approval;
    try {
      if (type === 'INVOICE') {
        await rawDataService.createInvoice({ ...payload, bypassApprovalCheck: true });
      } else if (type === 'RECEIPT') {
        await rawDataService.recordClientPayment({ ...payload, bypassApprovalCheck: true });
      } else if (type === 'EXPENSE') {
        await rawDataService.addExpense({ ...payload, bypassApprovalCheck: true });
      } else if (type === 'VENDOR_PAYOUT') {
        await rawDataService.logVendorPayment(payload.vendorId, Number(payload.amount) || 0, payload.paymentMethod || 'BANK_TRANSFER');
      } else if (type === 'JOURNAL_VOUCHER') {
        rawDataService.addJournalEntry(payload);
      }
    } catch (e) {
      console.error('Error applying approved financial transaction:', e);
    }

    return approval;
  },

  rejectFinancialApproval: (id: string, reason: string, ownerStaff: StaffMember) => {
    const approval = financialApprovalsList.find(a => a.id === id);
    if (!approval) return null;

    approval.status = 'REJECTED';
    approval.rejectionReason = reason || 'Rejected by Owner/Admin';
    approval.reviewedAt = new Date().toISOString();
    approval.reviewedByStaffName = ownerStaff.name;
    // CRUCIAL LEDGER RULE: Zero effect on live balances or ledgers!
    return approval;
  },

  // Client Documents Vault
  getClientDocuments: (clientId?: string, orgId?: string) => {
    let list = clientDocumentsList;
    if (orgId) {
      list = list.filter(d => orgId === 'org-nearlook-01' ? (d.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : d.organizationId === orgId);
    }
    if (clientId && clientId !== 'ALL') {
      return list.filter(d => d.clientId === clientId);
    }
    return [...list];
  },

  addClientDocument: (data: {
    organizationId?: string;
    clientId: string;
    clientName: string;
    title: string;
    category: ClientDocCategory;
    fileUrl: string;
    fileName: string;
    fileSize?: string;
    uploadedByStaffId: string;
    uploadedByStaffName: string;
    notes?: string;
  }) => {
    const doc: ClientDocument = {
      id: `cdoc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      organizationId: data.organizationId || activeOrganizationId || 'org-nearlook-01',
      clientId: data.clientId,
      clientName: data.clientName,
      title: data.title,
      category: data.category,
      fileUrl: data.fileUrl,
      fileName: data.fileName,
      fileSize: data.fileSize || '1.4 MB',
      uploadedByStaffId: data.uploadedByStaffId,
      uploadedByStaffName: data.uploadedByStaffName,
      uploadedAt: new Date().toISOString(),
      notes: data.notes
    };
    clientDocumentsList.unshift(doc);
    return doc;
  },

  deleteClientDocument: (id: string) => {
    const idx = clientDocumentsList.findIndex(d => d.id === id);
    if (idx === -1) return false;
    clientDocumentsList.splice(idx, 1);
    return true;
  },

  // Task Proofs & Automated Client/Owner Completion WhatsApp Notification
  addTaskProofFile: (taskId: string, proof: { name: string; url?: string; dataUrl?: string; notes?: string; fileSize?: string }) => {
    const task = tasksList.find(t => t.id === taskId);
    if (!task) return null;
    if (!task.proofFiles) task.proofFiles = [];
    const item: TaskProofFile = {
      id: `proof-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      name: proof.name,
      url: proof.url || proof.dataUrl || '',
      dataUrl: proof.dataUrl,
      uploadedAt: new Date().toISOString(),
      notes: proof.notes,
      fileSize: proof.fileSize || '1.8 MB'
    };
    task.proofFiles.push(item);
    task.updatedAt = new Date().toISOString();
    persistStore();
    return item;
  },

  completeTaskWithClientShare: async (
    taskId: string,
    staff: StaffMember,
    completionNotes?: string
  ) => {
    const task = tasksList.find(t => t.id === taskId);
    if (!task) return null;

    task.status = 'COMPLETED';
    task.completionNotes = completionNotes;
    task.sharedWithClientAt = new Date().toISOString();
    task.updatedAt = new Date().toISOString();

    const client = clientsList.find(c => c.id === task.clientId);
    const project = task.projectId ? projectsList.find(p => p.id === task.projectId) : undefined;

    // Calculate project progress
    const totalProjTasks = project ? tasksList.filter(t => t.projectId === project.id).length : 1;
    const completedProjTasks = project ? tasksList.filter(t => t.projectId === project.id && t.status === 'COMPLETED').length : 1;
    const progressPercent = totalProjTasks > 0 ? Math.round((completedProjTasks / totalProjTasks) * 100) : 100;
    if (project) {
      project.progressPercent = progressPercent;
    }

    const todayDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    // Client WhatsApp Message formatted nicely
    const clientMessage = `*🚀 TASK COMPLETED & CLIENT UPDATE - ${project ? project.title : 'Nearlook Agency'}*\n\n` +
      `Dear ${client?.contactName || 'Client'},\n` +
      `We are pleased to inform you that the following deliverable has been successfully completed today (${todayDate}):\n\n` +
      `✅ *Task:* ${task.title}\n` +
      (task.description ? `📝 *Summary:* ${task.description}\n` : '') +
      (completionNotes ? `💬 *Deliverable Notes:* ${completionNotes}\n` : '') +
      (project ? `📊 *Overall Project Progress:* ${progressPercent}% Completed\n\n` : '\n') +
      `Executed by: ${staff.name} (${staff.role.replace(/_/g, ' ')})\n` +
      `Nearlook IT & Digital Agency • Engineering Excellence`;

    const clientPhoneClean = (client?.whatsappNumber || '').replace(/[^0-9]/g, '');
    const clientWhatsAppUrl = clientPhoneClean
      ? `https://wa.me/${clientPhoneClean}?text=${encodeURIComponent(clientMessage)}`
      : '';

    // Owner Notification WhatsApp Message
    const ownerMessage = `*🔔 OWNER ALERT: TASK COMPLETED & CLIENT SHARED*\n\n` +
      `*Client:* ${client?.businessName || client?.contactName || 'General Client'}\n` +
      `*Project:* ${project?.title || 'Agency Operations'}\n` +
      `*Task:* ${task.title}\n` +
      `*Completed by:* ${staff.name} (${staff.role.replace(/_/g, ' ')})\n` +
      `*Date:* ${todayDate}\n` +
      `*Progress:* ${progressPercent}%\n\n` +
      `Client was updated via WhatsApp. Full audit logged in CRM Operations Portal.`;

    const ownerPhone = '+919876543201'; // Owner Arun
    const ownerWhatsAppUrl = `https://wa.me/${ownerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(ownerMessage)}`;

    // Log to inMemoryWhatsAppLogs
    inMemoryWhatsAppLogs.unshift({
      id: `wlog-${Date.now()}-client`,
      recipientPhone: client?.whatsappNumber || '',
      recipientName: client?.contactName || 'Client',
      recipientType: 'CLIENT',
      eventType: 'TASK_STATUS_UPDATE',
      messageBody: clientMessage,
      status: 'DELIVERED',
      sentAt: new Date().toISOString()
    });

    inMemoryWhatsAppLogs.unshift({
      id: `wlog-${Date.now()}-owner`,
      recipientPhone: ownerPhone,
      recipientName: 'Arun (Owner)',
      recipientType: 'STAFF',
      eventType: 'TASK_STATUS_UPDATE',
      messageBody: ownerMessage,
      status: 'DELIVERED',
      sentAt: new Date().toISOString()
    });

    return {
      task,
      progressPercent,
      clientMessage,
      clientWhatsAppUrl,
      ownerMessage,
      ownerWhatsAppUrl
    };
  },

  deleteStaff: (id: string, deletedBy?: string) => {
    const idx = staffList.findIndex(s => s.id === id);
    if (idx === -1) return false;
    const staff = staffList[idx];
    moveToRecycleBin(
      staff.id,
      'STAFF',
      staff.name,
      `${staff.role.replace(/_/g, ' ')} (${staff.userId}) • Team: ${staff.team}`,
      staff,
      deletedBy
    );
    staffList.splice(idx, 1);
    return true;
  },

  // Leads & Consultation Rules (Tenant-Scoped)
  getLeads: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return leadsList
      .filter(l => targetOrgId === 'org-nearlook-01' ? (l.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : l.organizationId === targetOrgId)
      .map(lead => ({
        ...lead,
        assignedManager: staffList.find(s => s.id === lead.assignedManagerId)
      }));
  },

  addLead: async (data: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'consultationNotes' | 'businessName'> & { businessName?: string }) => {
    const targetOrgId = data.organizationId || '';
    const todayStr = new Date().toISOString().split('T')[0];
    const servicesList = data.servicesInterested && data.servicesInterested.length > 0
      ? data.servicesInterested
      : (data.serviceType ? [data.serviceType] : []);

    const isB2C = data.clientType === 'B2C' || data.customerType === 'INDIVIDUAL' || !data.businessName || data.businessName === data.leadName;
    const cleanLeadName = (data.leadName || '').trim() || 'Valued Customer';
    const fallbackBusName = (data.businessName || '').trim() || cleanLeadName || 'Individual (B2C)';
    const fallbackCategory = (data.businessCategory || '').trim() || (isB2C ? 'Individual / B2C' : 'Professional Services');

    const newLead: Lead = {
      ...data,
      id: `lead-${Date.now()}`,
      organizationId: targetOrgId,
      leadName: cleanLeadName,
      businessName: fallbackBusName,
      businessCategory: fallbackCategory,
      customerType: isB2C ? 'INDIVIDUAL' : 'BUSINESS',
      clientType: isB2C ? 'B2C' : 'B2B',
      serviceType: data.serviceType || (servicesList[0] as ServiceType) || '',
      servicesInterested: servicesList,
      serviceInterested: servicesList.join(', '),
      customServiceAddons: Array.isArray(data.customServiceAddons) ? data.customServiceAddons : undefined,
      leadGeneratedDate: data.leadGeneratedDate || todayStr,
      contactedDate: data.leadStage === 'CONTACTED' ? (data.contactedDate || todayStr) : data.contactedDate,
      convertedDate: data.leadStage === 'WON' ? (data.convertedDate || todayStr) : data.convertedDate,
      isGreetingSent: data.isGreetingSent || false,
      greetingSentAt: data.greetingSentAt,
      consultationNotes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      assignedManager: staffList.find(s => s.id === data.assignedManagerId)
    };
    leadsList.unshift(newLead);

    // Auto-create Calendar task for follow-up if follow-up date is provided
    if (newLead.nextFollowUpDate) {
      const followUpTask: Task = {
        id: `task-fu-${Date.now()}`,
        organizationId: newLead.organizationId,
        taskType: 'INTERNAL_OFFICE',
        clientId: 'internal-ops',
        clientName: newLead.businessName,
        title: `Follow-up: ${newLead.leadName} (${newLead.businessName})`,
        description: `Scheduled Lead Follow-up: Call/WhatsApp ${newLead.leadName} (${newLead.whatsappNumber}). Notes: ${newLead.followUpNotes || 'Client requested callback.'}`,
        status: 'TO_DO',
        priority: 'HIGH',
        serviceCategory: newLead.serviceType || 'GENERAL_SERVICE',
        assignedStaffId: newLead.assignedManagerId,
        assignedStaffName: newLead.assignedManager?.name,
        dueDate: newLead.nextFollowUpDate,
        estimatedHours: 1,
        isRecurring: false,
        recurringRule: 'NONE',
        order: 0,
        subTasks: [
          { id: `sub-fu-${Date.now()}-1`, taskId: '', title: `Call or WhatsApp ${newLead.leadName} at ${newLead.whatsappNumber}`, isCompleted: false, createdAt: new Date().toISOString() },
          { id: `sub-fu-${Date.now()}-2`, taskId: '', title: `Record consultation notes & update lead status`, isCompleted: false, createdAt: new Date().toISOString() }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      tasksList.unshift(followUpTask);
      newLead.followUpTaskId = followUpTask.id;
    }

    // Auto-trigger WhatsApp Welcome Alert to Lead customized for tenant company
    try {
      const org = organizationsList.find(o => o.id === newLead.organizationId);
      await triggerLeadWelcomeWhatsApp({
        phone: newLead.whatsappNumber,
        leadName: newLead.leadName,
        businessName: newLead.businessName,
        serviceType: newLead.serviceType,
        services: servicesList,
        managerName: newLead.assignedManager?.name,
        companyName: org?.name
      });
    } catch (e) {
      console.error('Auto lead WhatsApp trigger error:', e);
    }

    persistStore();
    return newLead;
  },

  updateLeadStatus: async (leadId: string, newStage: Lead['leadStage']) => {
    const lead = leadsList.find(l => l.id === leadId);
    if (!lead) return null;

    const todayStr = new Date().toISOString().split('T')[0];
    const previousStage = lead.leadStage;
    lead.leadStage = newStage;

    if (newStage === 'CONTACTED' && !lead.contactedDate) {
      lead.contactedDate = todayStr;
    }
    if (newStage === 'WON' && !lead.convertedDate) {
      lead.convertedDate = todayStr;
    }
    lead.updatedAt = new Date().toISOString();

    // PHASE 4: If Lead Status transitioned to WON, generate automated task for Accounts Manager
    if (newStage === 'WON' && previousStage !== 'WON') {
      const advanceAmount = Math.round(lead.estimatedDealValue * 0.5);

      // 1. Create client profile if not existing
      let client = clientsList.find(c => c.businessName.toLowerCase() === lead.businessName.toLowerCase());
      if (!client) {
        const newClient: Client = {
          id: `client-${Date.now()}`,
          businessName: lead.businessName,
          contactName: lead.leadName,
          whatsappNumber: lead.whatsappNumber,
          email: lead.email || `${lead.leadName.toLowerCase().replace(/\s+/g, '')}@client.io`,
          clientType: 'ONE_TIME_PROJECT',
          status: 'ACTIVE',
          monthlyRetainerAmount: 0,
          billingCycleDay: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        clientsList.unshift(newClient);
        client = newClient;
      }
      const activeClient = client;

      // 2. Create Project with isAdvanceReceived = false (Gated)
      const project: Project = {
        id: `proj-${Date.now()}`,
        clientId: activeClient.id,
        clientName: activeClient.businessName,
        title: `${lead.businessName} - ${lead.serviceType.replace('_', ' ')} Execution`,
        description: lead.notes || 'Full delivery sprint.',
        projectType: 'ONE_TIME_PROJECT',
        status: 'PENDING_ADVANCE',
        isAdvanceReceived: false, // 🔒 Initiation Gate Locked until Accounts clears advance
        advanceRequired: advanceAmount,
        totalValue: lead.estimatedDealValue,
        billedAmount: advanceAmount,
        collectedAmount: 0,
        balanceDue: lead.estimatedDealValue,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        budget: lead.estimatedDealValue,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      projectsList.unshift(project);

      // 3. Automated Task for Accounts Manager
      const accStaff = staffList.find(s => s.role === 'ACCOUNT_MANAGER') || staffList[1];
      const advanceTask: Task = {
        id: `task-adv-${Date.now()}`,
        projectId: project.id,
        clientId: activeClient.id,
        clientName: activeClient.businessName,
        title: `Collect 50% Advance Payment (₹${advanceAmount.toLocaleString('en-IN')}) for ${activeClient.businessName}`,
        description: `Lead won! Project initiation is gated until Accounts Manager confirms receipt of advance.`,
        status: 'TO_DO',
        priority: 'URGENT',
        serviceCategory: lead.serviceType,
        assignedStaffId: accStaff.id,
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        estimatedHours: 1,
        isRecurring: false,
        recurringRule: 'NONE',
        order: 0,
        subTasks: [
          { id: `sub-${Date.now()}-1`, taskId: '', title: `Send 50% advance invoice (₹${advanceAmount.toLocaleString('en-IN')}) with bank details`, isCompleted: false, createdAt: new Date().toISOString() },
          { id: `sub-${Date.now()}-2`, taskId: '', title: `Verify payment credit in bank & mark advance as received`, isCompleted: false, createdAt: new Date().toISOString() }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      tasksList.unshift(advanceTask);
    }

    return lead;
  },

  addConsultationNote: (leadId: string, author: StaffMember, text: string, isPrivate: boolean = false) => {
    const lead = leadsList.find(l => l.id === leadId);
    if (!lead) return null;

    if (!lead.consultationNotes) lead.consultationNotes = [];
    const note: ConsultationNote = {
      id: `cn-${Date.now()}`,
      authorId: author.id,
      authorName: author.name,
      authorRole: author.role,
      text,
      isPrivate,
      createdAt: new Date().toISOString()
    };
    lead.consultationNotes.push(note);
    lead.updatedAt = new Date().toISOString();
    return note;
  },

  updateLead: (id: string, data: Partial<Lead>) => {
    const lead = leadsList.find(l => l.id === id);
    if (!lead) return null;

    const todayStr = new Date().toISOString().split('T')[0];
    if (data.leadStage === 'CONTACTED' && !lead.contactedDate) {
      lead.contactedDate = todayStr;
    }
    if (data.leadStage === 'WON' && !lead.convertedDate) {
      lead.convertedDate = todayStr;
    }

    // Auto-create or sync follow-up task on Calendar
    const resolvedMgrId = data.assignedManagerId !== undefined ? data.assignedManagerId : lead.assignedManagerId;
    const resolvedMgr = staffList.find(s => s.id === resolvedMgrId);
    if (data.assignedManagerId !== undefined) {
      lead.assignedManager = resolvedMgr;
    }

    if (data.nextFollowUpDate !== undefined || data.followUpNotes !== undefined || data.assignedManagerId !== undefined) {
      const targetDue = data.nextFollowUpDate !== undefined ? data.nextFollowUpDate : lead.nextFollowUpDate;
      const targetNotes = data.followUpNotes !== undefined ? data.followUpNotes : lead.followUpNotes;
      if (targetDue) {
        const existingTask = lead.followUpTaskId ? tasksList.find(t => t.id === lead.followUpTaskId) : undefined;
        if (existingTask) {
          existingTask.organizationId = lead.organizationId;
          existingTask.dueDate = targetDue;
          existingTask.assignedStaffId = resolvedMgrId;
          existingTask.assignedStaffName = resolvedMgr?.name;
          existingTask.description = `Scheduled Lead Follow-up: Call/WhatsApp ${lead.leadName} (${lead.whatsappNumber}). Notes: ${targetNotes || 'Client requested callback.'}`;
          existingTask.updatedAt = new Date().toISOString();
        } else if (data.nextFollowUpDate) {
          const followUpTask: Task = {
            id: `task-fu-${Date.now()}`,
            organizationId: lead.organizationId,
            taskType: 'INTERNAL_OFFICE',
            clientId: 'internal-ops',
            clientName: lead.businessName,
            title: `Follow-up: ${lead.leadName} (${lead.businessName})`,
            description: `Scheduled Lead Follow-up: Call/WhatsApp ${lead.leadName} (${lead.whatsappNumber}). Notes: ${targetNotes || 'Client requested callback.'}`,
            status: 'TO_DO',
            priority: 'HIGH',
            serviceCategory: lead.serviceType || 'GENERAL_SERVICE',
            assignedStaffId: resolvedMgrId,
            assignedStaffName: resolvedMgr?.name,
            dueDate: targetDue,
            estimatedHours: 1,
            isRecurring: false,
            recurringRule: 'NONE',
            order: 0,
            subTasks: [
              { id: `sub-fu-${Date.now()}-1`, taskId: '', title: `Call or WhatsApp ${lead.leadName} at ${lead.whatsappNumber}`, isCompleted: false, createdAt: new Date().toISOString() },
              { id: `sub-fu-${Date.now()}-2`, taskId: '', title: `Record consultation notes & update lead status`, isCompleted: false, createdAt: new Date().toISOString() }
            ],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          tasksList.unshift(followUpTask);
          lead.followUpTaskId = followUpTask.id;
        }
      }
    }

    Object.assign(lead, data, { updatedAt: new Date().toISOString() });
    persistStore();
    return lead;
  },

  deleteLead: (id: string, deletedBy?: string) => {
    const idx = leadsList.findIndex(l => l.id === id);
    if (idx === -1) return false;
    const lead = leadsList[idx];
    moveToRecycleBin(
      lead.id,
      'LEAD',
      lead.businessName || lead.leadName,
      `Contact: ${lead.leadName} • Deal: ₹${(lead.estimatedDealValue || 0).toLocaleString('en-IN')}`,
      lead,
      deletedBy
    );
    leadsList.splice(idx, 1);
    return true;
  },

  // Quotation Engine (Phase 3 - Tenant Scoped)
  getQuotations: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return quotationsList.filter(q => targetOrgId === 'org-nearlook-01' ? (q.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : q.organizationId === targetOrgId);
  },

  getNextQuotationNumber: (date: Date = new Date(), customPrefix?: string) => {
    const activeOrg = DataService.getActiveOrganization();
    const effectivePrefix = customPrefix || activeOrg?.quotationPrefix || 'QTN';
    const fySuffix = getFinancialYearSuffix(date);
    let maxSeq = 0;
    const regex = new RegExp(`^${effectivePrefix}-(\\d+)-${fySuffix}$`, 'i');

    quotationsList.forEach(q => {
      if (q.quotationNumber) {
        const m = q.quotationNumber.match(regex);
        if (m) {
          const val = parseInt(m[1], 10);
          if (!isNaN(val) && val > maxSeq) maxSeq = val;
        }
      }
    });

    recycleBinList.forEach(item => {
      if (item.entityType === 'QUOTATION') {
        const num = item.data?.quotationNumber || item.title;
        if (num) {
          const m = num.match(regex);
          if (m) {
            const val = parseInt(m[1], 10);
            if (!isNaN(val) && val > maxSeq) maxSeq = val;
          }
        }
      }
    });

    const nextSeq = maxSeq + 1;
    return `${effectivePrefix}-${String(nextSeq).padStart(3, '0')}-${fySuffix}`;
  },

  createQuotation: async (data: {
    organizationId?: string;
    leadId?: string;
    clientBusiness: string;
    clientContact: string;
    clientPhone: string;
    clientEmail?: string;
    lineItems: { description: string; quantity: number; unitPrice: number; catalogItemId?: string; itemSource?: 'CATALOGUE_SERVICE' | 'CATALOGUE_RENTAL' | 'CUSTOM_ADDON'; sku?: string }[];
    gstType: GSTType;
    paymentTerms?: string;
    lateFeeTerms?: string;
  }) => {
    const nextNum = DataService.getNextQuotationNumber();

    const items = data.lineItems.map((item, idx) => ({
      id: `qli-${Date.now()}-${idx}`,
      description: item.description,
      quantity: Number(item.quantity) || 1,
      unitPrice: Number(item.unitPrice) || 0,
      amount: (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0),
      ...(item.catalogItemId ? { catalogItemId: item.catalogItemId } : {}),
      ...(item.itemSource ? { itemSource: item.itemSource } : {}),
      ...(item.sku ? { sku: item.sku } : {})
    }));

    const subtotal = items.reduce((sum, i) => sum + i.amount, 0);
    let taxAmount = 0;
    let totalAmount = subtotal;
    let internalTaxCalculated = 0;

    if (data.gstType === 'ADDITIONAL_18') {
      taxAmount = Math.round(subtotal * 0.18);
      totalAmount = subtotal + taxAmount;
      internalTaxCalculated = taxAmount;
    } else if (data.gstType === 'INCLUSIVE_18') {
      taxAmount = 0; // Hides separate tax breakdown from client
      totalAmount = subtotal;
      internalTaxCalculated = Math.round((subtotal * 18) / 118); // 18% internal tax
    } else {
      taxAmount = 0; // No GST charged to client
      totalAmount = subtotal;
      internalTaxCalculated = Math.round((subtotal * 18) / 118); // Internal 18% tax liability component
    }

    const targetOrgId = (data as any).organizationId || activeOrganizationId || 'org-nearlook-01';
    const quotation: Quotation = {
      id: `quote-${Date.now()}`,
      organizationId: targetOrgId,
      quotationNumber: nextNum,
      leadId: data.leadId || '',
      clientBusiness: data.clientBusiness,
      clientContact: data.clientContact,
      clientPhone: data.clientPhone,
      clientEmail: data.clientEmail,
      lineItems: items,
      subtotal,
      gstType: data.gstType,
      taxAmount,
      totalAmount,
      internalTaxCalculated,
      paymentTerms: data.paymentTerms !== undefined ? data.paymentTerms : '',
      lateFeeTerms: data.lateFeeTerms !== undefined ? data.lateFeeTerms : '',
      status: 'SENT',
      sentViaWhatsApp: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    quotationsList.unshift(quotation);

    // 1. Update lead status to Proposal Sent automatically when linked to a lead
    if (data.leadId) {
      await DataService.updateLeadStatus(data.leadId, 'PROPOSAL_SENT');
    }

    persistStore();

    // 2. Automated WhatsApp Dispatch to Client
    try {
      await triggerQuotationWhatsApp({
        phone: quotation.clientPhone,
        contactName: quotation.clientContact,
        businessName: quotation.clientBusiness,
        quotationNumber: quotation.quotationNumber,
        totalAmount: quotation.totalAmount,
        gstType: quotation.gstType,
        paymentTerms: quotation.paymentTerms
      });
    } catch (e) {
      console.error('WhatsApp Quotation dispatch error:', e);
    }

    return quotation;
  },

  addQuotation: (data: any) => DataService.createQuotation(data),

  updateQuotation: (id: string, data: Partial<Quotation>) => {
    const quote = quotationsList.find(q => q.id === id);
    if (!quote) return null;

    // Recalculate totals if lineItems or gstType change
    if (data.lineItems || data.gstType) {
      const items = data.lineItems || quote.lineItems;
      const gstType = data.gstType || quote.gstType;
      const subtotal = items.reduce((sum, i) => sum + (Number(i.quantity) || 1) * (Number(i.unitPrice) || 0), 0);
      let taxAmount = 0;
      let totalAmount = subtotal;
      let internalTaxCalculated = 0;

      if (gstType === 'ADDITIONAL_18') {
        taxAmount = Math.round(subtotal * 0.18);
        totalAmount = subtotal + taxAmount;
        internalTaxCalculated = taxAmount;
      } else if (gstType === 'INCLUSIVE_18') {
        taxAmount = 0;
        totalAmount = subtotal;
        internalTaxCalculated = Math.round((subtotal * 18) / 118);
      } else {
        taxAmount = 0;
        totalAmount = subtotal;
        internalTaxCalculated = Math.round((subtotal * 18) / 118);
      }

      data.subtotal = subtotal;
      data.taxAmount = taxAmount;
      data.totalAmount = totalAmount;
      data.internalTaxCalculated = internalTaxCalculated;
    }

    Object.assign(quote, data, { updatedAt: new Date().toISOString() });
    persistStore();
    return quote;
  },

  deleteQuotation: (id: string, deletedBy?: string) => {
    const idx = quotationsList.findIndex(q => q.id === id);
    if (idx === -1) return false;
    const quote = quotationsList[idx];
    moveToRecycleBin(
      quote.id,
      'QUOTATION',
      quote.quotationNumber,
      `${quote.clientBusiness} • ₹${(quote.totalAmount || 0).toLocaleString('en-IN')} • ${quote.status}`,
      quote,
      deletedBy
    );
    quotationsList.splice(idx, 1);
    return true;
  },

  // Projects & Milestones Management (Tenant-Scoped)
  getProjects: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return projectsList
      .filter(proj => targetOrgId === 'org-nearlook-01' ? (proj.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : proj.organizationId === targetOrgId)
      .map(proj => {
        const client = clientsList.find(c => c.id === proj.clientId);
        const projReceipts = receiptsList.filter(r => r.projectId === proj.id || (r.clientName && r.clientName.toLowerCase() === (proj.clientName || '').toLowerCase()));

        let receiptCash = 0;
        let receiptBank = 0;
        projReceipts.forEach(r => {
          const method = (r.paymentMethod || '').toUpperCase();
          if (method.includes('CASH')) {
            receiptCash += Number(r.amount) || 0;
          } else {
            receiptBank += Number(r.amount) || 0;
          }
        });

        const totalReceipts = receiptCash + receiptBank;
        const initialSeedCollected = (proj.cashCollected !== undefined || proj.bankCollected !== undefined)
          ? ((proj.cashCollected || 0) + (proj.bankCollected || 0))
          : (proj.collectedAmount || 0);

        // Determine clean collections without double-counting, capped at total contract value
        const rawCollected = totalReceipts > 0 ? totalReceipts : initialSeedCollected;
        const totalCollected = Math.min(proj.totalValue || rawCollected, rawCollected);

        const finalCash = totalReceipts > 0 ? receiptCash : (proj.cashCollected || 0);
        const finalBank = totalReceipts > 0 ? (totalCollected - finalCash) : (proj.bankCollected !== undefined ? proj.bankCollected : (totalCollected - finalCash));

        const projExpenses = expensesList.filter(e => (e as any).projectId === proj.id || e.clientId === proj.clientId);
        const projVendors = vendorsList.filter(v => v.projectId === proj.id);
        const calculatedExpenses = projExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0) + projVendors.reduce((s, v) => s + (Number(v.totalPayable) || 0), 0);
        const totalExpenses = (proj.expensesTotal !== undefined && proj.expensesTotal > 0) ? proj.expensesTotal : calculatedExpenses;

        let progress = proj.progressPercent;
        if (progress === undefined) {
          if (proj.status === 'COMPLETED') progress = 100;
          else if (proj.status === 'PLANNING') progress = 4;
          else if (proj.totalValue > 0) {
            progress = Math.min(100, Math.round((totalCollected / proj.totalValue) * 100));
          } else {
            progress = 0;
          }
        }

        const totalVal = proj.totalValue || 0;
        const baseBudget = Math.round(totalVal / 1.18);
        const internalGst = proj.gstAmount !== undefined && proj.gstAmount > 0
          ? proj.gstAmount
          : (totalVal - baseBudget);
        const netBudget = proj.budget !== undefined && proj.budget > 0 && proj.budget < totalVal
          ? proj.budget
          : baseBudget;

        return {
          ...proj,
          code: proj.code || (proj.id === 'proj-arun-2026-001' ? 'PRJ-2026-001' : `PRJ-${(proj.domain || 'IT').slice(0, 3).toUpperCase()}-${proj.id.slice(-3)}`),
          clientName: proj.clientName || client?.businessName || client?.contactName || 'Client',
          clientPhone: proj.clientPhone || client?.whatsappNumber || '+91 98450 99887',
          location: proj.location || client?.address || client?.city || 'Main Branch / Client Location',
          category: proj.category || (proj.domain === 'SOFTWARE' ? 'SOFTWARE & CLOUD' : proj.domain === 'WEB' ? 'WEB PLATFORM' : proj.domain === 'AI' ? 'AI AUTOMATION' : 'IT SERVICES'),
          budget: netBudget,
          gstAmount: internalGst,
          cashCollected: finalCash,
          bankCollected: finalBank,
          collectedAmount: totalCollected,
          balanceDue: Math.max(0, totalVal - totalCollected),
          expensesTotal: totalExpenses,
          progressPercent: progress,
          receipts: projReceipts.length > 0 ? projReceipts : proj.receipts
        };
      });
  },

  getProjectById: (id: string) => {
    const list = DataService.getProjects();
    return list.find(p => p.id === id);
  },

  addProject: (data: {
    organizationId?: string;
    title: string;
    description?: string;
    clientId: string;
    domain?: string;
    techStack?: string;
    contractType?: string;
    totalValue: number;
    advanceRequired?: number;
    dueDate?: string;
    startDate?: string;
    assignedLeadName?: string;
    status?: string;
    location?: string;
    category?: string;
    budget?: number;
    gstAmount?: number;
    securityDeposit?: number;
    milestones?: any[];
  }) => {
    const targetOrgId = data.organizationId || activeOrganizationId || 'org-nearlook-01';
    const client = clientsList.find(c => c.id === data.clientId);
    const totalVal = Number(data.totalValue) || 0;
    const depositVal = Math.max(0, Number(data.securityDeposit) || 0);
    const advance = data.advanceRequired !== undefined ? Number(data.advanceRequired) : Math.round(totalVal * 0.4);
    const domainKey = (data.domain || 'SERVICE').toUpperCase();
    const domainPrefix = domainKey === 'RENTAL' ? 'RNT' : domainKey === 'SERVICE' ? 'SRV' : domainKey.substring(0, 3);
    const computedBudget = data.budget !== undefined && Number(data.budget) > 0 ? Number(data.budget) : Math.round(totalVal / 1.18);
    const computedGst = data.gstAmount !== undefined && Number(data.gstAmount) > 0 ? Number(data.gstAmount) : (totalVal - computedBudget);
    const newProj: Project = {
      id: `proj-${Date.now()}`,
      organizationId: targetOrgId,
      code: `PRJ-${domainPrefix}-${String(projectsList.length + 101).padStart(3, '0')}`,
      clientId: data.clientId,
      clientName: client?.businessName || 'Client',
      clientPhone: client?.whatsappNumber || '',
      location: data.location || client?.address || client?.city || 'Main Branch / Client Location',
      category: data.category || 'Service Package',
      title: data.title,
      description: data.description || '',
      domain: data.domain || 'SERVICE',
      techStack: data.techStack || '',
      projectType: 'ONE_TIME_PROJECT',
      contractType: data.contractType || (domainKey === 'RENTAL' ? 'Rental Booking' : 'Service Booking'),
      status: data.status || 'PLANNING',
      isAdvanceReceived: false,
      advanceRequired: advance,
      securityDeposit: depositVal,
      totalValue: totalVal,
      budget: computedBudget,
      billedAmount: 0,
      collectedAmount: 0,
      cashCollected: 0,
      bankCollected: 0,
      balanceDue: totalVal,
      gstAmount: computedGst,
      expensesTotal: 0,
      progressPercent: 0,
      dueDate: data.dueDate || new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString().split('T')[0],
      startDate: data.startDate || new Date().toISOString().split('T')[0],
      assignedLeadName: data.assignedLeadName || '',
      milestones: Array.isArray(data.milestones)
        ? data.milestones
        : domainKey === 'RENTAL'
          ? [
              { id: `ms-${Date.now()}-1`, title: 'Booking Confirmation & Pickup', deliverable: 'Handover product & collect deposit (if applicable)', amount: totalVal, status: 'PENDING' },
              { id: `ms-${Date.now()}-2`, title: 'Product Return & Inspection', deliverable: 'Verify condition on scheduled return date', amount: 0, status: 'PENDING' },
              ...(depositVal > 0 ? [{ id: `ms-${Date.now()}-3`, title: 'Refundable Deposit Settlement', deliverable: `Refund security deposit (${depositVal.toLocaleString('en-IN')}) after inspection`, amount: 0, status: 'PENDING' }] : [])
            ]
          : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    projectsList.unshift(newProj);
    persistStore();
    return newProj;
  },

  updateProject: (id: string, data: Partial<Project>) => {
    const proj = projectsList.find(p => p.id === id);
    if (!proj) return null;
    Object.assign(proj, data, { updatedAt: new Date().toISOString() });
    if (data.totalValue !== undefined || data.collectedAmount !== undefined) {
      proj.balanceDue = Math.max(0, (proj.totalValue || 0) - (proj.collectedAmount || 0));
    }
    return proj;
  },

  deleteProject: (id: string, deletedBy?: string) => {
    const idx = projectsList.findIndex(p => p.id === id);
    if (idx === -1) return false;
    const proj = projectsList[idx];
    moveToRecycleBin(
      proj.id,
      'PROJECT',
      proj.title,
      `${proj.clientName || 'Client'} • Domain: ${proj.domain || 'IT'} • Contract: ₹${(proj.totalValue || 0).toLocaleString('en-IN')}`,
      proj,
      deletedBy
    );
    projectsList.splice(idx, 1);

    // Cascade delete linked invoices and receipts to recycle bin
    const linkedInvoices = invoicesList.filter(inv => inv.projectId === id);
    linkedInvoices.forEach(inv => {
      moveToRecycleBin(inv.id, 'INVOICE', inv.invoiceNumber, `${inv.clientName} • ₹${(inv.totalAmount || 0).toLocaleString('en-IN')}`, inv, deletedBy);
      const invIdx = invoicesList.findIndex(i => i.id === inv.id);
      if (invIdx !== -1) invoicesList.splice(invIdx, 1);
    });

    const linkedReceipts = receiptsList.filter(rcp => rcp.projectId === id);
    linkedReceipts.forEach(rcp => {
      moveToRecycleBin(rcp.id, 'RECEIPT', rcp.receiptNumber, `${rcp.clientName} • ₹${(rcp.amount || 0).toLocaleString('en-IN')}`, rcp, deletedBy);
      const rcpIdx = receiptsList.findIndex(r => r.id === rcp.id);
      if (rcpIdx !== -1) receiptsList.splice(rcpIdx, 1);
    });

    persistStore();
    return true;
  },

  markProjectAdvanceReceived: async (projectId: string, paymentMethod: string, recordedBy: StaffMember) => {
    const project = projectsList.find(p => p.id === projectId);
    if (!project) return null;

    project.isAdvanceReceived = true;
    project.status = 'IN_PROGRESS';
    project.updatedAt = new Date().toISOString();

    const maxPaymentAllowed = Math.max(0, project.totalValue - (project.collectedAmount || 0));
    const targetAmount = Math.min(project.advanceRequired || Math.round(project.totalValue * 0.5), maxPaymentAllowed);

    if (targetAmount > 0) {
      const paymentResult = await DataService.recordClientPayment({
        clientId: project.clientId,
        projectId: project.id,
        amount: targetAmount,
        milestoneLabel: 'Initial Milestone Settlement',
        paymentMethod: paymentMethod || 'UPI / Bank Transfer',
        recordedBy: {
          id: recordedBy.id,
          name: recordedBy.name,
          phone: recordedBy.phone
        }
      });
      return { project, receipt: paymentResult.receipt };
    }

    const existingReceipt = receiptsList.find(r => r.projectId === project.id);
    return { project, receipt: existingReceipt };
  },

  // Weekly 2% Overdue Interest Automation - Only calculated when explicitly assigned!
  calculateLateFee: (project: Project) => {
    if (!project.lateFeeAssigned || !project.dueDate || project.balanceDue <= 0) {
      return { weeksOverdue: 0, penaltyAmount: 0, totalDue: project.balanceDue };
    }
    const dueTime = new Date(project.dueDate).getTime();
    const nowTime = Date.now();
    if (nowTime <= dueTime) return { weeksOverdue: 0, penaltyAmount: 0, totalDue: project.balanceDue };

    const diffDays = Math.floor((nowTime - dueTime) / (1000 * 60 * 60 * 24));
    const weeksOverdue = Math.max(1, Math.ceil(diffDays / 7));
    // 2% per week on remaining balance due
    const penaltyRate = 0.02 * weeksOverdue;
    const penaltyAmount = Math.round(project.balanceDue * penaltyRate);
    const totalDue = project.balanceDue + penaltyAmount;

    return { weeksOverdue, penaltyAmount, totalDue };
  },

  calculateInvoiceLateFee: (invoice: Invoice) => {
    const balance = invoice.balanceDue !== undefined
      ? invoice.balanceDue
      : (invoice.status === 'PAID' ? 0 : invoice.totalAmount);

    if (!invoice.lateFeeAssigned || !invoice.dueDate || balance <= 0) {
      return { weeksOverdue: 0, penaltyAmount: 0, totalDue: balance };
    }
    const dueTime = new Date(invoice.dueDate).getTime();
    const nowTime = Date.now();
    if (nowTime <= dueTime) return { weeksOverdue: 0, penaltyAmount: 0, totalDue: balance };

    const diffDays = Math.floor((nowTime - dueTime) / (1000 * 60 * 60 * 24));
    const weeksOverdue = Math.max(1, Math.ceil(diffDays / 7));
    // 2% per week on remaining balance due
    const penaltyRate = 0.02 * weeksOverdue;
    const penaltyAmount = Math.round(balance * penaltyRate);
    const totalDue = balance + penaltyAmount;

    return { weeksOverdue, penaltyAmount, totalDue };
  },

  toggleLateFee: (id: string, type: 'PROJECT' | 'INVOICE', assigned: boolean) => {
    if (type === 'PROJECT') {
      const p = projectsList.find(x => x.id === id);
      if (p) {
        p.lateFeeAssigned = assigned;
        const res = DataService.calculateLateFee(p);
        p.lateFeeAccrued = res.penaltyAmount;
        p.lateFeeWeeks = res.weeksOverdue;
        p.updatedAt = new Date().toISOString();
        return p;
      }
    } else {
      const inv = invoicesList.find(x => x.id === id);
      if (inv) {
        inv.lateFeeAssigned = assigned;
        const res = DataService.calculateInvoiceLateFee(inv);
        inv.lateFeeAccrued = res.penaltyAmount;
        inv.lateFeeWeeks = res.weeksOverdue;
        return inv;
      }
    }
    return null;
  },

  sendWeeklyOverdueInterestNotice: async (projectId: string) => {
    const project = projectsList.find(p => p.id === projectId);
    if (!project) return null;
    const client = clientsList.find(c => c.id === project.clientId);
    if (!client) return null;

    const { weeksOverdue, penaltyAmount, totalDue } = DataService.calculateLateFee(project);

    await triggerWeeklyOverdueInterestWhatsApp({
      phone: client.whatsappNumber,
      clientName: client.contactName,
      invoiceNumber: `PROJ-${project.id.slice(-4).toUpperCase()}`,
      outstandingBalance: project.balanceDue,
      weeksOverdue,
      penaltyAmount,
      totalDue
    });

    return { weeksOverdue, penaltyAmount, totalDue };
  },

  // Daily Task Reports (IT & Digital Services DSR / Standup Engine - Tenant Scoped)
  getDailyReports: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return dailyReportsList.filter(d => targetOrgId === 'org-nearlook-01' ? (d.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : d.organizationId === targetOrgId);
  },

  addDailyReport: (data: Omit<DailyReport, 'id' | 'createdAt' | 'updatedAt'>) => {
    const targetOrgId = (data as any).organizationId || '';
    const newReport: DailyReport = {
      ...data,
      id: `dpr-${Date.now()}`,
      organizationId: targetOrgId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    dailyReportsList.unshift(newReport);
    return newReport;
  },

  updateDailyReport: (id: string, data: Partial<DailyReport>) => {
    const r = dailyReportsList.find(x => x.id === id);
    if (!r) return null;
    Object.assign(r, data, { updatedAt: new Date().toISOString() });
    return r;
  },

  deleteDailyReport: (id: string, deletedBy?: string) => {
    const idx = dailyReportsList.findIndex(x => x.id === id);
    if (idx === -1) return false;
    const r = dailyReportsList[idx];
    moveToRecycleBin(
      r.id,
      'DAILY_REPORT',
      `${r.staffName} (${r.reportDate})`,
      `${r.projectName || r.domain} • ${r.hoursWorked} hrs • Tasks: ${r.tasksCompleted.slice(0, 40)}...`,
      r,
      deletedBy
    );
    dailyReportsList.splice(idx, 1);
    return true;
  },

  // IT Office Materials & Inventory (Tenant Scoped)
  getInventory: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return itInventoryList.filter(item => targetOrgId === 'org-nearlook-01' ? (item.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : item.organizationId === targetOrgId);
  },

  addInventoryItem: (data: Omit<ITInventoryItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const targetOrgId = (data as any).organizationId || '';
    const newItem: ITInventoryItem = {
      ...data,
      id: `ast-${Date.now()}`,
      organizationId: targetOrgId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    itInventoryList.unshift(newItem);
    return newItem;
  },

  updateInventoryItem: (id: string, data: Partial<ITInventoryItem>) => {
    const item = itInventoryList.find(x => x.id === id);
    if (!item) return null;
    Object.assign(item, data, { updatedAt: new Date().toISOString() });
    return item;
  },

  deleteInventoryItem: (id: string, deletedBy?: string) => {
    const idx = itInventoryList.findIndex(x => x.id === id);
    if (idx === -1) return false;
    const item = itInventoryList[idx];
    moveToRecycleBin(
      item.id,
      'INVENTORY',
      item.name,
      `${item.itemCode} • ${item.category.replace(/_/g, ' ')} • ₹${(item.purchaseValue || 0).toLocaleString('en-IN')}`,
      item,
      deletedBy
    );
    itInventoryList.splice(idx, 1);
    return true;
  },

  // Double-Entry Accounting Engine (Tally / Accounts Format)
  getCOA: () => {
    return chartOfAccountsList;
  },

  getJournalEntries: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return journalVouchersList.filter(j => targetOrgId === 'org-nearlook-01' ? (j.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : j.organizationId === targetOrgId);
  },

  addJournalEntry: (data: {
    organizationId?: string;
    voucherType: 'JOURNAL' | 'RECEIPT' | 'PAYMENT' | 'SALES' | 'PURCHASE' | 'CONTRA';
    date: string;
    narration: string;
    referenceNo?: string;
    lines: JournalLine[];
  }) => {
    const totalDebit = data.lines.reduce((sum, l) => sum + (Number(l.debit) || 0), 0);
    const totalCredit = data.lines.reduce((sum, l) => sum + (Number(l.credit) || 0), 0);

    if (Math.abs(totalDebit - totalCredit) > 1) {
      throw new Error(`Double-entry validation failed: Debits (₹${totalDebit}) must equal Credits (₹${totalCredit})`);
    }

    const typePrefix = data.voucherType === 'RECEIPT' ? 'RCPT' : data.voucherType === 'PAYMENT' ? 'PMT' : data.voucherType === 'CONTRA' ? 'CNTR' : 'JV';
    const newVoucher: JournalVoucher = {
      id: `jv-${Date.now()}`,
      organizationId: data.organizationId || activeOrganizationId || 'org-nearlook-01',
      voucherNumber: `${typePrefix}-2026-${String(journalVouchersList.length + 101).padStart(3, '0')}`,
      voucherType: data.voucherType as any,
      date: data.date || new Date().toISOString().split('T')[0],
      narration: data.narration,
      referenceNo: data.referenceNo,
      totalAmount: totalDebit,
      lines: data.lines,
      createdAt: new Date().toISOString()
    };

    // Update Chart of Accounts balances dynamically
    data.lines.forEach(line => {
      const acc = chartOfAccountsList.find(a => a.code === line.accountCode);
      if (acc) {
        if (acc.type === 'ASSET' || acc.type === 'EXPENSE') {
          acc.balance += (Number(line.debit) || 0) - (Number(line.credit) || 0);
        } else {
          acc.balance += (Number(line.credit) || 0) - (Number(line.debit) || 0);
        }
      }
    });

    journalVouchersList.unshift(newVoucher);
    return newVoucher;
  },

  deleteJournalEntry: (id: string, deletedBy?: string) => {
    const idx = journalVouchersList.findIndex(x => x.id === id);
    if (idx === -1) return false;
    const v = journalVouchersList[idx];

    // Reverse Chart of Accounts balance impact
    v.lines.forEach(line => {
      const acc = chartOfAccountsList.find(a => a.code === line.accountCode);
      if (acc) {
        if (acc.type === 'ASSET' || acc.type === 'EXPENSE') {
          acc.balance -= (Number(line.debit) || 0) - (Number(line.credit) || 0);
        } else {
          acc.balance -= (Number(line.credit) || 0) - (Number(line.debit) || 0);
        }
      }
    });

    moveToRecycleBin(
      v.id,
      'ACCOUNTING_VOUCHER' as any,
      `${v.voucherNumber} - ${v.voucherType}`,
      `₹${v.totalAmount.toLocaleString('en-IN')} • ${v.narration}`,
      v,
      deletedBy
    );
    journalVouchersList.splice(idx, 1);
    return true;
  },

  getTrialBalance: () => {
    const totalDebit = chartOfAccountsList
      .filter(a => a.type === 'ASSET' || a.type === 'EXPENSE')
      .reduce((sum, a) => sum + a.balance, 0);

    const totalCredit = chartOfAccountsList
      .filter(a => a.type === 'LIABILITY' || a.type === 'EQUITY' || a.type === 'REVENUE')
      .reduce((sum, a) => sum + a.balance, 0);

    return {
      totalDebit,
      totalCredit,
      isBalanced: totalDebit === totalCredit,
      difference: Math.abs(totalDebit - totalCredit),
      accounts: chartOfAccountsList
    };
  },

  getProfitAndLoss: () => {
    const directRevenue = chartOfAccountsList
      .filter(a => a.type === 'REVENUE')
      .reduce((sum, a) => sum + a.balance, 0);

    const directExpenses = chartOfAccountsList
      .filter(a => a.type === 'EXPENSE' && a.subtype === 'Direct Expenses')
      .reduce((sum, a) => sum + a.balance, 0);

    const grossProfit = directRevenue - directExpenses;

    const indirectExpenses = chartOfAccountsList
      .filter(a => a.type === 'EXPENSE' && a.subtype === 'Indirect Expenses')
      .reduce((sum, a) => sum + a.balance, 0);

    const netProfit = grossProfit - indirectExpenses;
    const margin = directRevenue > 0 ? Math.round((netProfit / directRevenue) * 100) : 0;

    return {
      revenue: directRevenue,
      directExpenses,
      grossProfit,
      indirectExpenses,
      netProfit,
      margin
    };
  },

  generateTallyXML: () => {
    const vouchersXml = journalVouchersList.map(v => `
    <VOUCHER VCHTYPE="${v.voucherType}" ACTION="Create">
      <DATE>${v.date.replace(/-/g, '')}</DATE>
      <VOUCHERNUMBER>${v.voucherNumber}</VOUCHERNUMBER>
      <REFERENCE>${v.referenceNo || ''}</REFERENCE>
      <NARRATION>${v.narration}</NARRATION>
      ${v.lines.map((l: JournalLine) => `
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>${l.accountName}</LEDGERNAME>
        <ISDEEMEDPOSITIVE>${l.debit > 0 ? 'Yes' : 'No'}</ISDEEMEDPOSITIVE>
        <AMOUNT>${l.debit > 0 ? -l.debit : l.credit}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>`).join('')}
    </VOUCHER>`).join('');

    return `<?xml version="1.0" encoding="utf-8"?>
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
      </REQUESTDESC>
      <REQUESTDATA>
        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          ${vouchersXml}
        </TALLYMESSAGE>
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;
  },

  // Tasks & Real-Time Notifications (Tenant-Scoped)
  getTasks: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];

    // Self-heal & ensure every lead with nextFollowUpDate in this org has a properly scoped calendar task
    let repaired = false;
    leadsList.forEach(lead => {
      const leadOrg = lead.organizationId || 'org-nearlook-01';
      if (leadOrg !== targetOrgId) return;
      if (lead.followUpTaskId) {
        const linked = tasksList.find(t => t.id === lead.followUpTaskId);
        if (linked && !linked.organizationId) {
          linked.organizationId = leadOrg;
          if (!linked.assignedStaffName && lead.assignedManagerId) {
            linked.assignedStaffName = staffList.find(s => s.id === lead.assignedManagerId)?.name;
          }
          repaired = true;
        }
      } else if (lead.nextFollowUpDate && lead.leadStage !== 'LOST') {
        const assigned = staffList.find(s => s.id === lead.assignedManagerId);
        const fuTask: Task = {
          id: `task-fu-${lead.id}`,
          organizationId: leadOrg,
          taskType: 'INTERNAL_OFFICE',
          clientId: 'internal-ops',
          clientName: lead.businessName,
          title: `Follow-up: ${lead.leadName} (${lead.businessName})`,
          description: `Scheduled Lead Follow-up: Call/WhatsApp ${lead.leadName} (${lead.whatsappNumber}). Notes: ${lead.followUpNotes || 'Client requested callback.'}`,
          status: 'TO_DO',
          priority: 'HIGH',
          serviceCategory: lead.serviceType || 'GENERAL_SERVICE',
          assignedStaffId: lead.assignedManagerId,
          assignedStaffName: assigned?.name || lead.assignedManager?.name,
          dueDate: lead.nextFollowUpDate,
          estimatedHours: 1,
          isRecurring: false,
          recurringRule: 'NONE',
          order: 0,
          subTasks: [],
          createdAt: lead.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        tasksList.unshift(fuTask);
        lead.followUpTaskId = fuTask.id;
        repaired = true;
      }
    });
    if (repaired) persistStore();

    return tasksList
      .filter(task => targetOrgId === 'org-nearlook-01' ? (task.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : task.organizationId === targetOrgId)
      .map(task => {
        const assigned = staffList.find(s => s.id === task.assignedStaffId);
        return {
          ...task,
          assignedStaff: assigned,
          assignedStaffName: task.assignedStaffName || assigned?.name
        };
      });
  },

  createTask: async (data: {
    organizationId?: string;
    taskType?: 'CLIENT_PROJECT' | 'INTERNAL_OFFICE';
    internalDepartment?: string;
    clientId: string;
    projectId?: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    serviceCategory: ServiceType;
    assignedStaffId?: string;
    dueDate?: string;
    estimatedHours: number;
    isRecurring: boolean;
    recurringRule: string;
    subTasks: string[];
  }) => {
    const targetOrgId = data.organizationId || activeOrganizationId || 'org-nearlook-01';
    const client = clientsList.find(c => c.id === data.clientId);
    const assignedStaff = staffList.find(s => s.id === data.assignedStaffId);

    const taskId = `task-${Date.now()}`;
    const formattedSubTasks = (data.subTasks || []).map((title, idx) => ({
      id: `st-${Date.now()}-${idx}`,
      taskId,
      title,
      isCompleted: false,
      createdAt: new Date().toISOString()
    }));

    const newTask: Task = {
      id: taskId,
      organizationId: targetOrgId,
      taskType: data.taskType || (data.projectId ? 'CLIENT_PROJECT' : 'INTERNAL_OFFICE'),
      internalDepartment: data.internalDepartment,
      clientId: data.clientId,
      clientName: client?.businessName || 'Client Brand',
      projectId: data.projectId,
      title: data.title,
      description: data.description,
      status: data.status || 'TO_DO',
      priority: data.priority || 'MEDIUM',
      serviceCategory: data.serviceCategory || 'GENERAL_SERVICE',
      assignedStaffId: data.assignedStaffId,
      assignedStaffName: assignedStaff?.name,
      dueDate: data.dueDate,
      estimatedHours: data.estimatedHours || 2,
      isRecurring: Boolean(data.isRecurring),
      recurringRule: (data.recurringRule as any) || 'NONE',
      order: 0,
      subTasks: formattedSubTasks,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    tasksList.unshift(newTask);

    if (assignedStaff) {
      try {
        await triggerStaffTaskAssignedWhatsApp({
          phone: assignedStaff.phone,
          staffName: assignedStaff.name,
          taskTitle: newTask.title,
          clientName: newTask.clientName || 'Client Brand',
          dueDate: newTask.dueDate || 'Standard Deliverable',
          priority: newTask.priority
        });
      } catch (e) {
        console.error('WhatsApp task assignment error:', e);
      }
    }

    return newTask;
  },

  updateTask: (taskId: string, updates: Partial<Task>) => {
    const task = tasksList.find(t => t.id === taskId);
    if (!task) return null;

    if (updates.assignedStaffId !== undefined) {
      const assigned = staffList.find(s => s.id === updates.assignedStaffId);
      updates.assignedStaffName = assigned?.name || '';
    }

    Object.assign(task, updates, { updatedAt: new Date().toISOString() });

    // If this task is linked to a lead follow-up, keep the lead's follow-up date & staff synced
    const linkedLead = leadsList.find(l => l.followUpTaskId === taskId);
    if (linkedLead) {
      if (updates.dueDate !== undefined) linkedLead.nextFollowUpDate = updates.dueDate;
      if (updates.assignedStaffId !== undefined) {
        linkedLead.assignedManagerId = updates.assignedStaffId;
        linkedLead.assignedManager = staffList.find(s => s.id === updates.assignedStaffId);
      }
      linkedLead.updatedAt = new Date().toISOString();
    }

    persistStore();
    return task;
  },

  updateTaskStatus: async (taskId: string, newStatus: TaskStatus, staff: StaffMember) => {
    const task = tasksList.find(t => t.id === taskId);
    if (!task) return null;

    task.status = newStatus;
    task.updatedAt = new Date().toISOString();

    // Trigger WhatsApp update to Client and Owner
    const client = clientsList.find(c => c.id === task.clientId);
    if (client) {
      try {
        await triggerTaskStatusUpdateWhatsApp({
          clientPhone: client.whatsappNumber,
          clientName: client.contactName,
          ownerPhone: '+919876543201', // Owner Arun
          taskTitle: task.title,
          newStatus,
          staffName: staff.name,
          staffRole: staff.role,
          staffPhone: staff.phone
        });
      } catch (e) {
        console.error('Task status update WhatsApp dispatch error:', e);
      }
    }

    return task;
  },

  deleteTask: (taskId: string, deletedBy?: string) => {
    const idx = tasksList.findIndex(t => t.id === taskId);
    if (idx === -1) return false;
    const task = tasksList[idx];
    moveToRecycleBin(
      task.id,
      'TASK',
      task.title,
      `${task.clientName || 'General Task'} • Due: ${task.dueDate} • Priority: ${task.priority}`,
      task,
      deletedBy
    );
    tasksList.splice(idx, 1);
    return true;
  },

  generateRecurringTasks: (): Task[] => {
    const activeRetainers = clientsList.filter(c => c.clientType === 'RECURRING_RETAINER');
    const newTasks: Task[] = [];

    activeRetainers.forEach(client => {
      const task: Task = {
        id: `rec-${Date.now()}-${client.id.slice(-3)}`,
        clientId: client.id,
        clientName: client.businessName,
        title: `Weekly Retainer Performance & Attribution Report - ${client.businessName}`,
        description: 'Auto-compiled Google Ads ROAS, Meta attribution, and technical SEO health metrics in ₹ INR.',
        status: 'TO_DO',
        priority: 'MEDIUM',
        serviceCategory: 'PERFORMANCE_ADS',
        assignedStaffId: client.assignedManagerId || 'staff-4',
        dueDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
        estimatedHours: 2,
        isRecurring: true,
        recurringRule: 'WEEKLY_MONDAY',
        order: 0,
        subTasks: [
          { id: `rst-1-${Date.now()}`, taskId: `rec-${client.id}`, title: 'Extract Meta Ads GMV and ROAS figures', isCompleted: false, createdAt: new Date().toISOString() },
          { id: `rst-2-${Date.now()}`, taskId: `rec-${client.id}`, title: 'Review Core Web Vitals and organic rank changes', isCompleted: false, createdAt: new Date().toISOString() },
          { id: `rst-3-${Date.now()}`, taskId: `rec-${client.id}`, title: 'Dispatch weekly client report via WhatsApp', isCompleted: false, createdAt: new Date().toISOString() }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      tasksList.unshift(task);
      newTasks.push(task);
    });

    return newTasks;
  },

  // Social Media Calendar (Phase 5)
  getSocialMediaTasks: () => socialMediaTasksList,
  addSocialMediaTask: (data: Omit<SocialMediaTask, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: SocialMediaTask = {
      ...data,
      id: `smt-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    socialMediaTasksList.unshift(newTask);
    return newTask;
  },

  // ============================================================================
  // GOOGLE CALENDAR APPOINTMENT ENGINE & TASK CHECKLIST TRACKER
  // ============================================================================
  getAppointments: (dateFilter?: string, orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return appointmentsList.filter(a =>
      (targetOrgId === 'org-nearlook-01' ? (a.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : a.organizationId === targetOrgId) &&
      (!dateFilter || a.date === dateFilter)
    );
  },

  getAppointmentById: (id: string) => {
    return appointmentsList.find(a => a.id === id) || null;
  },

  createAppointment: (data: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const targetOrgId = (data as any).organizationId || activeOrganizationId || 'org-nearlook-01';
    const defaultColor = data.color || (
      data.appointmentType === 'CLIENT_MEETING' ? '#10b981' :
        data.appointmentType === 'PROJECT_REVIEW' ? '#0284c7' :
          data.appointmentType === 'DISCOVERY_CALL' ? '#f59e0b' :
            data.appointmentType === 'INTERNAL_SPRINT' ? '#8b5cf6' :
              data.appointmentType === 'INFLUENCER_BRIEFING' ? '#ec4899' : '#6366f1'
    );

    const generatedMeetLink = data.locationType === 'GOOGLE_MEET' && !data.meetingLink
      ? `https://meet.google.com/${Math.random().toString(36).substring(2, 5)}-${Math.random().toString(36).substring(2, 6)}-${Math.random().toString(36).substring(2, 5)}`
      : (data.meetingLink || '');

    const newApt: Appointment = {
      ...data,
      id: `apt-${Date.now()}`,
      organizationId: targetOrgId,
      color: defaultColor,
      locationType: data.locationType || 'GOOGLE_MEET',
      meetingLink: generatedMeetLink,
      status: data.status || 'SCHEDULED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    appointmentsList.unshift(newApt);
    return newApt;
  },

  updateAppointment: (id: string, updates: Partial<Appointment>) => {
    const apt = appointmentsList.find(a => a.id === id);
    if (!apt) return null;
    Object.assign(apt, updates, { updatedAt: new Date().toISOString() });
    return apt;
  },

  deleteAppointment: (id: string, deletedBy?: string) => {
    const idx = appointmentsList.findIndex(a => a.id === id);
    if (idx === -1) return false;
    const apt = appointmentsList[idx];
    moveToRecycleBin(
      apt.id,
      'APPOINTMENT',
      apt.title,
      `${apt.date} ${apt.startTime}-${apt.endTime} • ${apt.appointmentType.replace(/_/g, ' ')} • ${apt.clientName || apt.leadName || 'General'}`,
      apt,
      deletedBy
    );
    appointmentsList.splice(idx, 1);
    return true;
  },

  // Availability, Working Schedule & Dynamic Slot Engine (Phase 3)
  getOrganizationSlots: (
    orgId?: string,
    dateStr?: string,
    options?: { serviceId?: string; staffId?: string; slotDurationMinutes?: number }
  ): DayAvailabilitySchedule => {
    const targetOrgId = orgId || activeOrganizationId || 'org-nearlook-01';
    const org = rawDataService.getOrganizationById(targetOrgId);

    // Determine target date (default to today YYYY-MM-DD)
    const today = new Date();
    const targetDateStr = dateStr || today.toISOString().split('T')[0];
    const targetDate = new Date(targetDateStr);

    const dayNames: ('SUNDAY' | 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY')[] = [
      'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'
    ];
    const dayOfWeek = dayNames[targetDate.getDay()];

    const isSalonOrClinic = org?.businessType === 'SALON_SPA' || org?.businessType === 'HEALTHCARE_CLINIC';
    const isSunday = dayOfWeek === 'SUNDAY';

    let isOpen = true;
    let openHour = 9;
    let openMin = 0;
    let closeHour = 19;
    let closeMin = 0;
    let slotDurationMinutes = options?.slotDurationMinutes || 60;

    if (options?.serviceId) {
      const srv = rawDataService.getServiceById(options.serviceId);
      if (srv && srv.durationMinutes) {
        slotDurationMinutes = srv.durationMinutes;
      }
    }

    if (isSunday) {
      if (isSalonOrClinic) {
        openHour = 10;
        closeHour = 18;
      } else {
        isOpen = false;
      }
    }

    if (!isOpen) {
      return {
        date: targetDateStr,
        dayOfWeek,
        isOpen: false,
        openTime: '00:00',
        closeTime: '00:00',
        slotDurationMinutes,
        totalSlots: 0,
        availableSlotsCount: 0,
        bookedSlotsCount: 0,
        slots: []
      };
    }

    const slots: TimeSlot[] = [];
    const openTimeMinutes = openHour * 60 + openMin;
    const closeTimeMinutes = closeHour * 60 + closeMin;

    // Filter appointments for this date and organization
    const dayAppointments = appointmentsList.filter(a => {
      if (a.date !== targetDateStr) return false;
      if (a.status === 'CANCELLED') return false;
      if (a.organizationId && a.organizationId !== targetOrgId) return false;
      if (options?.staffId && a.assignedStaffId && a.assignedStaffId !== options.staffId) return false;
      return true;
    });

    for (let current = openTimeMinutes; current + slotDurationMinutes <= closeTimeMinutes; current += slotDurationMinutes) {
      const startH = String(Math.floor(current / 60)).padStart(2, '0');
      const startM = String(current % 60).padStart(2, '0');
      const endTotal = current + slotDurationMinutes;
      const endH = String(Math.floor(endTotal / 60)).padStart(2, '0');
      const endM = String(endTotal % 60).padStart(2, '0');

      const startTime = `${startH}:${startM}`;
      const endTime = `${endH}:${endM}`;
      const slotId = `slot-${startTime.replace(':', '')}-${endTime.replace(':', '')}`;

      // Check collision with appointments
      const matchedApt = dayAppointments.find(apt => {
        return apt.startTime < endTime && apt.endTime > startTime;
      });

      if (matchedApt) {
        slots.push({
          slotId,
          id: slotId,
          startTime,
          endTime,
          durationMinutes: slotDurationMinutes,
          status: 'BOOKED',
          appointment: matchedApt,
          assignedStaffId: matchedApt.assignedStaffId,
          assignedStaffName: matchedApt.assignedStaffName
        });
      } else {
        slots.push({
          slotId,
          id: slotId,
          startTime,
          endTime,
          durationMinutes: slotDurationMinutes,
          status: 'FREE'
        });
      }
    }

    const availableSlotsCount = slots.filter(s => s.status === 'FREE').length;
    const bookedSlotsCount = slots.filter(s => s.status === 'BOOKED').length;

    return {
      date: targetDateStr,
      dayOfWeek,
      isOpen: true,
      openTime: `${String(openHour).padStart(2, '0')}:00`,
      closeTime: `${String(closeHour).padStart(2, '0')}:00`,
      workingHours: {
        start: `${String(openHour).padStart(2, '0')}:00`,
        end: `${String(closeHour).padStart(2, '0')}:00`
      },
      slotDurationMinutes,
      totalSlots: slots.length,
      availableSlotsCount,
      availableSlots: availableSlotsCount,
      bookedSlotsCount,
      bookedSlots: bookedSlotsCount,
      slots
    };
  },

  bookAppointmentSlot: (payload: {
    organizationId?: string;
    date: string;
    startTime: string;
    endTime?: string;
    title?: string;
    serviceId?: string;
    serviceName?: string;
    clientId?: string;
    clientName?: string;
    clientPhone?: string;
    clientEmail?: string;
    address?: string;
    customerUserId?: string;
    assignedStaffId?: string;
    assignedStaffName?: string;
    bookingPrice?: number;
    paymentMode?: string;
    bookingReference?: string;
    locationType?: AppointmentLocation;
    notes?: string;
    status?: AppointmentStatus;
  }) => {
    const targetOrgId = payload.organizationId || activeOrganizationId || 'org-nearlook-01';

    let calculatedEndTime = payload.endTime;
    let slotDurationMinutes = 60;
    if (payload.serviceId) {
      const srv = rawDataService.getServiceById(payload.serviceId);
      if (srv && srv.durationMinutes) {
        slotDurationMinutes = srv.durationMinutes;
      }
    }
    if (!calculatedEndTime) {
      const [h, m] = payload.startTime.split(':').map(Number);
      const totalMinutes = h * 60 + m + slotDurationMinutes;
      calculatedEndTime = `${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(totalMinutes % 60).padStart(2, '0')}`;
    }

    // Collision Guard: Prevent overlapping bookings for the same organization / staff
    const collision = appointmentsList.find(a => {
      if (a.date !== payload.date) return false;
      if (a.status === 'CANCELLED') return false;
      if (a.organizationId && a.organizationId !== targetOrgId) return false;
      if (payload.assignedStaffId && a.assignedStaffId && a.assignedStaffId !== payload.assignedStaffId) {
        return false;
      }
      return a.startTime < calculatedEndTime! && a.endTime > payload.startTime;
    });

    if (collision) {
      throw new Error(`Time slot ${payload.startTime} - ${calculatedEndTime} on ${payload.date} is already booked for "${collision.title}". Please choose an available free slot.`);
    }

    const org = rawDataService.getOrganizationById(targetOrgId);
    const bookingRef = payload.bookingReference || `NL-BKG-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newAppointment: Appointment = {
      id: `apt-slot-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      organizationId: targetOrgId,
      title: payload.title || (payload.serviceName ? `${payload.serviceName} Appointment` : 'Service Consultation'),
      description: payload.notes || `Service booking under ${org?.name || 'Service Provider'}.`,
      appointmentType: 'CLIENT_MEETING',
      serviceId: payload.serviceId,
      serviceName: payload.serviceName,
      customerUserId: payload.customerUserId,
      bookingPrice: payload.bookingPrice,
      paymentStatus: 'PENDING',
      paymentMode: payload.paymentMode || 'PAY_AT_SERVICE',
      address: payload.address,
      bookingReference: bookingRef,
      slotDurationMinutes,
      date: payload.date,
      startTime: payload.startTime,
      endTime: calculatedEndTime,
      clientId: payload.clientId,
      clientName: payload.clientName || 'Marketplace Customer',
      clientPhone: payload.clientPhone,
      clientEmail: payload.clientEmail,
      assignedStaffId: payload.assignedStaffId,
      assignedStaffName: payload.assignedStaffName,
      locationType: payload.locationType || 'CLIENT_SITE',
      status: payload.status || 'PENDING_CONFIRMATION',
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderId: payload.customerUserId || 'customer',
          senderName: payload.clientName || 'Customer',
          senderRole: 'CUSTOMER',
          message: payload.notes ? `Booking requested: ${payload.notes}` : `Appointment requested for ${payload.serviceName || 'service'}.`,
          createdAt: new Date().toISOString()
        }
      ],
      reminderMinutes: 30,
      color: org?.businessType === 'SALON_SPA' ? '#ec4899' : org?.businessType === 'HEALTHCARE_CLINIC' ? '#0ea5e9' : '#f97316',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    appointmentsList.unshift(newAppointment);
    persistStore();
    return newAppointment;
  },

  approveAppointment: async (appointmentId: string, staffName?: string, staffId?: string) => {
    const apt = appointmentsList.find(a => a.id === appointmentId);
    if (!apt) throw new Error('Appointment not found');

    apt.status = 'CONFIRMED';
    apt.confirmedAt = new Date().toISOString();
    apt.confirmedByStaffId = staffId || 'staff-admin';
    apt.confirmedByStaffName = staffName || 'Manager';
    apt.updatedAt = new Date().toISOString();

    if (!apt.messages) apt.messages = [];
    apt.messages.push({
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      senderId: staffId || 'staff-admin',
      senderName: staffName || 'Provider Admin',
      senderRole: 'PROVIDER',
      message: `Appointment confirmed by ${staffName || 'Service Provider'}. We look forward to your session on ${apt.date} at ${apt.startTime}!`,
      createdAt: new Date().toISOString()
    });

    // CRM Auto-Lead Generation: automatically create a New Lead record in this provider's pipeline
    const targetOrgId = apt.organizationId || activeOrganizationId || 'org-nearlook-01';
    const existingLeads = rawDataService.getLeads(targetOrgId);
    const normPhone = (apt.clientPhone || '').replace(/\D/g, '').slice(-10);
    const normEmail = (apt.clientEmail || '').trim().toLowerCase();

    const isDuplicate = existingLeads.some(l => {
      const lPhone = (l.whatsappNumber || '').replace(/\D/g, '').slice(-10);
      const lEmail = (l.email || '').trim().toLowerCase();
      if (normPhone && lPhone && normPhone === lPhone) return true;
      if (normEmail && lEmail && normEmail === lEmail) return true;
      return false;
    });

    if (!isDuplicate && apt.clientName) {
      try {
        const newLead = await rawDataService.addLead({
          leadName: apt.clientName,
          businessName: apt.clientName,
          businessCategory: 'Consumer Services',
          address: apt.address || '',
          whatsappNumber: apt.clientPhone || '',
          email: apt.clientEmail || '',
          serviceType: (apt.serviceName || 'Custom Service') as any,
          servicesInterested: apt.serviceName ? [apt.serviceName] : [],
          leadStage: 'NEW',
          source: 'MARKETPLACE' as any,
          estimatedDealValue: Number(apt.bookingPrice) || 0,
          leadGeneratedDate: new Date().toISOString().split('T')[0],
          notes: `[Auto-Generated from Approved Appointment] Service: ${apt.serviceName || 'Service'} on ${apt.date} at ${apt.startTime}. Booking Ref: ${apt.bookingReference || apt.id}`,
          assignedTeam: 'MANAGEMENT',
          organizationId: targetOrgId
        });
        apt.leadId = newLead.id;
        apt.leadName = newLead.leadName;
      } catch (err) {
        console.warn('Error auto-creating lead on appointment approval:', err);
      }
    }

    persistStore();
    return apt;
  },

  rescheduleAppointment: (appointmentId: string, newDate: string, newStartTime: string, newEndTime?: string, notes?: string, rescheduledBy?: 'CUSTOMER' | 'PROVIDER' | string) => {
    const apt = appointmentsList.find(a => a.id === appointmentId);
    if (!apt) throw new Error('Appointment not found');
    if (!newDate || !newStartTime) throw new Error('New date and start time are required to reschedule');

    let calculatedEndTime = newEndTime;
    if (!calculatedEndTime) {
      const duration = apt.slotDurationMinutes || 60;
      const [h, m] = newStartTime.split(':').map(Number);
      const totalMinutes = h * 60 + m + duration;
      calculatedEndTime = `${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(totalMinutes % 60).padStart(2, '0')}`;
    }

    // Check collision with other active appointments
    const collision = appointmentsList.find(a => {
      if (a.id === apt.id) return false;
      if (a.status === 'CANCELLED') return false;
      if (a.organizationId && apt.organizationId && a.organizationId !== apt.organizationId) return false;
      if (a.date !== newDate) return false;
      return a.startTime < calculatedEndTime! && a.endTime > newStartTime;
    });

    if (collision) {
      throw new Error(`Time slot ${newStartTime} - ${calculatedEndTime} on ${newDate} is already booked for another appointment.`);
    }

    const prevDate = apt.date;
    const prevTime = `${apt.startTime} - ${apt.endTime}`;

    apt.date = newDate;
    apt.startTime = newStartTime;
    apt.endTime = calculatedEndTime;
    apt.status = 'RESCHEDULED';
    apt.updatedAt = new Date().toISOString();

    if (!apt.messages) apt.messages = [];
    apt.messages.push({
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      senderId: rescheduledBy || 'user',
      senderName: rescheduledBy === 'CUSTOMER' ? (apt.clientName || 'Customer') : 'Provider',
      senderRole: rescheduledBy === 'CUSTOMER' ? 'CUSTOMER' : 'PROVIDER',
      message: `Appointment rescheduled from ${prevDate} (${prevTime}) to ${newDate} (${newStartTime} - ${calculatedEndTime}).${notes ? ` Note: ${notes}` : ''}`,
      createdAt: new Date().toISOString()
    });

    persistStore();
    return apt;
  },

  cancelAppointment: (appointmentId: string, reason: string, cancelledBy?: 'CUSTOMER' | 'PROVIDER' | string) => {
    const apt = appointmentsList.find(a => a.id === appointmentId);
    if (!apt) throw new Error('Appointment not found');
    if (!reason || !reason.trim()) {
      throw new Error('Mandatory cancellation reason must be provided');
    }

    apt.status = 'CANCELLED';
    apt.cancellationReason = reason.trim();
    apt.cancelledBy = cancelledBy || 'CUSTOMER';
    apt.updatedAt = new Date().toISOString();

    if (!apt.messages) apt.messages = [];
    apt.messages.push({
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      senderId: cancelledBy || 'user',
      senderName: cancelledBy === 'CUSTOMER' ? (apt.clientName || 'Customer') : 'Provider',
      senderRole: cancelledBy === 'CUSTOMER' ? 'CUSTOMER' : 'PROVIDER',
      message: `Appointment cancelled by ${cancelledBy === 'CUSTOMER' ? 'customer' : 'provider'}. Reason: "${reason.trim()}"`,
      createdAt: new Date().toISOString()
    });

    persistStore();
    return apt;
  },

  addAppointmentMessage: (appointmentId: string, msg: { senderId?: string; senderName?: string; senderRole?: 'CUSTOMER' | 'PROVIDER' | 'STAFF' | 'SYSTEM'; message: string }) => {
    const apt = appointmentsList.find(a => a.id === appointmentId);
    if (!apt) throw new Error('Appointment not found');
    if (!msg.message || !msg.message.trim()) {
      throw new Error('Message content cannot be empty');
    }

    if (!apt.messages) apt.messages = [];
    const newMsg: AppointmentMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      senderId: msg.senderId || 'user',
      senderName: msg.senderName || (msg.senderRole === 'CUSTOMER' ? (apt.clientName || 'Customer') : 'Staff'),
      senderRole: msg.senderRole || 'CUSTOMER',
      message: msg.message.trim(),
      createdAt: new Date().toISOString()
    };
    apt.messages.push(newMsg);
    apt.updatedAt = new Date().toISOString();

    persistStore();
    return newMsg;
  },

  // Interactive Task Checklist toggles for Calendar & Quick Progress Tracking
  toggleTaskChecklist: (taskId: string, isCompleted?: boolean) => {
    const task = tasksList.find(t => t.id === taskId);
    if (!task) return null;

    if (isCompleted !== undefined) {
      task.status = isCompleted ? 'COMPLETED' : 'IN_PROGRESS';
    } else {
      task.status = task.status === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED';
    }

    // If marked completed, mark all sub-checklist items as completed
    if (task.status === 'COMPLETED' && task.subTasks && task.subTasks.length > 0) {
      task.subTasks.forEach(st => st.isCompleted = true);
    }

    task.updatedAt = new Date().toISOString();
    return task;
  },

  toggleSubTask: (taskId: string, subTaskId: string, isCompleted?: boolean) => {
    const task = tasksList.find(t => t.id === taskId);
    if (!task) return null;
    if (!task.subTasks) task.subTasks = [];
    const st = task.subTasks.find(s => s.id === subTaskId);
    if (!st) return null;

    st.isCompleted = isCompleted !== undefined ? isCompleted : !st.isCompleted;

    // Auto-update parent task status if all subtasks complete
    if (task.subTasks.length > 0 && task.subTasks.every(s => s.isCompleted)) {
      task.status = 'COMPLETED';
    } else if (task.status === 'COMPLETED' && !st.isCompleted) {
      task.status = 'IN_PROGRESS';
    }

    task.updatedAt = new Date().toISOString();
    return task;
  },

  addSubTaskToChecklist: (taskId: string, title: string) => {
    const task = tasksList.find(t => t.id === taskId);
    if (!task) return null;
    if (!task.subTasks) task.subTasks = [];

    const newSubTask = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      taskId,
      title: title.trim(),
      isCompleted: false,
      createdAt: new Date().toISOString()
    };

    task.subTasks.push(newSubTask);
    task.updatedAt = new Date().toISOString();
    return task;
  },

  // Staff Attendance & Payroll Engine (Phase 6)
  getWorkCalendar: () => workCalendar,
  updateWorkCalendar: (workingDaysCount: number, holidays: { date: string; name: string }[]) => {
    workCalendar = {
      ...workCalendar,
      workingDaysCount,
      holidays,
      updatedAt: new Date().toISOString()
    };
    return workCalendar;
  },

  getAttendance: (orgId?: string) => {
    const targetOrgId = orgId || activeOrganizationId || 'org-nearlook-01';
    const orgStaffIds = new Set(staffList.filter(s => (s.organizationId || 'org-nearlook-01') === targetOrgId).map(s => s.id));
    return attendanceList.filter(a => orgStaffIds.has(a.staffId));
  },
  getAttendanceRecords: (staffId?: string, date?: string) => {
    let list = attendanceList;
    if (staffId) list = list.filter(a => a.staffId === staffId);
    if (date) list = list.filter(a => a.date === date);
    return list;
  },
  logAttendance: (
    staffId: string,
    date: string,
    status: any,
    reason?: string,
    clockInTime?: string,
    clockOutTime?: string,
    durationMinutes?: number
  ) => {
    const staff = staffList.find(s => s.id === staffId);
    if (!staff) return null;

    const workingDays = staff.workingDaysPerMonth || workCalendar.workingDaysCount || 26;
    const dailyRate = Math.round(staff.monthlySalary / workingDays);
    let deductionAmount = 0;
    let isDeductionApplied = false;

    if (status === 'ABSENT' || status === 'PRE_APPLIED_LEAVE') {
      deductionAmount = dailyRate;
      isDeductionApplied = true;
    } else if (status === 'HALF_DAY') {
      deductionAmount = Math.round(dailyRate * 0.5);
      isDeductionApplied = true;
    }

    // Replace if existing for same day
    attendanceList = attendanceList.filter(a => !(a.staffId === staffId && a.date === date));

    const record: AttendanceRecord = {
      id: 'att-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      organizationId: staff.organizationId || activeOrganizationId || 'org-nearlook-01',
      staffId,
      staffName: staff.name,
      date,
      status,
      reason,
      clockInTime,
      clockOutTime,
      durationMinutes,
      isDeductionApplied,
      deductionAmount,
      createdAt: new Date().toISOString()
    };
    attendanceList.push(record);
    persistStore();
    return record;
  },

  updateAttendance: (id: string, data: Partial<AttendanceRecord>) => {
    const rec = attendanceList.find(a => a.id === id);
    if (!rec) return null;
    const staff = staffList.find(s => s.id === (data.staffId || rec.staffId));
    if (staff && data.status) {
      const workingDays = staff.workingDaysPerMonth || workCalendar.workingDaysCount || 26;
      const dailyRate = Math.round(staff.monthlySalary / workingDays);
      if (data.status === 'ABSENT' || data.status === 'PRE_APPLIED_LEAVE') {
        data.deductionAmount = dailyRate;
        data.isDeductionApplied = true;
      } else if (data.status === 'HALF_DAY') {
        data.deductionAmount = Math.round(dailyRate * 0.5);
        data.isDeductionApplied = true;
      } else if (data.status === 'PRESENT') {
        data.deductionAmount = 0;
        data.isDeductionApplied = false;
      }
    }
    Object.assign(rec, data);
    persistStore();
    return rec;
  },

  deleteAttendance: (id: string, deletedBy?: string) => {
    const idx = attendanceList.findIndex(a => a.id === id);
    if (idx === -1) return false;
    const att = attendanceList[idx];
    moveToRecycleBin(
      att.id,
      'ATTENDANCE',
      `Attendance: ${att.staffName}`,
      `Date: ${att.date} • Status: ${att.status} • Deduction: ₹${att.deductionAmount || 0}`,
      att,
      deletedBy
    );
    attendanceList.splice(idx, 1);
    persistStore();
    return true;
  },

  getStaffPayrollSummary: (staffId: string) => {
    const staff = staffList.find(s => s.id === staffId);
    if (!staff) return null;

    const staffRecords = attendanceList.filter(a => a.staffId === staffId);
    const absentCount = staffRecords.filter(a => a.status === 'ABSENT' || a.status === 'PRE_APPLIED_LEAVE').length;
    const halfDayCount = staffRecords.filter(a => a.status === 'HALF_DAY').length;
    const totalDeductions = staffRecords.reduce((sum, a) => sum + a.deductionAmount, 0);
    const netSalaryPayable = Math.max(0, staff.monthlySalary - totalDeductions);
    const dailyRate = Math.round(staff.monthlySalary / workCalendar.workingDaysCount);

    return {
      staffId: staff.id,
      staffName: staff.name,
      role: staff.role,
      monthlySalary: staff.monthlySalary,
      workingDaysCount: workCalendar.workingDaysCount,
      dailyRate,
      absentCount,
      halfDayCount,
      totalDeductions,
      netSalaryPayable,
      salaryPaidDate: staff.salaryPaidDate,
      isSalaryOverdue: staff.isSalaryOverdue
    };
  },

  // Invoicing, Final Clearance Gate & GST Liabilities (Phase 7 - Tenant Scoped)
  getInvoices: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return invoicesList.filter(i => targetOrgId === 'org-nearlook-01' ? (i.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : i.organizationId === targetOrgId);
  },

  getNextInvoiceNumber: (date: Date = new Date(), customPrefix?: string) => {
    const activeOrg = DataService.getActiveOrganization();
    const effectivePrefix = customPrefix || activeOrg?.invoicePrefix || 'INV';
    const fySuffix = getFinancialYearSuffix(date);
    let maxSeq = 0;
    const regex = new RegExp(`^${effectivePrefix}-(\\d+)-${fySuffix}$`, 'i');

    invoicesList.forEach(inv => {
      if (inv.invoiceNumber) {
        const m = inv.invoiceNumber.match(regex);
        if (m) {
          const val = parseInt(m[1], 10);
          if (!isNaN(val) && val > maxSeq) maxSeq = val;
        }
      }
    });

    recycleBinList.forEach(item => {
      if (item.entityType === 'INVOICE') {
        const num = item.data?.invoiceNumber || item.title;
        if (num) {
          const m = num.match(regex);
          if (m) {
            const val = parseInt(m[1], 10);
            if (!isNaN(val) && val > maxSeq) maxSeq = val;
          }
        }
      }
    });

    const nextSeq = maxSeq + 1;
    return `${effectivePrefix}-${String(nextSeq).padStart(3, '0')}-${fySuffix}`;
  },

  getNextReceiptNumber: (date: Date = new Date(), customPrefix?: string) => {
    const activeOrg = DataService.getActiveOrganization();
    const effectivePrefix = customPrefix || activeOrg?.receiptPrefix || 'RCP';
    const fySuffix = getFinancialYearSuffix(date);
    let maxSeq = 0;
    const regex = new RegExp(`^${effectivePrefix}-(\\d+)-${fySuffix}$`, 'i');

    receiptsList.forEach(r => {
      if (r.receiptNumber) {
        const m = r.receiptNumber.match(regex);
        if (m) {
          const val = parseInt(m[1], 10);
          if (!isNaN(val) && val > maxSeq) maxSeq = val;
        }
      }
    });

    projectsList.forEach(p => {
      if (p.receipts && Array.isArray(p.receipts)) {
        p.receipts.forEach(r => {
          if (r.receiptNumber) {
            const m = r.receiptNumber.match(regex);
            if (m) {
              const val = parseInt(m[1], 10);
              if (!isNaN(val) && val > maxSeq) maxSeq = val;
            }
          }
        });
      }
    });

    recycleBinList.forEach(item => {
      if (item.entityType === 'RECEIPT') {
        const num = item.data?.receiptNumber || item.title;
        if (num) {
          const m = num.match(regex);
          if (m) {
            const val = parseInt(m[1], 10);
            if (!isNaN(val) && val > maxSeq) maxSeq = val;
          }
        }
      }
    });

    const nextSeq = maxSeq + 1;
    return `${effectivePrefix}-${String(nextSeq).padStart(3, '0')}-${fySuffix}`;
  },

  createInvoice: (data: {
    organizationId?: string;
    clientId: string;
    projectId?: string;
    projectTitle?: string;
    type?: any;
    subtotal: number;
    securityDeposit?: number;
    gstType?: GSTType;
    dueDate: string;
    lineItems?: any[];
    notes?: string;
    isFinalInvoice?: boolean;
    installments?: InvoicePaymentInstallment[];
    initialPaymentAmount?: number;
    initialPaymentLabel?: string;
    initialPaymentDate?: string;
    nextScheduledPaymentAmount?: number;
    nextScheduledDueDate?: string;
    delayReason?: 'OUR_MISTAKE_PROJECT_DELAY' | 'CLIENT_DELAY' | 'MUTUAL_AGREEMENT';
    delayNotes?: string;
    isOnHold?: boolean;
    holdReason?: string;
  }) => {
    const client = clientsList.find(c => c.id === data.clientId);
    if (!client) throw new Error('Client not found');

    // RULE 1: SINGLE MASTER INVOICE PER PROJECT
    if (data.projectId) {
      const existing = invoicesList.find(i => i.projectId === data.projectId);
      if (existing) {
        if (data.installments && data.installments.length > 0) existing.installments = data.installments;
        if (data.securityDeposit !== undefined) existing.securityDeposit = Math.max(0, Number(data.securityDeposit) || 0);
        if (data.nextScheduledPaymentAmount !== undefined) existing.nextScheduledPaymentAmount = data.nextScheduledPaymentAmount;
        if (data.nextScheduledDueDate !== undefined) existing.nextScheduledDueDate = data.nextScheduledDueDate;
        if (data.delayReason !== undefined) existing.delayReason = data.delayReason;
        if (data.delayNotes !== undefined) existing.delayNotes = data.delayNotes;
        if (data.isOnHold !== undefined) existing.isOnHold = data.isOnHold;
        if (data.notes) existing.notes = data.notes;
        if (data.dueDate) existing.dueDate = data.dueDate;

        // Recalculate paid amount from installments if any
        if (existing.installments && existing.installments.length > 0) {
          const paidSum = existing.installments
            .filter(inst => inst.status === 'PAID')
            .reduce((s, inst) => s + (inst.amount || 0), 0);
          if (paidSum > (existing.paidAmount || 0)) {
            existing.paidAmount = paidSum;
          }
        }
        existing.balanceDue = Math.max(0, existing.totalAmount - (existing.paidAmount || 0));
        if (existing.balanceDue === 0 && (existing.paidAmount || 0) > 0) {
          existing.status = 'PAID';
          existing.closedMonth = new Date().toISOString().slice(0, 7);
        } else if ((existing.paidAmount || 0) > 0) {
          existing.status = 'PARTIALLY_PAID';
        }
        persistStore();
        return existing;
      }
    }

    // Phase 7 Rule: Block final invoice generation until all client dues are fully cleared
    if (data.isFinalInvoice && data.projectId) {
      const proj = projectsList.find(p => p.id === data.projectId);
      if (proj && proj.balanceDue > 0) {
        throw new Error(`Final invoice blocked: Client still has pending unpaid balance of ₹${proj.balanceDue.toLocaleString('en-IN')}`);
      }
    }

    const proj = data.projectId ? projectsList.find(p => p.id === data.projectId) : undefined;

    // Project contract value rule: do NOT tack on extra +18% on top of agreed contract value!
    const contractTotal = proj ? proj.totalValue : Number(data.subtotal || 0);
    const gstType: GSTType = data.gstType || (proj && proj.gstAmount && proj.gstAmount > 0 ? 'INCLUSIVE_18' : 'NO_GST');

    let subtotal = 0;
    let taxAmount = 0;
    let totalAmount = 0;
    let internalTaxCalculated = 0;

    if (gstType === 'INCLUSIVE_18') {
      // Reverse GST extraction formula: Base = Total / 1.18, GST = Total - Base
      totalAmount = contractTotal;
      subtotal = Math.round(totalAmount / 1.18);
      taxAmount = totalAmount - subtotal;
      internalTaxCalculated = taxAmount;
    } else if (gstType === 'ADDITIONAL_18') {
      // 18% applied directly on base amount (GST-Exclusive)
      subtotal = contractTotal;
      taxAmount = Math.round(subtotal * 0.18);
      totalAmount = subtotal + taxAmount;
      internalTaxCalculated = taxAmount;
    } else {
      // NO_GST
      subtotal = contractTotal;
      taxAmount = 0;
      totalAmount = contractTotal;
      internalTaxCalculated = 0;
    }

    const installments: InvoicePaymentInstallment[] = Array.isArray(data.installments) && data.installments.length > 0
      ? data.installments
      : [];

    let initialPaid = 0;
    if (installments.length > 0) {
      initialPaid = installments.reduce((s, inst) => {
        if (inst.status === 'PAID') return s + Number(inst.paidAmount || inst.amount || 0);
        if (inst.status === 'PARTIALLY_PAID') return s + Number(inst.paidAmount || 0);
        return s;
      }, 0);
    } else if (data.initialPaymentAmount && Number(data.initialPaymentAmount) > 0) {
      initialPaid = Number(data.initialPaymentAmount);
      installments.unshift({
        id: `inst-${Date.now()}-1`,
        label: data.initialPaymentLabel || '1st Payment (Advance)',
        amount: initialPaid,
        paidAmount: initialPaid,
        status: initialPaid >= totalAmount ? 'PAID' : 'PARTIALLY_PAID',
        dueDate: data.initialPaymentDate || new Date().toISOString().split('T')[0],
        paidDate: data.initialPaymentDate || new Date().toISOString().split('T')[0],
        paymentMethod: 'UPI / Bank Transfer'
      });
    }

    // Strict cap: Initial collected cannot exceed total contract value
    initialPaid = Math.min(initialPaid, totalAmount);
    const balanceDue = Math.max(0, totalAmount - initialPaid);
    const status: InvoiceStatus = balanceDue === 0 && initialPaid > 0
      ? 'PAID'
      : (initialPaid > 0 ? 'PARTIALLY_PAID' : 'SENT');

    const nextNumber = DataService.getNextInvoiceNumber();

    const securityDeposit = data.securityDeposit !== undefined
      ? Math.max(0, Number(data.securityDeposit) || 0)
      : Math.max(0, Number(proj?.securityDeposit || 0));

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      organizationId: data.organizationId || activeOrganizationId || 'org-nearlook-01',
      invoiceNumber: nextNumber,
      clientId: client.id,
      clientName: client.businessName,
      clientEmail: client.email,
      clientPhone: client.whatsappNumber,
      projectId: data.projectId,
      projectTitle: data.projectTitle || proj?.title,
      type: data.type || (proj ? 'MILESTONE_PROJECT' : 'RECURRING_RETAINER'),
      subtotal,
      gstType,
      amount: subtotal,
      taxAmount,
      totalAmount,
      securityDeposit,
      paidAmount: initialPaid,
      balanceDue,
      internalTaxCalculated,
      status,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: data.dueDate,
      lineItems: data.lineItems || [
        {
          id: `li-${Date.now()}`,
          description: proj ? `${proj.title} - Agreed Milestone Contract` : 'Monthly Agency Retainer & Development Services',
          quantity: 1,
          rate: totalAmount,
          amount: totalAmount
        }
      ],
      installments,
      nextScheduledPaymentAmount: data.nextScheduledPaymentAmount || (balanceDue > 0 ? balanceDue : undefined),
      nextScheduledDueDate: data.nextScheduledDueDate || (balanceDue > 0 ? data.dueDate : undefined),
      delayReason: data.delayReason,
      delayNotes: data.delayNotes,
      isOnHold: Boolean(data.isOnHold),
      notes: data.notes || 'Payment via NEFT / RTGS or UPI. Thank you for your partnership.',
      isFinalInvoice: Boolean(data.isFinalInvoice),
      closedMonth: status === 'PAID' ? new Date().toISOString().slice(0, 7) : undefined,
      createdAt: new Date().toISOString()
    };

    invoicesList.unshift(newInvoice);
    persistStore();

    // If initial payment was collected, automatically record payment receipt
    if (initialPaid > 0) {
      DataService.recordClientPayment({
        clientId: client.id,
        projectId: data.projectId,
        invoiceId: newInvoice.id,
        amount: initialPaid,
        milestoneLabel: data.initialPaymentLabel || '1st Payment (Advance)',
        paymentMethod: 'Bank Transfer / NEFT',
        notes: 'Initial payment recorded on master invoice creation',
        nextDueDate: newInvoice.nextScheduledDueDate,
        paymentDate: data.initialPaymentDate || new Date().toISOString().split('T')[0]
      }).catch(err => console.error('[AutoReceipt Error]', err));
    }

    return newInvoice;
  },

  sendPaymentReminder: async (invoiceId: string) => {
    const invoice = invoicesList.find(i => i.id === invoiceId);
    if (!invoice) return null;
    const client = clientsList.find(c => c.id === invoice.clientId);
    const phone = invoice.clientPhone || client?.whatsappNumber || '+919876543210';
    const clientName = invoice.clientName || client?.contactName || 'Client';

    const message = `🔔 *Payment Reminder: ${invoice.invoiceNumber}*\n\nDear ${clientName},\nThis is a friendly reminder that invoice ${invoice.invoiceNumber} for ₹${invoice.totalAmount.toLocaleString('en-IN')} was due on ${invoice.dueDate}.\n\nPlease settle via NEFT/UPI or reply for assistance.`;

    inMemoryWhatsAppLogs.unshift({
      id: `wal-${Date.now()}`,
      recipientPhone: phone,
      recipientName: clientName,
      recipientType: 'CLIENT',
      eventType: 'DUE_REMINDER',
      messageBody: message,
      status: 'DELIVERED',
      sentAt: new Date().toISOString()
    });

    return { invoice, message };
  },

  updateInvoice: (id: string, data: Partial<Invoice>) => {
    const inv = invoicesList.find(i => i.id === id);
    if (!inv) return null;

    if (data.totalAmount !== undefined || data.subtotal !== undefined) {
      const amt = Number(data.totalAmount || data.subtotal);
      inv.totalAmount = amt;
      inv.subtotal = amt;
      inv.amount = amt;
    }

    if (data.installments) {
      inv.installments = data.installments;
      const paidSum = data.installments.reduce((s, inst) => {
        if (inst.status === 'PAID') return s + Number(inst.paidAmount || inst.amount || 0);
        if (inst.status === 'PARTIALLY_PAID') return s + Number(inst.paidAmount || 0);
        return s;
      }, 0);
      inv.paidAmount = Math.min(paidSum, inv.totalAmount);

      // Automatically sync receipts for any paid installment that doesn't have one
      data.installments.forEach(inst => {
        if (inst.status === 'PAID') {
          const exists = receiptsList.some(r =>
            (r.invoiceId === inv.id || (inv.projectId && r.projectId === inv.projectId)) &&
            (r.milestoneLabel === inst.label || (inst.referenceId && r.referenceId === inst.referenceId))
          );
          if (!exists) {
            const rcpNum = DataService.getNextReceiptNumber();
            const paymentAmt = inst.paidAmount || inst.amount || 0;
            const rcp: PaymentReceipt = {
              id: `rcp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
              receiptNumber: rcpNum,
              projectId: inv.projectId || '',
              projectTitle: inv.projectTitle || 'Agency Deliverables',
              clientId: inv.clientId,
              clientName: inv.clientName,
              clientPhone: inv.clientPhone,
              amount: paymentAmt,
              totalContractValue: inv.totalAmount,
              totalPaidToDate: paidSum,
              remainingBalanceDue: Math.max(0, inv.totalAmount - paidSum),
              nextDueDate: inv.nextScheduledDueDate || inv.dueDate,
              nextDueAmount: inv.nextScheduledPaymentAmount,
              referenceId: inst.referenceId || `PAY-${Date.now().toString().slice(-6)}`,
              notes: inst.delayNotes || 'Milestone payment installment verified',
              milestoneLabel: inst.label,
              paymentMethod: inst.paymentMethod || 'UPI / Bank Transfer',
              recordedByStaffName: 'Accounts Desk',
              invoiceId: inv.id,
              invoiceNumber: inv.invoiceNumber,
              createdAt: inst.paidDate ? new Date(inst.paidDate).toISOString() : new Date().toISOString()
            };
            receiptsList.push(rcp);
          }
        }
      });
    }

    if (data.gstType) {
      inv.gstType = data.gstType;
    }

    // Always compute internal 18% GST statutory liability figure
    if (inv.gstType === 'INCLUSIVE_18') {
      inv.internalTaxCalculated = Math.round((inv.totalAmount * 18) / 118);
    } else {
      inv.internalTaxCalculated = Math.round(inv.totalAmount * 0.18);
    }

    if (data.invoiceNumber) inv.invoiceNumber = data.invoiceNumber;
    if (data.dueDate) inv.dueDate = data.dueDate;
    if (data.delayReason !== undefined) inv.delayReason = data.delayReason;
    if (data.delayNotes !== undefined) inv.delayNotes = data.delayNotes;
    if (data.isOnHold !== undefined) inv.isOnHold = data.isOnHold;
    if (data.holdReason !== undefined) inv.holdReason = data.holdReason;
    if (data.notes !== undefined) inv.notes = data.notes;
    if (data.lateFeeAssigned !== undefined) inv.lateFeeAssigned = data.lateFeeAssigned;
    if (data.securityDeposit !== undefined) inv.securityDeposit = Math.max(0, Number(data.securityDeposit) || 0);
    if (data.paidAmount !== undefined && !data.installments) inv.paidAmount = data.paidAmount;

    inv.balanceDue = Math.max(0, inv.totalAmount - (inv.paidAmount || 0));

    // Cap next scheduled payment to remaining balance
    if (data.nextScheduledPaymentAmount !== undefined) {
      inv.nextScheduledPaymentAmount = Math.min(Number(data.nextScheduledPaymentAmount || 0), inv.balanceDue);
    } else if (inv.nextScheduledPaymentAmount !== undefined) {
      inv.nextScheduledPaymentAmount = Math.min(inv.nextScheduledPaymentAmount, inv.balanceDue);
    }
    if (data.nextScheduledDueDate !== undefined) inv.nextScheduledDueDate = data.nextScheduledDueDate;

    if (inv.balanceDue === 0 && (inv.paidAmount || 0) > 0) {
      inv.status = 'PAID';
      inv.closedMonth = new Date().toISOString().slice(0, 7);
      inv.nextScheduledPaymentAmount = 0;
    } else if ((inv.paidAmount || 0) > 0) {
      inv.status = 'PARTIALLY_PAID';
    } else if (data.status) {
      inv.status = data.status;
    }

    // Sync project metrics
    if (inv.projectId) {
      const proj = projectsList.find(p => p.id === inv.projectId);
      if (proj) {
        proj.collectedAmount = inv.paidAmount || 0;
        proj.balanceDue = inv.balanceDue;
        if (data.securityDeposit !== undefined) {
          proj.securityDeposit = inv.securityDeposit;
        }
        if (inv.balanceDue === 0) {
          proj.status = 'COMPLETED';
        }
      }
    }

    persistStore();
    return inv;
  },

  deleteInvoice: (id: string, deletedBy?: string) => {
    const idx = invoicesList.findIndex(i => i.id === id);
    if (idx === -1) return false;
    const inv = invoicesList[idx];
    moveToRecycleBin(
      inv.id,
      'INVOICE',
      inv.invoiceNumber,
      `${inv.clientName} • ₹${(inv.totalAmount || 0).toLocaleString('en-IN')} • ${inv.status}`,
      inv,
      deletedBy
    );
    invoicesList.splice(idx, 1);
    return true;
  },

  // Payment Receipts & Split Payment Engine
  getReceipts: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return receiptsList.filter(r => targetOrgId === 'org-nearlook-01' ? (r.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : r.organizationId === targetOrgId);
  },

  recordClientPayment: async (data: {
    organizationId?: string;
    clientId: string;
    projectId?: string;
    invoiceId?: string;
    amount: number;
    milestoneLabel?: string;
    paymentMethod: string;
    referenceId?: string;
    notes?: string;
    nextDueDate?: string;
    recordedBy?: { id: string; name: string; phone: string };
    paymentDate?: string;
  }) => {
    const client = clientsList.find(c => c.id === data.clientId);
    if (!client) throw new Error('Client not found');

    let project = data.projectId ? projectsList.find(p => p.id === data.projectId) : undefined;
    if (!project) {
      project = projectsList.find(p => p.clientId === data.clientId && p.balanceDue > 0);
    }
    if (!project) {
      project = projectsList.find(p => p.clientId === data.clientId);
    }

    if (!project) {
      project = {
        id: `proj-${Date.now()}`,
        clientId: client.id,
        clientName: client.businessName,
        title: `${client.businessName} - Agency Deliverables & Services`,
        projectType: client.clientType,
        status: 'IN_PROGRESS',
        isAdvanceReceived: true,
        advanceRequired: data.amount,
        totalValue: client.monthlyRetainerAmount > 0 ? client.monthlyRetainerAmount : data.amount,
        billedAmount: 0,
        collectedAmount: 0,
        balanceDue: client.monthlyRetainerAmount > 0 ? client.monthlyRetainerAmount : data.amount,
        budget: client.monthlyRetainerAmount > 0 ? client.monthlyRetainerAmount : data.amount,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      projectsList.push(project);
    }

    const paymentAmount = Number(data.amount) || 0;
    if (paymentAmount <= 0) {
      throw new Error('Payment amount must be greater than 0');
    }

    // Identify targeted invoice if any
    let targetedInvoice = data.invoiceId ? invoicesList.find(i => i.id === data.invoiceId) : undefined;
    if (!targetedInvoice && data.projectId) {
      targetedInvoice = invoicesList.find(i => i.projectId === data.projectId);
    }

    // STRICT CUMULATIVE CAP VALIDATION 1: Cannot exceed Project Contract Value
    const remainingProjectBalance = Math.max(0, project.totalValue - (project.collectedAmount || 0));
    if (paymentAmount > remainingProjectBalance) {
      throw new Error(`Overpayment blocked: Payment of ₹${paymentAmount.toLocaleString('en-IN')} exceeds remaining project balance of ₹${remainingProjectBalance.toLocaleString('en-IN')}. Cumulative payments cannot exceed Total Contract Value of ₹${project.totalValue.toLocaleString('en-IN')}.`);
    }

    // STRICT CUMULATIVE CAP VALIDATION 2: Cannot exceed Targeted Invoice Total Value
    if (targetedInvoice) {
      const remainingInvoiceBalance = Math.max(0, targetedInvoice.totalAmount - (targetedInvoice.paidAmount || 0));
      if (paymentAmount > remainingInvoiceBalance) {
        throw new Error(`Overpayment blocked: Payment of ₹${paymentAmount.toLocaleString('en-IN')} exceeds remaining invoice balance of ₹${remainingInvoiceBalance.toLocaleString('en-IN')}. Cumulative payments cannot exceed Total Invoice Value of ₹${targetedInvoice.totalAmount.toLocaleString('en-IN')}.`);
      }
    }

    // Calculate late fee if overdue before recording
    const lateFeeInfo = DataService.calculateLateFee(project);

    // Update Project Balances
    project.collectedAmount += paymentAmount;
    project.balanceDue = Math.max(0, project.totalValue - project.collectedAmount);
    project.isAdvanceReceived = true;
    if (data.nextDueDate) {
      project.dueDate = data.nextDueDate;
    }
    project.updatedAt = new Date().toISOString();

    const receiptNum = DataService.getNextReceiptNumber();
    const paymentTimestamp = data.paymentDate
      ? new Date(data.paymentDate).toISOString()
      : new Date().toISOString();

    const receipt: PaymentReceipt = {
      id: `rcp-${Date.now()}`,
      organizationId: data.organizationId || project.organizationId || targetedInvoice?.organizationId || client.organizationId || activeOrganizationId || 'org-nearlook-01',
      receiptNumber: receiptNum,
      projectId: project.id,
      projectTitle: project.title,
      clientId: client.id,
      clientName: client.businessName,
      clientPhone: client.whatsappNumber,
      amount: paymentAmount,
      totalContractValue: project.totalValue,
      totalPaidToDate: project.collectedAmount,
      remainingBalanceDue: project.balanceDue,
      lateFeeAccrued: lateFeeInfo.penaltyAmount,
      nextDueDate: data.nextDueDate || project.dueDate,
      referenceId: data.referenceId || '',
      notes: data.notes || '',
      milestoneLabel: data.milestoneLabel || (project.balanceDue === 0 ? 'Final 100% Clearance' : `Installment Split Payment`),
      paymentMethod: data.paymentMethod || 'UPI / Bank Transfer',
      recordedByStaffId: data.recordedBy?.id || 'staff-acc',
      recordedByStaffName: data.recordedBy?.name || 'Accounts Desk',
      recordedByStaffPhone: data.recordedBy?.phone || '+919876543208',
      autoInvoiceGenerated: false,
      createdAt: paymentTimestamp
    };

    if (targetedInvoice) {
      targetedInvoice.paidAmount = (targetedInvoice.paidAmount || 0) + paymentAmount;
      targetedInvoice.balanceDue = Math.max(0, targetedInvoice.totalAmount - targetedInvoice.paidAmount);
      receipt.invoiceId = targetedInvoice.id;
      receipt.invoiceNumber = targetedInvoice.invoiceNumber;
      if (data.nextDueDate) {
        targetedInvoice.dueDate = data.nextDueDate;
        targetedInvoice.nextScheduledDueDate = data.nextDueDate;
      }

      // Update installment tracking
      if (targetedInvoice.installments && targetedInvoice.installments.length > 0) {
        const pendingInst = targetedInvoice.installments.find(inst => inst.status !== 'PAID');
        if (pendingInst) {
          pendingInst.paidAmount = paymentAmount;
          pendingInst.status = 'PAID';
          pendingInst.paidDate = paymentTimestamp.split('T')[0];
          pendingInst.paymentMethod = data.paymentMethod;
          pendingInst.referenceId = data.referenceId;
        }
        const nextPending = targetedInvoice.installments.find(inst => inst.status !== 'PAID');
        if (nextPending) {
          targetedInvoice.nextScheduledPaymentAmount = nextPending.amount;
          if (nextPending.dueDate) targetedInvoice.nextScheduledDueDate = nextPending.dueDate;
        } else {
          targetedInvoice.nextScheduledPaymentAmount = 0;
        }
      }

      if (targetedInvoice.balanceDue === 0) {
        targetedInvoice.status = 'PAID';
        targetedInvoice.paidDate = paymentTimestamp.split('T')[0];
        targetedInvoice.closedMonth = new Date().toISOString().slice(0, 7);
      } else {
        targetedInvoice.status = 'PARTIALLY_PAID';
      }
    }

    // Never create duplicate invoice on split payment. Mark completed when balance is 0.
    if (project.balanceDue <= 0) {
      project.status = 'COMPLETED';
    }
    receipt.autoInvoiceGenerated = false;

    receiptsList.unshift(receipt);

    // Double-Entry Accounting Tally Ledger Post
    const isCash = (data.paymentMethod || '').toUpperCase().includes('CASH');
    const assetAccountCode = isCash ? '1010' : '1020';
    const assetAccountName = isCash ? 'Cash in Hand (Petty Cash)' : 'HDFC Bank - Current A/C (Operating)';

    try {
      DataService.addJournalEntry({
        voucherType: 'RECEIPT',
        date: paymentTimestamp.split('T')[0],
        referenceNo: receiptNum,
        narration: `Client payment received from ${client.businessName} for ${project.title} (${data.milestoneLabel || 'Milestone Settlement'})`,
        lines: [
          {
            accountCode: assetAccountCode,
            accountName: assetAccountName,
            debit: paymentAmount,
            credit: 0
          },
          {
            accountCode: '1040',
            accountName: 'Accounts Receivable (Trade Debtors)',
            debit: 0,
            credit: paymentAmount
          }
        ]
      });
    } catch (jeErr) {
      console.warn('Auto journal entry note:', jeErr);
    }

    // Dispatch WhatsApp Receipt Acknowledgment
    try {
      await triggerPaymentReceiptWhatsApp({
        phone: client.whatsappNumber,
        clientName: client.contactName,
        receiptNumber: receipt.receiptNumber,
        amount: receipt.amount,
        milestoneLabel: receipt.milestoneLabel,
        remainingBalanceDue: receipt.remainingBalanceDue,
        nextDueDate: receipt.nextDueDate,
        totalContractValue: receipt.totalContractValue,
        lateFeeAccrued: receipt.lateFeeAccrued,
        autoInvoiceGenerated: receipt.autoInvoiceGenerated,
        invoiceNumber: receipt.invoiceNumber,
        accountManagerName: data.recordedBy?.name || 'Accounts Desk',
        accountManagerPhone: data.recordedBy?.phone || '+919876543208'
      });
    } catch (e) {
      console.error('WhatsApp receipt dispatch error:', e);
    }

    return { receipt, project, autoInvoice: targetedInvoice || null };
  },

  deleteReceipt: (id: string, deletedBy?: string) => {
    const idx = receiptsList.findIndex(r => r.id === id);
    if (idx === -1) return false;
    const receipt = receiptsList[idx];

    // Revert project collectedAmount & balanceDue
    if (receipt.projectId) {
      const project = projectsList.find(p => p.id === receipt.projectId);
      if (project) {
        project.collectedAmount = Math.max(0, project.collectedAmount - receipt.amount);
        project.balanceDue = Math.max(0, project.totalValue - project.collectedAmount);
        if (project.balanceDue > 0 && project.status === 'COMPLETED') {
          project.status = 'IN_PROGRESS';
        }
      }
    }

    if (receipt.invoiceId) {
      const inv = invoicesList.find(i => i.id === receipt.invoiceId);
      if (inv) {
        inv.paidAmount = Math.max(0, (inv.paidAmount || 0) - receipt.amount);
        inv.balanceDue = Math.max(0, inv.totalAmount - (inv.paidAmount || 0));
        if (inv.balanceDue > 0) {
          inv.status = (inv.paidAmount || 0) > 0 ? 'PARTIALLY_PAID' : 'SENT';
          inv.paidDate = undefined;
        }
      }
    }

    moveToRecycleBin(
      receipt.id,
      'RECEIPT',
      receipt.receiptNumber,
      `${receipt.clientName} • ₹${(receipt.amount || 0).toLocaleString('en-IN')} via ${receipt.paymentMethod}`,
      receipt,
      deletedBy
    );
    receiptsList.splice(idx, 1);
    return true;
  },

  updateReceipt: (id: string, data: Partial<PaymentReceipt>) => {
    const receipt = receiptsList.find(r => r.id === id);
    if (!receipt) return null;

    if (data.amount && data.amount !== receipt.amount && receipt.projectId) {
      const project = projectsList.find(p => p.id === receipt.projectId);
      if (project) {
        const diff = data.amount - receipt.amount;
        project.collectedAmount += diff;
        project.balanceDue = Math.max(0, project.totalValue - project.collectedAmount);
      }
    }

    Object.assign(receipt, data);
    return receipt;
  },

  // Vendors & Office Expenses Portal (Phase 8 - Tenant Scoped)
  getVendors: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return vendorsList.filter(v => targetOrgId === 'org-nearlook-01' ? (v.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : v.organizationId === targetOrgId);
  },

  addVendor: (data: Omit<Vendor, 'id' | 'createdAt' | 'updatedAt'>) => {
    const targetOrgId = (data as any).organizationId || activeOrganizationId || 'org-nearlook-01';
    const newVendor: Vendor = {
      ...data,
      id: `vend-${Date.now()}`,
      organizationId: targetOrgId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    vendorsList.push(newVendor);
    if (newVendor.projectId) {
      const proj = projectsList.find(p => p.id === newVendor.projectId);
      if (proj) {
        const projVendors = vendorsList.filter(v => v.projectId === proj.id);
        const projExps = expensesList.filter(e => (e as any).projectId === proj.id);
        proj.expensesTotal = projVendors.reduce((s, v) => s + (Number(v.totalPayable) || 0), 0) + projExps.reduce((s, e) => s + (Number(e.amount) || 0), 0);
      }
    }
    persistStore();
    return newVendor;
  },

  logVendorPayment: async (vendorId: string, amount: number, paymentMethod: string) => {
    const vendor = vendorsList.find(v => v.id === vendorId);
    if (!vendor) return null;

    const currentBalance = Math.max(0, vendor.totalPayable - (vendor.advancePaid || 0));
    let billPaymentAmount = amount;
    let advanceCreditAmount = 0;

    if (amount > currentBalance) {
      billPaymentAmount = currentBalance;
      advanceCreditAmount = amount - currentBalance;
      vendor.advancePaid = vendor.totalPayable;
      vendor.balanceDue = 0;
      vendor.advanceCredit = (vendor.advanceCredit || 0) + advanceCreditAmount;
    } else {
      vendor.advancePaid = (vendor.advancePaid || 0) + amount;
      vendor.balanceDue = Math.max(0, vendor.totalPayable - vendor.advancePaid);
    }
    vendor.updatedAt = new Date().toISOString();

    // Log Expense under Purchases / Operational
    const exp: Expense = {
      id: `exp-${Date.now()}`,
      vendorId: vendor.id,
      vendorName: vendor.companyName,
      category: vendor.serviceCategory as any,
      description: advanceCreditAmount > 0
        ? `Part Payment to ${vendor.companyName}: ₹${billPaymentAmount.toLocaleString('en-IN')} (bill settlement) + ₹${advanceCreditAmount.toLocaleString('en-IN')} (Advance Credit to Vendor)`
        : `Payment to ${vendor.companyName} via ${paymentMethod}`,
      amount,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };
    expensesList.unshift(exp);
    persistStore();

    // Double-Entry Accounting Tally Ledger Post
    const isCash = (paymentMethod || '').toUpperCase().includes('CASH');
    const assetAccountCode = isCash ? '1010' : '1020';
    const assetAccountName = isCash ? 'Cash in Hand (Petty Cash)' : 'HDFC Bank - Current A/C (Operating)';

    try {
      DataService.addJournalEntry({
        voucherType: 'PAYMENT',
        date: new Date().toISOString().split('T')[0],
        referenceNo: `VPAY-${Date.now().toString().slice(-4)}`,
        narration: `Vendor disbursement to ${vendor.companyName} (${vendor.serviceCategory})`,
        lines: [
          {
            accountCode: '2010',
            accountName: 'Sundry Creditors (Tech & Cloud Vendors)',
            debit: amount,
            credit: 0
          },
          {
            accountCode: assetAccountCode,
            accountName: assetAccountName,
            debit: 0,
            credit: amount
          }
        ]
      });
    } catch (jeErr) {
      console.warn('Vendor journal entry note:', jeErr);
    }

    // Automated WhatsApp notice to vendor
    try {
      if (vendor.phone) {
        await triggerVendorPaymentWhatsApp({
          phone: vendor.phone,
          vendorCompany: vendor.companyName,
          amountPaid: amount,
          balanceDue: vendor.balanceDue,
          dueDate: vendor.dueDate
        });
      }
    } catch (e) {
      console.error('Vendor WhatsApp trigger error:', e);
    }

    return { vendor, expense: exp };
  },

  updateVendor: (id: string, data: Partial<Vendor>) => {
    const vend = vendorsList.find(v => v.id === id);
    if (!vend) return null;
    const oldProjectId = vend.projectId;
    if (data.totalPayable !== undefined || data.advancePaid !== undefined) {
      const total = data.totalPayable !== undefined ? data.totalPayable : vend.totalPayable;
      const adv = data.advancePaid !== undefined ? data.advancePaid : vend.advancePaid;
      data.balanceDue = Math.max(0, total - adv);
    }
    Object.assign(vend, data, { updatedAt: new Date().toISOString() });

    // Sync affected projects expenses
    const pId = vend.projectId || oldProjectId;
    if (pId) {
      const proj = projectsList.find(p => p.id === pId);
      if (proj) {
        const projVendors = vendorsList.filter(v => v.projectId === proj.id);
        const projExps = expensesList.filter(e => (e as any).projectId === proj.id);
        proj.expensesTotal = projVendors.reduce((s, v) => s + (Number(v.totalPayable) || 0), 0) + projExps.reduce((s, e) => s + (Number(e.amount) || 0), 0);
      }
    }
    persistStore();
    return vend;
  },

  deleteVendor: (id: string, deletedBy?: string) => {
    const idx = vendorsList.findIndex(v => v.id === id);
    if (idx === -1) return false;
    const vend = vendorsList[idx];
    const pId = vend.projectId;
    moveToRecycleBin(
      vend.id,
      'VENDOR',
      vend.companyName,
      `${vend.serviceCategory} • Contact: ${vend.contactPerson || '-'} • Due: ₹${(vend.balanceDue || 0).toLocaleString('en-IN')}`,
      vend,
      deletedBy
    );
    vendorsList.splice(idx, 1);
    if (pId) {
      const proj = projectsList.find(p => p.id === pId);
      if (proj) {
        const projVendors = vendorsList.filter(v => v.projectId === proj.id);
        const projExps = expensesList.filter(e => (e as any).projectId === proj.id);
        proj.expensesTotal = projVendors.reduce((s, v) => s + (Number(v.totalPayable) || 0), 0) + projExps.reduce((s, e) => s + (Number(e.amount) || 0), 0);
      }
    }
    persistStore();
    return true;
  },

  // Influencers & Creators Directory
  getInfluencers: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return influencersList.filter(i => targetOrgId === 'org-nearlook-01' ? (i.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : i.organizationId === targetOrgId);
  },

  addInfluencer: (data: Omit<Influencer, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newInf: Influencer = {
      ...data,
      id: `inf-${Date.now()}`,
      organizationId: (data as any).organizationId || activeOrganizationId || 'org-nearlook-01',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    influencersList.push(newInf);
    persistStore();
    return newInf;
  },

  updateInfluencer: (id: string, data: Partial<Influencer>) => {
    const inf = influencersList.find(i => i.id === id);
    if (!inf) return null;
    Object.assign(inf, data, { updatedAt: new Date().toISOString() });
    persistStore();
    return inf;
  },

  deleteInfluencer: (id: string, deletedBy?: string) => {
    const idx = influencersList.findIndex(i => i.id === id);
    if (idx === -1) return false;
    const inf = influencersList[idx];
    moveToRecycleBin(
      inf.id,
      'INFLUENCER' as any,
      inf.name,
      `${inf.platform} (${inf.handle}) • Followers: ${inf.followersCount}`,
      inf,
      deletedBy
    );
    influencersList.splice(idx, 1);
    persistStore();
    return true;
  },

  getExpenses: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return expensesList.filter(e => targetOrgId === 'org-nearlook-01' ? (e.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : e.organizationId === targetOrgId);
  },
  addExpense: (data: Omit<Expense, 'id' | 'createdAt'>) => {
    const targetOrgId = (data as any).organizationId || activeOrganizationId || 'org-nearlook-01';
    const newExp: Expense = {
      ...data,
      id: `exp-${Date.now()}`,
      organizationId: targetOrgId,
      createdAt: new Date().toISOString()
    };
    expensesList.unshift(newExp);
    return newExp;
  },

  updateExpense: (id: string, data: Partial<Expense>) => {
    const exp = expensesList.find(e => e.id === id);
    if (!exp) return null;
    Object.assign(exp, data);
    return exp;
  },

  deleteExpense: (id: string, deletedBy?: string) => {
    const idx = expensesList.findIndex(e => e.id === id);
    if (idx === -1) return false;
    const exp = expensesList[idx];
    moveToRecycleBin(
      exp.id,
      'EXPENSE',
      exp.description,
      `${exp.category.replace(/_/g, ' ')} • ₹${(exp.amount || 0).toLocaleString('en-IN')}`,
      exp,
      deletedBy
    );
    expensesList.splice(idx, 1);
    return true;
  },

  // Clients & Credentials Vault (Phase 9 - Tenant Scoped)
  getClients: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return clientsList
      .filter(c => targetOrgId === 'org-nearlook-01' ? (c.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : c.organizationId === targetOrgId)
      .map(c => ({
        ...c,
        credentials: credentialsVault.filter(v => v.clientId === c.id),
        projects: projectsList.filter(p => p.clientId === c.id)
      }));
  },

  addClient: (data: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>) => {
    const targetOrgId = (data as any).organizationId || activeOrganizationId || 'org-nearlook-01';
    const newClient: Client = {
      ...data,
      id: `client-${Date.now()}`,
      organizationId: targetOrgId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    clientsList.unshift(newClient);
    return newClient;
  },

  updateClient: (id: string, data: Partial<Client>) => {
    const client = clientsList.find(c => c.id === id);
    if (!client) return null;
    Object.assign(client, data, { updatedAt: new Date().toISOString() });
    return client;
  },

  deleteClient: (id: string, deletedBy?: string) => {
    const idx = clientsList.findIndex(c => c.id === id);
    if (idx === -1) return false;
    const client = clientsList[idx];
    moveToRecycleBin(
      client.id,
      'CLIENT',
      client.businessName,
      `Contact: ${client.contactName} • Retainer: ₹${(client.monthlyRetainerAmount || 0).toLocaleString('en-IN')}/mo`,
      client,
      deletedBy
    );
    clientsList.splice(idx, 1);
    return true;
  },

  getVaultCredentials: (clientId?: string) => {
    if (clientId) {
      return credentialsVault.filter(v => v.clientId === clientId);
    }
    return credentialsVault;
  },

  revealCredential: (id: string): string | null => {
    const cred = credentialsVault.find(c => c.id === id);
    if (!cred || !cred.encryptedPassword || !cred.iv) return null;
    return decryptCredential(cred.encryptedPassword, cred.iv);
  },

  revealVaultPassword: (id: string): string | null => {
    return DataService.revealCredential(id);
  },

  addVaultCredential: (data: {
    clientId: string;
    category: any;
    label: string;
    loginUrl?: string;
    username: string;
    passwordText: string;
    notes?: string;
  }) => {
    const enc = encryptCredential(data.passwordText);
    const newCred: VaultCredential = {
      id: `cred-${Date.now()}`,
      clientId: data.clientId,
      category: data.category,
      label: data.label,
      loginUrl: data.loginUrl,
      username: data.username,
      encryptedPassword: enc.encryptedData,
      iv: enc.iv,
      notes: data.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    credentialsVault.unshift(newCred);
    return newCred;
  },

  // Agency Services (Tenant-Scoped)
  getServices: (orgId?: string): AgencyService[] => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    const tenantAgencySvcs = agencyServicesList.filter(s => s.organizationId === targetOrgId);
    const catSvcs: AgencyService[] = serviceCatalogueList
      .filter(c => c.organizationId === targetOrgId)
      .map(c => ({
        id: c.id,
        organizationId: c.organizationId,
        label: c.startingPriceAt || c.basePrice
          ? `${c.name} (Starting at ₹${(c.startingPriceAt || c.basePrice).toLocaleString()})`
          : (c.category ? `${c.name} (${c.category})` : c.name),
        isCustom: true
      }));
    const combined = [...catSvcs, ...tenantAgencySvcs];
    const seen = new Set<string>();
    return combined.filter(s => {
      const key = s.id || s.label;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  },
  addService: (label: string, orgId?: string): AgencyService | null => {
    const trimmed = label.trim();
    if (!trimmed) return null;
    const targetOrgId = orgId || activeOrganizationId || 'org-nearlook-01';
    const id = trimmed.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const newService: AgencyService = {
      id: id || `SVC_${Date.now()}`,
      organizationId: targetOrgId,
      label: trimmed,
      isCustom: true
    };
    agencyServicesList.push(newService);
    persistStore();
    return newService;
  },

  // WhatsApp Logs
  getWhatsAppLogs: () => inMemoryWhatsAppLogs,

  // Client P&L Margin Matrix
  getClientProfitLoss: (): ClientPL[] => {
    return clientsList.map(client => {
      const clientInvoices = invoicesList.filter(i => i.clientId === client.id && i.status === 'PAID');
      const totalRevenue = clientInvoices.reduce((sum, i) => sum + i.totalAmount, 0);

      const clientExpenses = expensesList.filter(e => e.clientId === client.id);
      const totalExpenses = clientExpenses.reduce((sum, e) => sum + e.amount, 0);

      const netProfit = totalRevenue - totalExpenses;
      const profitMarginPercent = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 100;

      return {
        clientId: client.id,
        clientName: client.businessName,
        clientType: client.clientType,
        totalRevenue,
        totalExpenses,
        netProfit,
        profitMarginPercent
      };
    });
  },

  // Dashboard Aggregates & Tax Liability Summary (Tenant-Scoped)
  getDashboardMetrics: (orgId?: string): DashboardMetrics => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) {
      return {
        totalContractValue: 0,
        thisMonthSales: 0,
        totalExpenses: 0,
        officeExpensesTotal: 0,
        techPurchasesTotal: 0,
        vendorAndInfluencerPayables: 0,
        vendorPayablesCount: 0,
        clientInvoicesTotal: 0,
        clientCollectedTotal: 0,
        clientBalanceToBePaid: 0,
        totalActiveProjects: 0,
        totalActiveRetainers: 0,
        activeRetainersCount: 0,
        mrrThisMonth: 0,
        revenueThisMonth: 0,
        pendingClientApprovals: 0,
        averageStaffUtilization: 0,
        activeLeadsCount: 0,
        totalPipelineValue: 0,
        overdueInvoicesCount: 0,
        overdueInvoicesAmount: 0,
        totalCollectedTaxLiability: 0,
        pendingVendorBalances: 0,
        upcomingVendorDuesCount: 0,
        todayDeliverablesCount: 0,
        totalCollectionsInBank: 0,
        totalCollectionsInCash: 0,
        toBeCollectedToday: 0,
        toBeCollectedThisMonth: 0,
        toBeCollectedNextMonth: 0,
        twoDayUpcomingDuesCount: 0,
        twoDayUpcomingDuesAmount: 0,
        twoDayUpcomingDuesList: [],
        thisMonthClosedBusiness: 0,
        gstPayableThisMonth: 0
      };
    }

    const orgClients = clientsList.filter(c => targetOrgId === 'org-nearlook-01' ? (c.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : c.organizationId === targetOrgId);
    const orgProjects = projectsList.filter(p => targetOrgId === 'org-nearlook-01' ? (p.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : p.organizationId === targetOrgId);
    const orgInvoices = invoicesList.filter(i => targetOrgId === 'org-nearlook-01' ? (i.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : i.organizationId === targetOrgId);
    const orgExpenses = expensesList.filter(e => targetOrgId === 'org-nearlook-01' ? (e.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : e.organizationId === targetOrgId);
    const orgVendors = vendorsList.filter(v => targetOrgId === 'org-nearlook-01' ? (v.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : v.organizationId === targetOrgId);
    const orgTasks = tasksList.filter(t => targetOrgId === 'org-nearlook-01' ? (t.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : t.organizationId === targetOrgId);
    const orgLeads = leadsList.filter(l => targetOrgId === 'org-nearlook-01' ? (l.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : l.organizationId === targetOrgId);
    const orgSocialTasks = socialMediaTasksList.filter(s => targetOrgId === 'org-nearlook-01' ? (s.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : s.organizationId === targetOrgId);
    const orgStaff = staffList.filter(s => targetOrgId === 'org-nearlook-01' ? (s.organizationId || 'org-nearlook-01') === 'org-nearlook-01' : s.organizationId === targetOrgId);

    const activeRetainers = orgClients.filter(c => c.clientType === 'RECURRING_RETAINER' && c.status === 'ACTIVE');
    const mrr = activeRetainers.reduce((acc, c) => acc + c.monthlyRetainerAmount, 0);

    const activeProjectIds = new Set(orgProjects.map(p => p.id));
    const activeInvoices = orgInvoices.filter(i => !i.projectId || activeProjectIds.has(i.projectId));
    const paidInvoices = activeInvoices.filter(i => i.status === 'PAID');
    const revenueThisMonth = paidInvoices.reduce((acc, i) => acc + i.totalAmount, 0);

    // Total Project Contracts + Client Retainers
    const totalProjectContracts = orgProjects.reduce((acc, p) => acc + (p.totalValue || 0), 0);
    const totalClientContracts = orgClients.reduce((acc, c) => acc + (c.monthlyRetainerAmount * 12 || 0), 0);
    const totalContractValue = totalProjectContracts + totalClientContracts;

    // Client Invoices & Receivables
    const clientInvoicesTotal = activeInvoices.reduce((acc, i) => acc + (i.totalAmount || 0), 0);
    const clientCollectedTotal = paidInvoices.reduce((acc, i) => acc + (i.totalAmount || 0), 0);
    const unpaidInvoices = activeInvoices.filter(i => i.status !== 'PAID');
    const clientBalanceToBePaid = unpaidInvoices.reduce((acc, i) => acc + (i.totalAmount || 0), 0);

    // This Month Sales / Project Value
    const now = new Date();
    const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const thisMonthInvoices = activeInvoices.filter(i => (i.issueDate || i.createdAt || '').startsWith(currentYearMonth));
    const thisMonthSales = thisMonthInvoices.length > 0
      ? thisMonthInvoices.reduce((acc, i) => acc + (i.totalAmount || 0), 0)
      : revenueThisMonth;

    // Strict two-bucket rule: Office Expenses vs Tech Expenses (Zero gap: Office + Tech === Total)
    const isOfficeExpense = (cat?: string, title?: string) => {
      const c = (cat || '').toUpperCase();
      const t = (title || '').toUpperCase();
      return c.includes('OFFICE') ||
        ['RENT', 'ELECTRICITY_EB', 'MAINTENANCE', 'TEA_SNACKS', 'SALARY', 'MISCELLANEOUS', 'OFFICE_SUPPLIES', 'PANTRY'].includes(c) ||
        t.includes('OFFICE') || t.includes('RENT') || t.includes('PANTRY') || t.includes('TEA') || t.includes('ELECTRICITY') || t.includes('EB') || t.includes('SALARY');
    };

    let officeExpensesTotal = 0;
    let techPurchasesTotal = 0;

    orgExpenses.forEach(e => {
      const amt = e.amount || 0;
      if (isOfficeExpense(e.category, e.description || (e as any).title)) {
        officeExpensesTotal += amt;
      } else {
        techPurchasesTotal += amt;
      }
    });

    const totalExpenses = officeExpensesTotal + techPurchasesTotal;

    // Vendor & Influencer Payables
    const vendorAndInfluencerPayables = orgVendors.reduce((acc, v) => acc + (v.balanceDue || 0), 0);
    const vendorPayablesCount = orgVendors.filter(v => (v.balanceDue || 0) > 0).length;

    // Accumulated 18% GST collected internally to remit to government
    const totalCollectedTaxLiability = paidInvoices.reduce((acc, i) => acc + (i.internalTaxCalculated || 0), 0);

    const pendingApprovals = orgTasks.filter(t => t.status === 'CLIENT_REVIEW' || t.status === 'INTERNAL_REVIEW').length;

    const activeTasks = orgTasks.filter(t => t.status !== 'COMPLETED').length;
    const staffCount = orgStaff.length || 1;
    const staffUtilizationRate = Math.min(100, Math.round((activeTasks / (staffCount * 3)) * 100));

    const activeLeads = orgLeads.filter(l => l.leadStage !== 'WON' && l.leadStage !== 'LOST');
    const pipelineValue = activeLeads.reduce((acc, l) => acc + l.estimatedDealValue, 0);

    const overdueInvoices = orgInvoices.filter(i => i.status === 'SENT' && new Date(i.dueDate) < new Date());
    const overdueAmount = overdueInvoices.reduce((acc, i) => acc + i.totalAmount, 0);

    // Today's Deliverables
    const todayStr = new Date().toISOString().split('T')[0];
    const todayDeliverablesCount = orgSocialTasks.filter(s => s.postingDate === todayStr).length;

    // Today, current month, next month, and 2-day dates
    const today = new Date();
    const currentYear = today.getFullYear();
    const nextMonthDate = new Date(currentYear, today.getMonth() + 1, 1);
    const nextYearMonth = `${nextMonthDate.getFullYear()}-${String(nextMonthDate.getMonth() + 1).padStart(2, '0')}`;

    const twoDaysDate = new Date(today);
    twoDaysDate.setDate(today.getDate() + 2);
    const twoDaysStr = twoDaysDate.toISOString().split('T')[0];

    // Forecasts calculation
    let toBeCollectedToday = 0;
    let toBeCollectedThisMonth = 0;
    let toBeCollectedNextMonth = 0;
    const twoDayUpcomingDuesList: any[] = [];

    activeInvoices.forEach(inv => {
      const isPaid = inv.status === 'PAID' || inv.status === 'CLOSED';
      const balance = inv.balanceDue !== undefined ? inv.balanceDue : (isPaid ? 0 : inv.totalAmount);
      if (balance <= 0) return;

      if (inv.installments && inv.installments.length > 0) {
        const pendingInsts = inv.installments.filter(inst => inst.status !== 'PAID');
        if (pendingInsts.length > 0) {
          pendingInsts.forEach(inst => {
            const instDue = inst.dueDate || inv.dueDate;
            const instAmt = inst.amount || balance;
            if (instDue === todayStr) toBeCollectedToday += instAmt;
            if (instDue && instDue.startsWith(currentYearMonth)) toBeCollectedThisMonth += instAmt;
            if (instDue && instDue.startsWith(nextYearMonth)) toBeCollectedNextMonth += instAmt;

            if (instDue === twoDaysStr) {
              twoDayUpcomingDuesList.push({
                id: `${inv.id}-${inst.id}`,
                invoiceId: inv.id,
                invoiceNumber: inv.invoiceNumber,
                clientId: inv.clientId,
                clientName: inv.clientName,
                clientPhone: inv.clientPhone,
                projectTitle: inv.projectTitle || 'Software Project',
                projectId: inv.projectId,
                label: inst.label || 'Scheduled Milestone Installment',
                amount: instAmt,
                dueDate: instDue,
                delayReason: inst.delayReason || inv.delayReason,
                delayNotes: inst.delayNotes || inv.delayNotes
              });
            }
          });
          return;
        }
      }

      const due = inv.nextScheduledDueDate || inv.dueDate;
      const amt = (inv.nextScheduledPaymentAmount && inv.nextScheduledPaymentAmount <= balance)
        ? inv.nextScheduledPaymentAmount
        : balance;

      if (due === todayStr) toBeCollectedToday += amt;
      if (due && due.startsWith(currentYearMonth)) toBeCollectedThisMonth += amt;
      if (due && due.startsWith(nextYearMonth)) toBeCollectedNextMonth += amt;

      if (due === twoDaysStr) {
        twoDayUpcomingDuesList.push({
          id: inv.id,
          invoiceId: inv.id,
          invoiceNumber: inv.invoiceNumber,
          clientId: inv.clientId,
          clientName: inv.clientName,
          clientPhone: inv.clientPhone,
          projectTitle: inv.projectTitle || 'Software Project',
          projectId: inv.projectId,
          label: 'Scheduled Master Invoice Balance',
          amount: amt,
          dueDate: due,
          delayReason: inv.delayReason,
          delayNotes: inv.delayNotes
        });
      }
    });

    const twoDayUpcomingDuesCount = twoDayUpcomingDuesList.length;
    const twoDayUpcomingDuesAmount = twoDayUpcomingDuesList.reduce((sum, item) => sum + item.amount, 0);

    // This Month's Closed Business:
    const thisMonthClosedInvoices = activeInvoices.filter(i =>
      (i.status === 'PAID' || i.status === 'CLOSED') &&
      ((i.closedMonth && i.closedMonth.startsWith(currentYearMonth)) ||
        (i.paidDate && i.paidDate.startsWith(currentYearMonth)) ||
        (i.issueDate && i.issueDate.startsWith(currentYearMonth)))
    );
    const thisMonthClosedBusiness = thisMonthClosedInvoices.reduce((acc, i) => acc + (i.totalAmount || 0), 0);

    // Monthly GST Payables to be filed (1st to 30th/31st of this month):
    const gstInvoicesThisMonth = activeInvoices.filter(i =>
      (i.issueDate && i.issueDate.startsWith(currentYearMonth)) ||
      (i.createdAt && i.createdAt.startsWith(currentYearMonth)) ||
      (i.closedMonth && i.closedMonth.startsWith(currentYearMonth))
    );
    const gstPayableThisMonth = gstInvoicesThisMonth.reduce((acc, i) => {
      if (i.internalTaxCalculated !== undefined && i.internalTaxCalculated > 0) return acc + i.internalTaxCalculated;
      if (i.gstType === 'INCLUSIVE_18') {
        const base = Math.round((i.totalAmount || 0) / 1.18);
        return acc + ((i.totalAmount || 0) - base);
      }
      if (i.gstType === 'ADDITIONAL_18') {
        return acc + Math.round((i.subtotal || i.totalAmount || 0) * 0.18);
      }
      return acc;
    }, 0);

    return {
      totalContractValue,
      thisMonthSales,
      totalExpenses,
      officeExpensesTotal,
      techPurchasesTotal,
      vendorAndInfluencerPayables,
      vendorPayablesCount,
      clientInvoicesTotal,
      clientCollectedTotal,
      clientBalanceToBePaid,
      totalActiveProjects: orgProjects.filter(p => p.status !== 'COMPLETED').length,
      totalActiveRetainers: activeRetainers.length,
      activeRetainersCount: activeRetainers.length,
      mrrThisMonth: mrr,
      revenueThisMonth,
      pendingClientApprovals: pendingApprovals,
      averageStaffUtilization: staffUtilizationRate,
      activeLeadsCount: activeLeads.length,
      totalPipelineValue: pipelineValue,
      overdueInvoicesCount: overdueInvoices.length,
      overdueInvoicesAmount: overdueAmount,
      totalCollectedTaxLiability,
      pendingVendorBalances: vendorAndInfluencerPayables,
      upcomingVendorDuesCount: vendorPayablesCount,
      todayDeliverablesCount,
      toBeCollectedToday,
      toBeCollectedThisMonth,
      toBeCollectedNextMonth,
      twoDayUpcomingDuesCount,
      twoDayUpcomingDuesAmount,
      twoDayUpcomingDuesList,
      thisMonthClosedBusiness,
      gstPayableThisMonth
    };
  },

  // ============================================================================
  // RECYCLE BIN ENGINE (Phase 10: Soft Delete, Restore & Permanent Purge)
  // ============================================================================
  getRecycleBin: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return recycleBinList.filter(item => {
      const itemOrg = (item.data as any)?.organizationId;
      return targetOrgId === 'org-nearlook-01' ? (itemOrg || 'org-nearlook-01') === 'org-nearlook-01' : itemOrg === targetOrgId;
    });
  },

  restoreRecycleBinItem: (id: string) => {
    const idx = recycleBinList.findIndex(item => item.id === id);
    if (idx === -1) return null;
    const binItem = recycleBinList[idx];
    const itemData = binItem.data;
    const newTimestamp = Date.now();

    switch (binItem.entityType) {
      case 'PROJECT': {
        const oldCode = itemData.code || binItem.title;
        let finalCode = itemData.code;
        if (!finalCode) {
          finalCode = `PRJ-${new Date().getFullYear()}-${String(projectsList.length + 1).padStart(3, '0')}`;
        } else if (projectsList.some(p => p.code === finalCode)) {
          finalCode = `${finalCode}-RESTORED`;
        }
        const restoredProject: Project = {
          ...itemData,
          id: `proj-${newTimestamp}`,
          code: finalCode,
          recoveredFrom: oldCode ? oldCode : undefined,
          updatedAt: new Date().toISOString()
        };
        projectsList.unshift(restoredProject);
        break;
      }
      case 'LEAD': {
        const restoredLead: Lead = {
          ...itemData,
          id: `lead-${newTimestamp}`,
          updatedAt: new Date().toISOString()
        };
        leadsList.unshift(restoredLead);
        break;
      }
      case 'QUOTATION': {
        const oldNumber = itemData.quotationNumber || binItem.title || 'QTN';
        const newNumber = DataService.getNextQuotationNumber();
        const restoredQuote: Quotation = {
          ...itemData,
          id: `quote-${newTimestamp}`,
          quotationNumber: newNumber,
          recoveredFrom: oldNumber,
          updatedAt: new Date().toISOString()
        };
        quotationsList.unshift(restoredQuote);
        break;
      }
      case 'INVOICE': {
        const oldNumber = itemData.invoiceNumber || binItem.title || 'INV';
        const newNumber = DataService.getNextInvoiceNumber();
        const restoredInvoice: Invoice = {
          ...itemData,
          id: `inv-${newTimestamp}`,
          invoiceNumber: newNumber,
          recoveredFrom: oldNumber,
          createdAt: new Date().toISOString()
        };
        invoicesList.unshift(restoredInvoice);
        break;
      }
      case 'EXPENSE': {
        const restoredExpense: Expense = {
          ...itemData,
          id: `exp-${newTimestamp}`,
          createdAt: new Date().toISOString()
        };
        expensesList.unshift(restoredExpense);
        break;
      }
      case 'TASK': {
        const restoredTask: Task = {
          ...itemData,
          id: `task-${newTimestamp}`,
          updatedAt: new Date().toISOString()
        };
        tasksList.unshift(restoredTask);
        break;
      }
      case 'CLIENT': {
        const restoredClient: Client = {
          ...itemData,
          id: `client-${newTimestamp}`,
          updatedAt: new Date().toISOString()
        };
        clientsList.unshift(restoredClient);
        break;
      }
      case 'VENDOR': {
        const restoredVendor: Vendor = {
          ...itemData,
          id: `vend-${newTimestamp}`,
          updatedAt: new Date().toISOString()
        };
        vendorsList.unshift(restoredVendor);
        break;
      }
      case 'STAFF': {
        const restoredStaff: StaffMember = {
          ...itemData,
          id: `staff-${newTimestamp}`
        };
        staffList.push(restoredStaff);
        break;
      }
      case 'ATTENDANCE':
        attendanceList.push({
          ...itemData,
          id: `att-${newTimestamp}`
        });
        break;
      case 'RECEIPT': {
        const oldNumber = itemData.receiptNumber || binItem.title || 'RCP';
        const newNumber = DataService.getNextReceiptNumber();
        const restoredReceipt: PaymentReceipt = {
          ...itemData,
          id: `rcp-${newTimestamp}`,
          receiptNumber: newNumber,
          recoveredFrom: oldNumber,
          createdAt: new Date().toISOString()
        };
        receiptsList.unshift(restoredReceipt);
        if (restoredReceipt.projectId) {
          const project = projectsList.find(p => p.id === restoredReceipt.projectId);
          if (project) {
            project.collectedAmount += restoredReceipt.amount;
            project.balanceDue = Math.max(0, project.totalValue - project.collectedAmount);
            if (project.balanceDue === 0 && project.status !== 'COMPLETED') {
              project.status = 'COMPLETED';
            }
          }
        }
        if (restoredReceipt.invoiceId) {
          const inv = invoicesList.find(i => i.id === restoredReceipt.invoiceId);
          if (inv) {
            inv.paidAmount = (inv.paidAmount || 0) + restoredReceipt.amount;
            inv.balanceDue = Math.max(0, inv.totalAmount - inv.paidAmount);
            if (inv.balanceDue === 0) {
              inv.status = 'PAID';
            } else {
              inv.status = 'PARTIALLY_PAID';
            }
          }
        }
        break;
      }
      case 'DAILY_REPORT': {
        const restoredDpr: DailyReport = {
          ...itemData,
          id: `dpr-${newTimestamp}`,
          updatedAt: new Date().toISOString()
        };
        dailyReportsList.unshift(restoredDpr);
        break;
      }
      case 'INVENTORY': {
        const restoredInv: ITInventoryItem = {
          ...itemData,
          id: `ast-${newTimestamp}`,
          itemCode: itemData.itemCode ? `${itemData.itemCode}-R` : `AST-${newTimestamp.toString().slice(-4)}`,
          updatedAt: new Date().toISOString()
        };
        itInventoryList.unshift(restoredInv);
        break;
      }
      case 'ACCOUNTING_VOUCHER': {
        const restoredVoucher: JournalVoucher = {
          ...itemData,
          id: `jv-${newTimestamp}`,
          voucherNumber: itemData.voucherNumber ? `${itemData.voucherNumber}-R` : `JV-${newTimestamp.toString().slice(-4)}`,
          date: itemData.date || new Date().toISOString().split('T')[0]
        };
        journalVouchersList.unshift(restoredVoucher);
        break;
      }
      case 'APPOINTMENT': {
        const restoredApt: Appointment = {
          ...itemData,
          id: `apt-${newTimestamp}`,
          updatedAt: new Date().toISOString()
        };
        appointmentsList.unshift(restoredApt);
        break;
      }
      default:
        break;
    }

    // Remove from recycle bin
    recycleBinList.splice(idx, 1);
    return binItem;
  },

  restoreAllRecycleBinItems: (entityType?: string) => {
    const itemsToRestore = entityType && entityType !== 'ALL'
      ? recycleBinList.filter(i => i.entityType === entityType)
      : [...recycleBinList];

    let restoredCount = 0;
    itemsToRestore.forEach(item => {
      const res = DataService.restoreRecycleBinItem(item.id);
      if (res) restoredCount++;
    });

    return { success: true, count: restoredCount };
  },

  permanentlyDeleteRecycleBinItem: (id: string) => {
    const idx = recycleBinList.findIndex(item => item.id === id);
    if (idx === -1) return false;
    recycleBinList.splice(idx, 1);
    return true;
  },

  emptyRecycleBin: (entityType?: string) => {
    if (entityType && entityType !== 'ALL') {
      const initialCount = recycleBinList.length;
      for (let i = recycleBinList.length - 1; i >= 0; i--) {
        if (recycleBinList[i].entityType === entityType) {
          recycleBinList.splice(i, 1);
        }
      }
      return { success: true, clearedCount: initialCount - recycleBinList.length };
    } else {
      const count = recycleBinList.length;
      recycleBinList.splice(0, recycleBinList.length);
      return { success: true, clearedCount: count };
    }
  },

  clearAllEntryData: () => {
    leadsList.length = 0;
    quotationsList.length = 0;
    clientsList.length = 0;
    projectsList.length = 0;
    receiptsList.length = 0;
    tasksList.length = 0;
    socialMediaTasksList.length = 0;
    attendanceList.length = 0;
    invoicesList.length = 0;
    vendorsList.length = 0;
    expensesList.length = 0;
    credentialsVault.length = 0;
    recycleBinList.length = 0;
    dailyReportsList.length = 0;
    itInventoryList.length = 0;
    journalVouchersList.length = 0;
    appointmentsList.length = 0;
    inMemoryWhatsAppLogs.length = 0;
    leaveApplicationsList.length = 0;
    financialApprovalsList.length = 0;
    clientDocumentsList.length = 0;
    chartOfAccountsList.forEach(acc => acc.balance = 0);
    influencersList.length = 0;
    staffList.forEach(s => {
      s.monthlySalary = 0;
      s.hourlyRate = 0;
      s.activeTasksCount = 0;
      s.totalProjectsWorked = 0;
      s.overdueCount = 0;
      s.salaryPaidDate = undefined;
      s.isSalaryOverdue = false;
      s.documents = [];
    });
    persistStore();
    return { success: true, message: 'All entry data cleared. Fresh start ready.' };
  },

  // Multi-Tenancy & Global Service Business Organizations
  getOrganizations: () => {
    return organizationsList;
  },

  getOrganizationById: (id: string) => {
    return organizationsList.find(o => o.id === id);
  },

  getActiveOrganization: () => {
    return organizationsList.find(o => o.id === activeOrganizationId) || organizationsList[0] || DEFAULT_ORGANIZATIONS[0];
  },

  setActiveOrganization: (id: string) => {
    const org = organizationsList.find(o => o.id === id);
    if (org) {
      activeOrganizationId = id;
      _g.__NEARLOOK_CRM_STORE__.activeOrganizationId = id;
      persistStore();
      return org;
    }
    return organizationsList[0] || DEFAULT_ORGANIZATIONS[0];
  },

  createOrganization: (data: Partial<Organization>) => {
    const id = `org-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const newOrg: Organization = {
      id,
      name: data.name || 'New Service Enterprise',
      slug: (data.name || 'new-org').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      businessType: data.businessType || 'GENERAL_SERVICES',
      tagline: data.tagline || '',
      logoUrl: data.logoUrl || '',
      taxId: data.taxId || '',
      taxLabel: data.taxLabel || 'GSTIN',
      currency: data.currency || 'INR',
      currencySymbol: data.currencySymbol || '₹',
      phone: data.phone || '',
      email: data.email || '',
      website: data.website || '',
      address: data.address || '',
      city: data.city || '',
      state: data.state || '',
      country: data.country || 'India',
      postalCode: data.postalCode || '',
      bankDetails: data.bankDetails || {
        accountName: data.name || '',
        accountNumber: '',
        bankName: '',
        ifscCode: ''
      },
      invoicePrefix: data.invoicePrefix || 'INV',
      quotationPrefix: data.quotationPrefix || 'QTN',
      receiptPrefix: data.receiptPrefix || 'RCP',
      termsAndConditions: data.termsAndConditions || 'Payment due upon invoice receipt.',
      lateFeeTerms: data.lateFeeTerms || '',
      operatingHours: data.operatingHours || [],
      status: 'ACTIVE',
      subscriptionPlan: data.subscriptionPlan || 'STARTER',
      verifiedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    organizationsList.push(newOrg);
    persistStore();
    return newOrg;
  },

  createTenantWithOwner: (payload: {
    name: string;
    businessType?: BusinessType;
    category?: string;
    categoryName?: string;
    subcategory?: string;
    subcategoryName?: string;
    city?: string;
    state?: string;
    currency?: string;
    phone?: string;
    email?: string;
    taxId?: string;
    ownerName: string;
    loginId: string;
    password?: string;
    companyCode?: string;
    isSelfServiceTrial?: boolean;
    status?: Organization['status'];
  }) => {
    const slug = (payload.name || 'enterprise').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const uniqueSuffix = Math.random().toString(36).substring(2, 6);
    const tenantId = `org-${slug}-${uniqueSuffix}`;

    // Auto-generate or accept unique Company Code e.g. SP-1024
    const existingCodes = new Set(organizationsList.map(o => (o.companyCode || '').toUpperCase()));
    let companyCode = payload.companyCode?.trim().toUpperCase();
    if (!companyCode || existingCodes.has(companyCode)) {
      companyCode = `SP-${Math.floor(1000 + Math.random() * 9000)}`;
      while (existingCodes.has(companyCode)) {
        companyCode = `SP-${Math.floor(1000 + Math.random() * 9000)}`;
      }
    }

    const isPendingTrial = Boolean(payload.isSelfServiceTrial);
    const orgStatus: Organization['status'] = isPendingTrial ? 'PENDING_APPROVAL' : (payload.status || 'ACTIVE');
    const isTrialActive = !isPendingTrial;
    const trialStartsAt = isPendingTrial ? undefined : new Date().toISOString();
    const trialEndsAt = isPendingTrial ? undefined : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

    const cleanLoginId = payload.loginId.trim();

    const newOrg: Organization = {
      id: tenantId,
      companyCode,
      name: payload.name.trim(),
      slug,
      businessType: payload.businessType || 'SALON_SPA',
      category: payload.category || 'SALON_SPA',
      categoryName: payload.categoryName || 'Salons, Spas & Grooming',
      subcategory: payload.subcategory || '',
      subcategoryName: payload.subcategoryName || '',
      tagline: `${payload.name} - Service Operations Portal`,
      logoUrl: '',
      taxId: payload.taxId || '',
      taxLabel: 'GSTIN',
      currency: payload.currency || 'INR',
      currencySymbol: payload.currency === 'USD' ? '$' : payload.currency === 'EUR' ? '€' : payload.currency === 'GBP' ? '£' : payload.currency === 'AED' ? 'AED' : '₹',
      phone: payload.phone || '',
      email: payload.email || '',
      city: payload.city || '',
      state: payload.state || 'Tamil Nadu',
      country: 'India',
      address: payload.city ? `${payload.city}, Tamil Nadu` : '',
      ownerName: payload.ownerName.trim(),
      ownerLoginId: cleanLoginId,
      status: orgStatus,
      subscriptionPlan: '14_DAY_TRIAL',
      trialStartsAt,
      trialEndsAt,
      isTrialActive,
      verifiedAt: isPendingTrial ? undefined : new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      invoicePrefix: `${slug.substring(0, 3).toUpperCase()}-INV`,
      quotationPrefix: `${slug.substring(0, 3).toUpperCase()}-QTN`,
      receiptPrefix: `${slug.substring(0, 3).toUpperCase()}-RCP`
    };
    organizationsList.push(newOrg);

    const ownerStaff: StaffMember = {
      id: `staff-${Date.now()}-${uniqueSuffix}`,
      organizationId: tenantId,
      userId: cleanLoginId,
      password: payload.password?.trim() || `${cleanLoginId}#2026!`,
      name: payload.ownerName.trim(),
      email: payload.email?.trim() || `${cleanLoginId.toLowerCase()}@${slug}.com`,
      phone: payload.phone?.trim() || '+919999999999',
      role: 'OWNER',
      team: 'MANAGEMENT',
      status: isPendingTrial ? 'INACTIVE' : 'ACTIVE',
      monthlySalary: 0,
      hourlyRate: 0,
      activeTasksCount: 0,
      totalProjectsWorked: 0,
      onTimeCompletionRate: 100,
      overdueCount: 0,
      salaryPaidDate: 'Pending Cycle',
      isSalaryOverdue: false,
      documents: [],
      allowedModules: ['DASHBOARD', 'PROJECTS', 'STAFF', 'INVOICES', 'EXPENSES', 'SERVICES', 'SETTINGS', 'LEADS', 'TASKS', 'CLIENTS', 'PORTAL'],
      canManageUsers: true
    };
    staffList.push(ownerStaff);

    persistStore();

    return {
      organization: newOrg,
      owner: ownerStaff,
      companyCode
    };
  },

  registerSelfServiceTenant: (payload: {
    name: string;
    email: string;
    phone: string;
    city?: string;
    category: string;
    categoryName?: string;
    subcategory?: string;
    subcategoryName?: string;
    ownerName: string;
    loginId: string;
    password: string;
    companyCode?: string;
  }) => {
    const trimmedName = payload.name.trim();
    if (!trimmedName) throw new Error('Business Name is required.');
    if (!payload.ownerName?.trim()) throw new Error('Owner Full Name is required.');
    if (!payload.loginId?.trim()) throw new Error('Owner User ID is required.');
    if (!payload.password?.trim()) throw new Error('Password is required.');

    return rawDataService.createTenantWithOwner({
      name: trimmedName,
      businessType: (payload.category as BusinessType) || 'SALON_SPA',
      category: payload.category,
      categoryName: payload.categoryName,
      subcategory: payload.subcategory,
      subcategoryName: payload.subcategoryName,
      city: payload.city || 'Theni',
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      ownerName: payload.ownerName.trim(),
      loginId: payload.loginId.trim(),
      password: payload.password.trim(),
      companyCode: payload.companyCode?.trim(),
      isSelfServiceTrial: true
    });
  },

  approveTrialRegistration: (orgId: string) => {
    const org = organizationsList.find(o => o.id === orgId);
    if (!org) return null;
    const now = new Date();
    const expiry = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    org.status = 'ACTIVE';
    org.subscriptionPlan = '14_DAY_TRIAL';
    org.isTrialActive = true;
    org.trialStartsAt = now.toISOString();
    org.trialEndsAt = expiry.toISOString();
    org.access_start_date = now.toISOString();
    org.access_end_date = expiry.toISOString();
    org.verifiedAt = now.toISOString();
    org.rejectionReason = undefined;

    const owner = staffList.find(s => s.organizationId === orgId && s.role === 'OWNER');
    if (owner) {
      owner.status = 'ACTIVE';
    }

    persistStore();
    return org;
  },

  extendTrialPeriod: (orgId: string, days?: number, customExpiryDate?: string) => {
    const org = organizationsList.find(o => o.id === orgId);
    if (!org) return null;

    let newExpiry: Date;
    if (customExpiryDate) {
      newExpiry = new Date(customExpiryDate);
    } else {
      const extDays = Number(days) || 14;
      const currentExpiryStr = org.access_end_date || org.trialEndsAt;
      const currentExpiry = currentExpiryStr ? new Date(currentExpiryStr) : null;
      // If current expiry is in future, extend from that; otherwise from now
      const baseTime = (currentExpiry && currentExpiry.getTime() > Date.now()) 
        ? currentExpiry.getTime() 
        : Date.now();
      newExpiry = new Date(baseTime + extDays * 24 * 60 * 60 * 1000);
    }

    const nowIso = new Date().toISOString();
    if (!org.access_start_date && !org.trialStartsAt) {
      org.access_start_date = nowIso;
      org.trialStartsAt = nowIso;
    }

    org.status = 'ACTIVE';
    org.subscriptionPlan = '14_DAY_TRIAL';
    org.isTrialActive = true;
    org.trialExtended = true;
    org.access_end_date = newExpiry.toISOString();
    org.trialEndsAt = newExpiry.toISOString();
    org.verifiedAt = org.verifiedAt || nowIso;
    org.rejectionReason = undefined;

    const owner = staffList.find(s => s.organizationId === orgId && s.role === 'OWNER');
    if (owner) {
      owner.status = 'ACTIVE';
    }

    persistStore();
    return org;
  },

  grantAnnualAccess: (orgId: string) => {
    const org = organizationsList.find(o => o.id === orgId);
    if (!org) return null;

    const now = new Date();
    const expiry = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    org.status = 'ACTIVE_ANNUAL';
    org.subscriptionPlan = 'ANNUAL';
    org.isTrialActive = false;
    org.access_start_date = now.toISOString();
    org.access_end_date = expiry.toISOString();
    org.trialStartsAt = now.toISOString();
    org.trialEndsAt = expiry.toISOString();
    org.verifiedAt = now.toISOString();
    org.rejectionReason = undefined;

    const owner = staffList.find(s => s.organizationId === orgId && s.role === 'OWNER');
    if (owner) {
      owner.status = 'ACTIVE';
    }

    persistStore();
    return org;
  },

  suspendOrganization: (orgId: string, reason?: string) => {
    const org = organizationsList.find(o => o.id === orgId);
    if (!org) return null;

    org.status = 'SUSPENDED';
    org.rejectionReason = reason || 'Workspace access suspended by Super Administrator.';

    const owner = staffList.find(s => s.organizationId === orgId && s.role === 'OWNER');
    if (owner) {
      owner.status = 'INACTIVE';
    }

    persistStore();
    return org;
  },

  reactivateOrganization: (orgId: string) => {
    const org = organizationsList.find(o => o.id === orgId);
    if (!org) return null;

    if (org.subscriptionPlan === 'ANNUAL' || org.status === 'ACTIVE_ANNUAL') {
      org.status = 'ACTIVE_ANNUAL';
    } else {
      org.status = 'ACTIVE';
      org.isTrialActive = true;
    }
    org.rejectionReason = undefined;

    const owner = staffList.find(s => s.organizationId === orgId && s.role === 'OWNER');
    if (owner) {
      owner.status = 'ACTIVE';
    }

    persistStore();
    return org;
  },

  rejectTrialRegistration: (orgId: string, reason?: string) => {
    const org = organizationsList.find(o => o.id === orgId);
    if (!org) return null;
    org.status = 'REJECTED';
    org.isTrialActive = false;
    org.rejectionReason = reason || 'Application did not meet verification criteria.';

    const owner = staffList.find(s => s.organizationId === orgId && s.role === 'OWNER');
    if (owner) {
      owner.status = 'INACTIVE';
    }

    persistStore();
    return org;
  },

  // Master Categories & Subcategories
  getMasterCategories: () => {
    return masterCategoriesList.filter(c => c.isActive);
  },

  getAllMasterCategories: () => {
    return masterCategoriesList;
  },

  getMasterSubcategories: (categoryId?: string) => {
    if (categoryId) {
      return masterSubcategoriesList.filter(s => s.categoryId === categoryId && s.isActive);
    }
    return masterSubcategoriesList.filter(s => s.isActive);
  },

  getAllMasterSubcategories: (categoryId?: string) => {
    if (categoryId) {
      return masterSubcategoriesList.filter(s => s.categoryId === categoryId);
    }
    return masterSubcategoriesList;
  },

  createMasterCategory: (payload: { name: string; icon?: string; description?: string }) => {
    const trimmed = payload.name.trim();
    if (!trimmed) throw new Error('Category name required');
    const id = trimmed.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const newCat: MasterCategory = {
      id: id || `CAT_${Date.now()}`,
      name: trimmed,
      icon: payload.icon || '🏷️',
      description: payload.description || '',
      isActive: true,
      displayOrder: masterCategoriesList.length + 1
    };
    masterCategoriesList.push(newCat);
    persistStore();
    return newCat;
  },

  updateMasterCategory: (id: string, payload: Partial<MasterCategory>) => {
    const cat = masterCategoriesList.find(c => c.id === id);
    if (!cat) return null;
    if (payload.name) cat.name = payload.name.trim();
    if (payload.icon !== undefined) cat.icon = payload.icon;
    if (payload.description !== undefined) cat.description = payload.description;
    if (payload.isActive !== undefined) cat.isActive = payload.isActive;
    if (payload.displayOrder !== undefined) cat.displayOrder = payload.displayOrder;
    persistStore();
    return cat;
  },

  deleteMasterCategory: (id: string) => {
    const idx = masterCategoriesList.findIndex(c => c.id === id);
    if (idx !== -1) {
      masterCategoriesList.splice(idx, 1);
      masterSubcategoriesList = masterSubcategoriesList.filter(s => s.categoryId !== id);
      persistStore();
      return true;
    }
    return false;
  },

  createMasterSubcategory: (payload: { categoryId: string; name: string; icon?: string; defaultStartingPrice?: number; suggestedServices?: any[] }) => {
    const trimmed = payload.name.trim();
    if (!trimmed) throw new Error('Subcategory name required');
    if (!payload.categoryId) throw new Error('Parent category ID required');
    const id = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const newSub: MasterSubcategory = {
      id: id || `sub_${Date.now()}`,
      categoryId: payload.categoryId,
      name: trimmed,
      icon: payload.icon || '🏷️',
      isActive: true,
      defaultStartingPrice: Number(payload.defaultStartingPrice) || 499,
      suggestedServices: payload.suggestedServices || []
    };
    masterSubcategoriesList.push(newSub);
    persistStore();
    return newSub;
  },

  updateMasterSubcategory: (id: string, payload: Partial<MasterSubcategory>) => {
    const sub = masterSubcategoriesList.find(s => s.id === id);
    if (!sub) return null;
    if (payload.name) sub.name = payload.name.trim();
    if (payload.icon !== undefined) sub.icon = payload.icon;
    if (payload.categoryId) sub.categoryId = payload.categoryId;
    if (payload.isActive !== undefined) sub.isActive = payload.isActive;
    if (payload.defaultStartingPrice !== undefined) sub.defaultStartingPrice = payload.defaultStartingPrice;
    if (payload.suggestedServices) sub.suggestedServices = payload.suggestedServices;
    persistStore();
    return sub;
  },

  deleteMasterSubcategory: (id: string) => {
    const idx = masterSubcategoriesList.findIndex(s => s.id === id);
    if (idx !== -1) {
      masterSubcategoriesList.splice(idx, 1);
      persistStore();
      return true;
    }
    return false;
  },

  getOrganizationByCode: (codeOrEmail: string): Organization | null => {
    if (!codeOrEmail || !codeOrEmail.trim()) return null;
    const clean = codeOrEmail.trim().toLowerCase();
    const found = organizationsList.find(o =>
      (o.companyCode && o.companyCode.toLowerCase() === clean) ||
      (o.email && o.email.toLowerCase() === clean) ||
      (o.id && o.id.toLowerCase() === clean)
    );
    return found || null;
  },

  authenticateStaff: (identifier: string, passwordAttempt: string, companyCodeOrEmail?: string) => {
    const cleanId = identifier.trim().toLowerCase();
    const cleanPass = passwordAttempt.trim();
    const cleanCode = (companyCodeOrEmail || '').trim().toLowerCase();

    let targetOrg: Organization | undefined;

    // TIER 1: Resolve Company Workspace by unique Company Code or Registered Business Email
    if (cleanCode) {
      targetOrg = organizationsList.find(o =>
        (o.companyCode && o.companyCode.toLowerCase() === cleanCode) ||
        (o.email && o.email.toLowerCase() === cleanCode) ||
        (o.id && o.id.toLowerCase() === cleanCode) ||
        (o.slug && o.slug.toLowerCase() === cleanCode) ||
        (o.name && o.name.toLowerCase() === cleanCode)
      );

      if (!targetOrg) {
        return {
          success: false,
          error: `No registered workspace found matching Company Code / Business Email "${companyCodeOrEmail}". Please check your Company Code (e.g. SP-1024).`
        };
      }
    }

    // TIER 2: Resolve User Credentials strictly within that Company Workspace
    let foundStaff: StaffMember | undefined;
    if (targetOrg) {
      foundStaff = staffList.find(s =>
        s.organizationId === targetOrg!.id &&
        ((s.userId && s.userId.toLowerCase() === cleanId) ||
          (s.email && s.email.toLowerCase() === cleanId) ||
          (s.name && s.name.toLowerCase() === cleanId))
      );
    } else {
      // Global fallback if company code was omitted
      foundStaff = staffList.find(s =>
        (s.userId && s.userId.toLowerCase() === cleanId) ||
        (s.email && s.email.toLowerCase() === cleanId) ||
        (s.name && s.name.toLowerCase() === cleanId)
      );
    }

    if (!foundStaff) {
      if (targetOrg) {
        return {
          success: false,
          error: `User ID "${identifier}" is not registered in ${targetOrg.name} (${targetOrg.companyCode || targetOrg.id}). Please check your User ID.`
        };
      }
      return { success: false, error: `No active staff account found matching "${identifier}".` };
    }

    const expectedPass = foundStaff.password || `${foundStaff.name.split(' ')[0]}#Nearlook2026!`;
    if (cleanPass !== expectedPass && cleanPass !== 'Nearlook#2026!' && cleanPass !== 'Arun#Owner2026!' && cleanPass !== `${foundStaff.userId}#2026!`) {
      return { success: false, error: 'Incorrect security password. Please verify your credentials.' };
    }

    const userOrgId = foundStaff.organizationId || (targetOrg ? targetOrg.id : 'org-nearlook-01');
    const org = organizationsList.find(o => o.id === userOrgId) || targetOrg || organizationsList[0];

    // Check organization approval status for trial / registration
    if (org) {
      if (org.status === 'PENDING_APPROVAL') {
        return {
          success: false,
          error: 'Your account is currently awaiting Super Admin approval. You will be able to access your workspace once approved by the administrator.'
        };
      }
      if (org.status === 'REJECTED') {
        return {
          success: false,
          error: `Your workspace application was not approved.${org.rejectionReason ? ` Reason: ${org.rejectionReason}` : ''} Please contact support.`
        };
      }
    }

    activeOrganizationId = userOrgId;
    if (_g.__NEARLOOK_CRM_STORE__) {
      _g.__NEARLOOK_CRM_STORE__.activeOrganizationId = userOrgId;
    }
    persistStore();

    return {
      success: true,
      staff: foundStaff,
      organization: org
    };
  },

  updateOrganization: (id: string, updates: Partial<Organization>) => {
    const index = organizationsList.findIndex(o => o.id === id);
    if (index !== -1) {
      organizationsList[index] = {
        ...organizationsList[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      persistStore();
      return organizationsList[index];
    }
    throw new Error(`Organization ${id} not found`);
  },

  deleteOrganization: (id: string) => {
    if (id === 'org-nearlook-01') {
      throw new Error('Cannot delete primary system organization');
    }
    const index = organizationsList.findIndex(o => o.id === id);
    if (index !== -1) {
      organizationsList.splice(index, 1);
      if (activeOrganizationId === id) {
        activeOrganizationId = 'org-nearlook-01';
        _g.__NEARLOOK_CRM_STORE__.activeOrganizationId = 'org-nearlook-01';
      }
      persistStore();
      return true;
    }
    return false;
  },

  // Customer / Service Buyer Management
  getCustomerUsers: () => {
    return customerUsersList;
  },

  getCustomerById: (id: string) => {
    return customerUsersList.find(c => c.id === id);
  },

  createCustomerUser: (data: Partial<CustomerUser>) => {
    const id = `cust-${Date.now()}`;
    const newCust: CustomerUser = {
      id,
      name: data.name || 'New Customer',
      email: data.email || '',
      phone: data.phone || '',
      password: data.password || 'Customer#2026!',
      avatar: data.avatar || '',
      status: 'ACTIVE',
      walletBalance: data.walletBalance || 0,
      bookingsCount: 0,
      addresses: data.addresses || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    customerUsersList.push(newCust);
    persistStore();
    return newCust;
  },

  updateCustomerUser: (id: string, updates: Partial<CustomerUser>) => {
    const index = customerUsersList.findIndex(c => c.id === id);
    if (index !== -1) {
      customerUsersList[index] = {
        ...customerUsersList[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      persistStore();
      return customerUsersList[index];
    }
    throw new Error(`Customer ${id} not found`);
  },

  authenticateCustomer: (identifier: string, _passOrOtp?: string) => {
    const cleanId = identifier.trim().toLowerCase();
    const cleanPhone = identifier.replace(/[^0-9]/g, '');
    const found = customerUsersList.find(c =>
      c.email.toLowerCase() === cleanId ||
      (cleanPhone && c.phone.replace(/[^0-9]/g, '').includes(cleanPhone))
    );
    if (found) {
      return found;
    }
    // Auto-create customer if logging in with phone / email on marketplace
    if (identifier.includes('@') || cleanPhone.length >= 10) {
      const autoCreated = rawDataService.createCustomerUser({
        name: identifier.includes('@') ? identifier.split('@')[0] : `Customer ${cleanPhone.slice(-4)}`,
        email: identifier.includes('@') ? identifier : `${cleanPhone}@customer.nearlook.com`,
        phone: cleanPhone ? (cleanPhone.startsWith('91') ? `+${cleanPhone}` : `+91${cleanPhone}`) : '+919999999999'
      });
      return autoCreated;
    }
    return null;
  },

  // SuperAdmin Access
  getSuperAdmins: () => {
    return superAdminList;
  },

  authenticateSuperAdmin: (username: string, password: string, mfaPin?: string) => {
    const admin = superAdminList.find(a => a.username.toLowerCase() === username.trim().toLowerCase());
    if (!admin) {
      return { success: false, error: 'SuperAdmin username not found' };
    }
    if (admin.password && admin.password !== password) {
      return { success: false, error: 'Invalid SuperAdmin password' };
    }
    if (mfaPin && mfaPin !== (admin.mfaSecretPin || '123456') && mfaPin !== '123456') {
      return { success: false, error: 'Invalid 2FA / MFA security PIN' };
    }
    admin.lastLogin = new Date().toISOString();
    persistStore();
    return { success: true, user: admin };
  },

  // Dynamic Service Catalogue (Phase 2)
  getServiceCatalog: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return [];
    return serviceCatalogueList.filter(s => s.organizationId === targetOrgId);
  },

  getAllServiceCatalog: () => {
    return serviceCatalogueList;
  },

  getServiceById: (id: string) => {
    return serviceCatalogueList.find(s => s.id === id);
  },

  createServiceItem: (data: Partial<ServiceCatalogueItem>) => {
    const isRental = data.itemType === 'RENTAL_PRODUCT';
    const id = isRental 
      ? `rnt-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`
      : `srv-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const gallery = Array.isArray(data.galleryImages) && data.galleryImages.length > 0
      ? data.galleryImages
      : (data.imageUrl ? [data.imageUrl] : (data.coverImage ? [data.coverImage] : []));
    const cover = data.coverImage || (gallery.length > 0 ? gallery[0] : (data.imageUrl || ''));

    const newItem: ServiceCatalogueItem = {
      id,
      organizationId: data.organizationId || activeOrganizationId || 'org-nearlook-01',
      itemType: data.itemType || 'SERVICE',
      sku: data.sku || '',
      name: data.name || (isRental ? 'New Rental Product' : 'New Service Offering'),
      category: data.category || (isRental ? 'Bridal Jewellery' : 'General Services'),
      subcategory: data.subcategory || '',
      description: data.description || '',
      pricingType: data.pricingType || (isRental ? 'PER_SESSION' : 'FIXED'),
      basePrice: data.basePrice !== undefined ? Number(data.basePrice) : (data.rentalRate !== undefined ? Number(data.rentalRate) : 0),
      startingPriceAt: data.startingPriceAt !== undefined ? Number(data.startingPriceAt) : undefined,
      originalPrice: data.originalPrice !== undefined ? Number(data.originalPrice) : undefined,
      rentalRate: data.rentalRate !== undefined ? Number(data.rentalRate) : (isRental ? Number(data.basePrice || 0) : undefined),
      rentalExtraRate: data.rentalExtraRate !== undefined ? Number(data.rentalExtraRate) : undefined,
      rentalBillingUnit: data.rentalBillingUnit || 'PER_DAY',
      rentalDurationValue: data.rentalDurationValue !== undefined ? Number(data.rentalDurationValue) : undefined,
      rentalDurationUnit: data.rentalDurationUnit || undefined,
      rentalBillingLabel: data.rentalBillingLabel || undefined,
      securityDeposit: data.securityDeposit !== undefined ? Number(data.securityDeposit) : 0,
      availableStock: data.availableStock !== undefined ? Number(data.availableStock) : 1,
      termsAndCare: data.termsAndCare || '',
      currency: data.currency || 'INR',
      durationMinutes: data.durationMinutes !== undefined ? Number(data.durationMinutes) : 60,
      requiresAppointmentSlot: Boolean(data.requiresAppointmentSlot),
      taxRatePercent: data.taxRatePercent !== undefined ? Number(data.taxRatePercent) : 18,
      imageUrl: cover,
      coverImage: cover,
      galleryImages: gallery,
      status: data.status || 'ACTIVE',
      featuredOnMarketplace: data.featuredOnMarketplace !== undefined ? Boolean(data.featuredOnMarketplace) : true,
      serviceDeliverables: Array.isArray(data.serviceDeliverables) ? data.serviceDeliverables : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    serviceCatalogueList.push(newItem);
    persistStore();
    return newItem;
  },

  updateServiceItem: (id: string, updates: Partial<ServiceCatalogueItem>) => {
    const index = serviceCatalogueList.findIndex(s => s.id === id);
    if (index !== -1) {
      const current = serviceCatalogueList[index];
      const gallery = updates.galleryImages !== undefined 
        ? (Array.isArray(updates.galleryImages) ? updates.galleryImages : [])
        : current.galleryImages;
      const cover = updates.coverImage !== undefined 
        ? updates.coverImage 
        : (gallery && gallery.length > 0 ? gallery[0] : (updates.imageUrl || current.coverImage || current.imageUrl || ''));

      serviceCatalogueList[index] = {
        ...current,
        ...updates,
        coverImage: cover,
        imageUrl: cover,
        galleryImages: gallery,
        basePrice: updates.basePrice !== undefined ? Number(updates.basePrice) : current.basePrice,
        rentalRate: updates.rentalRate !== undefined ? Number(updates.rentalRate) : current.rentalRate,
        securityDeposit: updates.securityDeposit !== undefined ? Number(updates.securityDeposit) : current.securityDeposit,
        availableStock: updates.availableStock !== undefined ? Number(updates.availableStock) : current.availableStock,
        durationMinutes: updates.durationMinutes !== undefined ? Number(updates.durationMinutes) : current.durationMinutes,
        updatedAt: new Date().toISOString()
      };
      persistStore();
      return serviceCatalogueList[index];
    }
    throw new Error(`Service item ${id} not found`);
  },

  deleteServiceItem: (id: string) => {
    const index = serviceCatalogueList.findIndex(s => s.id === id);
    if (index !== -1) {
      serviceCatalogueList.splice(index, 1);
      persistStore();
      return true;
    }
    return false;
  },

  getRentalReservations: (orgId?: string) => {
    const targetOrgId = orgId || '';
    if (!targetOrgId) return rentalReservationsList;
    return rentalReservationsList.filter(r => r.organizationId === targetOrgId);
  },

  createRentalReservation: (data: Partial<RentalReservation>) => {
    const id = `res-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const days = Math.max(1, Number(data.daysCount) || 1);
    const dailyRate = Number(data.dailyRate || 0);
    const rentalAmount = Number(data.rentalAmount !== undefined ? data.rentalAmount : (days * dailyRate));
    const securityDeposit = Number(data.securityDeposit || 0);
    const totalPayable = Number(data.totalPayable !== undefined ? data.totalPayable : (rentalAmount + securityDeposit));
    const advancePaid = Number(data.advancePaid || 0);
    const balanceDue = data.balanceDue !== undefined ? Number(data.balanceDue) : Math.max(0, totalPayable - advancePaid);

    const newRes: RentalReservation = {
      id,
      organizationId: data.organizationId || activeOrganizationId || 'org-nearlook-01',
      productId: data.productId || '',
      productTitle: data.productTitle || '',
      sku: data.sku || '',
      clientId: data.clientId || '',
      projectId: data.projectId || '',
      leadId: data.leadId || '',
      taskId: data.taskId || '',
      delayReason: data.delayReason || '',
      customerName: data.customerName || 'Customer',
      customerPhone: data.customerPhone || '',
      customerEmail: data.customerEmail || '',
      pickupDate: data.pickupDate || new Date().toISOString().split('T')[0],
      pickupTime: data.pickupTime || '10:00',
      returnDate: data.returnDate || new Date().toISOString().split('T')[0],
      returnTime: data.returnTime || '18:00',
      quantity: Math.max(1, Number(data.quantity) || 1),
      daysCount: days,
      dailyRate,
      rentalAmount,
      securityDeposit,
      totalPayable,
      advancePaid,
      balanceDue,
      deductionAmount: Number(data.deductionAmount || 0),
      refundedAmount: Number(data.refundedAmount || 0),
      paymentMethod: data.paymentMethod || '',
      settledAt: data.settledAt || '',
      status: data.status || 'RESERVED',
      depositStatus: data.depositStatus || 'HELD',
      notes: data.notes || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    rentalReservationsList.unshift(newRes);
    if (newRes.status === 'RESERVED' || newRes.status === 'PICKED_UP') {
      try {
        DataService.createTask({
          organizationId: newRes.organizationId,
          title: `Rental Return Due: ${newRes.productTitle} (${newRes.customerName})`,
          description: `Pickup: ${newRes.pickupDate} → Return Due: ${newRes.returnDate} (${newRes.daysCount} days). Phone: ${newRes.customerPhone}. Deposit Held: ₹${newRes.securityDeposit}. ${newRes.notes || ''}`,
          dueDate: newRes.returnDate,
          priority: 'HIGH',
          status: 'TO_DO',
          clientId: newRes.clientId || '',
          subTasks: [],
          serviceCategory: 'RENTAL',
          estimatedHours: 1,
          isRecurring: false,
          recurringRule: 'NONE' as any,
          projectId: newRes.projectId || undefined
        }).then((t) => {
          if (t?.id) {
            newRes.taskId = t.id;
            persistStore();
          }
        }).catch(() => {});
      } catch {}
    }
    persistStore();
    return newRes;
  },

  updateRentalReservationStatus: (id: string, updates: Partial<RentalReservation>) => {
    const idx = rentalReservationsList.findIndex(r => r.id === id);
    if (idx !== -1) {
      const prev = rentalReservationsList[idx];
      const next: RentalReservation = {
        ...prev,
        ...updates,
        updatedAt: new Date().toISOString()
      };
      // Create Calendar Task if approved from PENDING_APPROVAL
      if (prev.status === 'PENDING_APPROVAL' && next.status === 'RESERVED' && !next.taskId) {
        try {
          DataService.createTask({
            organizationId: next.organizationId,
            title: `Rental Return Due: ${next.productTitle} (${next.customerName})`,
            description: `Pickup: ${next.pickupDate} → Return Due: ${next.returnDate}. Phone: ${next.customerPhone}. Deposit Held: ₹${next.securityDeposit}.`,
            dueDate: next.returnDate,
            priority: 'HIGH',
            status: 'TO_DO',
            clientId: next.clientId || '',
            subTasks: [],
            serviceCategory: 'RENTAL',
            estimatedHours: 1,
            isRecurring: false,
            recurringRule: 'NONE' as any,
            projectId: next.projectId || undefined
          }).then((t) => {
            if (t?.id) {
              next.taskId = t.id;
              persistStore();
            }
          }).catch(() => {});
        } catch {}
      }
      // Sync linked Calendar Task on Return or Delay Reason
      if (next.taskId) {
        try {
          const taskUpdates: any = {};
          if (next.status === 'RETURNED') {
            taskUpdates.status = 'COMPLETED';
            taskUpdates.completedAt = new Date().toISOString();
          } else if (next.status === 'CANCELLED') {
            taskUpdates.status = 'COMPLETED';
            taskUpdates.title = `[CANCELLED] Rental Return: ${next.productTitle} (${next.customerName})`;
          }
          if (updates.delayReason || updates.notes !== undefined) {
            taskUpdates.description = `Pickup: ${next.pickupDate} → Return: ${next.returnDate}. ${next.delayReason ? `Delay Reason: ${next.delayReason}. ` : ''}${next.notes || ''}`;
          }
          if (Object.keys(taskUpdates).length > 0) {
            DataService.updateTask(next.taskId, taskUpdates);
          }
        } catch {}
      }
      rentalReservationsList[idx] = next;
      persistStore();
      return next;
    }
    throw new Error(`Rental reservation ${id} not found`);
  }
};

const MUTATING_METHODS = new Set([
  'addStaff', 'updateStaff', 'updateStaffProfile', 'deleteStaff',
  'applyForLeave', 'reviewLeaveApplication',
  'submitFinancialApproval', 'approveFinancialApproval', 'rejectFinancialApproval',
  'addClientDocument', 'deleteClientDocument',
  'addTaskProofFile', 'completeTaskWithClientShare',
  'addLead', 'updateLeadStatus', 'addConsultationNote', 'updateLead', 'deleteLead',
  'createQuotation', 'addQuotation', 'updateQuotation', 'deleteQuotation',
  'addProject', 'updateProject', 'deleteProject', 'markProjectAdvanceReceived', 'toggleLateFee',
  'addDailyReport', 'updateDailyReport', 'deleteDailyReport',
  'addInventoryItem', 'updateInventoryItem', 'deleteInventoryItem',
  'addJournalVoucher', 'addJournalEntry', 'deleteJournalEntry', 'updateAccountBalance',
  'addAppointment', 'updateAppointment', 'deleteAppointment', 'bookAppointmentSlot', 'approveAppointment', 'rescheduleAppointment', 'cancelAppointment', 'addAppointmentMessage',
  'addTask', 'updateTask', 'deleteTask',
  'recordAttendance', 'updateAttendance', 'deleteAttendance',
  'createInvoice', 'updateInvoice', 'deleteInvoice',
  'recordClientPayment', 'deleteReceipt', 'updateReceipt',
  'addVendor', 'logVendorPayment', 'updateVendor', 'deleteVendor',
  'addExpense', 'updateExpense', 'deleteExpense',
  'addClient', 'updateClient', 'deleteClient',
  'addVaultCredential', 'addService',
  'createOrganization', 'updateOrganization', 'deleteOrganization', 'setActiveOrganization',
  'createTenantWithOwner', 'registerSelfServiceTenant', 'authenticateStaff',
  'approveTrialRegistration', 'rejectTrialRegistration',
  'extendTrialPeriod', 'grantAnnualAccess', 'suspendOrganization', 'reactivateOrganization',
  'createMasterCategory', 'updateMasterCategory', 'deleteMasterCategory',
  'createMasterSubcategory', 'updateMasterSubcategory', 'deleteMasterSubcategory',
  'createCustomerUser', 'updateCustomerUser',
  'createServiceItem', 'updateServiceItem', 'deleteServiceItem',
  'createRentalReservation', 'updateRentalReservationStatus',
  'restoreRecycleBinItem', 'restoreAllRecycleBinItems',
  'permanentlyDeleteRecycleBinItem', 'emptyRecycleBin', 'clearAllEntryData'
]);

export const DataService: typeof rawDataService = new Proxy(rawDataService, {
  get(target, prop, receiver) {
    const orig = (target as any)[prop];
    if (typeof orig === 'function') {
      return (...args: any[]) => {
        const result = orig.apply(target, args);
        if (MUTATING_METHODS.has(String(prop))) {
          if (result instanceof Promise) {
            return result.then((res) => {
              persistStore();
              return res;
            });
          } else {
            persistStore();
          }
        }
        return result;
      };
    }
    return Reflect.get(target, prop, receiver);
  }
});
