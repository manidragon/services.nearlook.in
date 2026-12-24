export type StaffRole =
  | 'ADMIN'
  | 'OWNER'
  | 'ACCOUNT_MANAGER'
  | 'PROJECT_MANAGER'
  | 'DEVELOPER'
  | 'FIELD_STAFF'
  | 'DESIGNER'
  | 'CONTENT_WRITER'
  | 'MARKETER'
  | (string & {});

export function formatRoleLabel(role?: string | null): string {
  if (!role) return 'STAFF';
  if (role === 'DEVELOPER') return 'STAFF';
  if (role === 'ACCOUNT_MANAGER') return 'ACCOUNTS MANAGER';
  if (role === 'PROJECT_MANAGER') return 'PROJECT MANAGER';
  if (role === 'FIELD_STAFF') return 'FIELD STAFF';
  return role.replace(/_/g, ' ');
}

export const NEUTRAL_TEAM_OPTIONS: { key: string; label: string }[] = [
  { key: 'OPERATIONS', label: 'General Operations' },
  { key: 'SERVICE_DELIVERY', label: 'Service Delivery / Specialist' },
  { key: 'FRONT_DESK', label: 'Front Desk & Client Support' },
  { key: 'ACCOUNTS', label: 'Accounts & Billing' },
  { key: 'FIELD_STAFF', label: 'Field / Floor Staff' },
  { key: 'MANAGEMENT', label: 'Management & Admin' },
];

export const NEUTRAL_ROLE_OPTIONS: { key: string; label: string; color?: string }[] = [
  { key: 'DEVELOPER', label: 'Operational Staff (Standard Employee)' },
  { key: 'FIELD_STAFF', label: 'Field Staff (Mobile App / Portal Only)' },
  { key: 'ACCOUNT_MANAGER', label: 'Accounts & Operations Manager' },
  { key: 'ADMIN', label: 'Administrator (Full CRM Access)' },
];

export function formatTeamLabel(team?: string | null, customMap?: Record<string, string>): string {
  if (!team) return 'General Operations';
  if (customMap && customMap[team]) return customMap[team];
  const found = NEUTRAL_TEAM_OPTIONS.find(t => t.key === team);
  if (found) return found.label;
  if (team === 'WEB_DEVELOPMENT') return 'Service Operations';
  if (team === 'WEB_DEV') return 'General Service';
  return team.replace(/_/g, ' ');
}

export type StaffTeam =
  | 'MANAGEMENT'
  | 'ACCOUNTS'
  | 'WEB_DEVELOPMENT'
  | 'MARKETING'
  | 'DESIGN'
  | 'CONTENT'
  | 'FIELD_STAFF'
  | (string & {});

export type StaffStatus = 'ACTIVE' | 'INACTIVE';

export interface StaffDocument {
  id: string;
  type: 'RESUME' | 'PAYSLIP' | 'ID_PROOF' | 'CERTIFICATE' | 'OTHER';
  name: string;
  url?: string;
  uploadedAt: string;
}

export interface StaffMember {
  id: string;
  organizationId?: string;
  userId: string; // e.g. STF-101
  password?: string; // Generated login password
  name: string;
  email: string;
  phone: string;
  address?: string;
  monthlySalary: number; // in ₹ INR
  hourlyRate: number; // in ₹ INR
  role: StaffRole;
  team: StaffTeam;
  status: StaffStatus;
  avatar?: string;
  documents?: StaffDocument[];
  activeTasksCount: number;
  totalProjectsWorked?: number;
  onTimeCompletionRate?: number;
  overdueCount?: number;
  salaryPaidDate?: string;
  isSalaryOverdue?: boolean;
  shiftTiming?: string;
  shiftStartTime?: string;
  shiftEndTime?: string;
  workingDaysPerMonth?: number;
  deductionsPerAbsence?: number;
  allowedModules?: string[];
  canManageUsers?: boolean;
}

export interface TaskProofFile {
  id: string;
  name: string;
  url: string;
  dataUrl?: string; // Uploaded local image / screenshot base64
  uploadedAt: string;
  fileSize?: string;
  notes?: string;
}

export interface TaskNote {
  id: string;
  author: string;
  role?: string;
  message: string;
  createdAt: string;
  authorId?: string;
  authorName?: string;
  authorRole?: string;
  note?: string;
}

export type LeaveType = 'CASUAL' | 'SICK' | 'PAID' | 'UNPAID';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LeaveApplication {
  id: string;
  organizationId?: string;
  staffId: string;
  staffName: string;
  staffRole: StaffRole;
  staffEmail?: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  daysCount: number;
  leaveType: LeaveType;
  reason: string;
  status: LeaveStatus;
  appliedAt: string;
  reviewedByStaffId?: string;
  reviewedByStaffName?: string;
  reviewNotes?: string;
  reviewedAt?: string;
  isPaidLeave?: boolean;
}

export type FinancialApprovalType =
  | 'INVOICE'
  | 'RECEIPT'
  | 'EXPENSE'
  | 'VENDOR_PAYOUT'
  | 'JOURNAL_VOUCHER';

export type FinancialApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface FinancialApprovalItem {
  id: string;
  organizationId?: string;
  type: FinancialApprovalType;
  title: string;
  amount: number;
  entityId: string;
  description: string;
  submittedByStaffId: string;
  submittedByStaffName: string;
  submittedByRole: StaffRole;
  status: FinancialApprovalStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewedByStaffName?: string;
  rejectionReason?: string;
  payload: any;
}

export type ClientDocCategory =
  | 'CONTRACT'
  | 'NDA'
  | 'BRAND_ASSET'
  | 'REQUIREMENTS'
  | 'DESIGN'
  | 'REPORT'
  | 'OTHER';

export interface ClientDocument {
  id: string;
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
  uploadedAt: string;
  notes?: string;
}

export type StandardServiceType =
  | 'SEO'
  | 'SOCIAL_MEDIA'
  | 'WEB_DEV'
  | 'PERFORMANCE_ADS'
  | 'BRANDING'
  | 'FULL_SUITE'
  | 'DESIGN'
  | 'CONTENT';

export type ServiceType = StandardServiceType | (string & {});

export interface AgencyService {
  id: string;
  organizationId?: string;
  label: string;
  isCustom?: boolean;
}

export type LeadStage =
  | 'NEW'
  | 'CONTACTED'
  | 'PROPOSAL_SENT'
  | 'NEGOTIATION'
  | 'WON'
  | 'LOST';

export type LeadSource =
  | 'WORD_OF_MOUTH'
  | 'CLIENT_REFERRAL'
  | 'GOOGLE_SEARCH'
  | 'GOOGLE_ADS'
  | 'WEBSITE'
  | 'SOCIAL_MEDIA_INSTAGRAM'
  | 'SOCIAL_MEDIA_LINKEDIN'
  | 'SOCIAL_MEDIA_YOUTUBE'
  | 'COLD_OUTREACH'
  | 'NETWORKING_EVENTS'
  | 'OTHER';

export interface ConsultationNote {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: StaffRole;
  text: string;
  createdAt: string;
  isPrivate?: boolean;
}

export interface CustomServiceAddon {
  id: string;
  name: string;
  price?: number;
  notes?: string;
  itemType?: 'CUSTOM_SERVICE' | 'ADD_ON';
}

export interface Lead {
  id: string;
  organizationId?: string;
  clientId?: string; // Linked existing client ID if applicable
  leadName: string;
  businessName: string;
  customerType?: 'INDIVIDUAL' | 'BUSINESS';
  clientType?: 'B2C' | 'B2B';
  businessCategory?: string; // e.g. Retail & E-Commerce, Healthcare, Real Estate, Technology, etc.
  address?: string; // Business/Office address
  city?: string;
  whatsappNumber: string;
  email?: string;
  contactName?: string;
  serviceInterested?: string;
  servicesInterested?: string[]; // Multiple selected services (e.g. ['WEB_DEV', 'AI_AUTOMATION', 'SOCIAL_MEDIA'])
  customServiceAddons?: CustomServiceAddon[]; // One-off add-on services / additional scope specific to this enquiry
  assignedStaffName?: string;
  serviceType: ServiceType;
  leadStage: LeadStage;
  source?: LeadSource;
  referrerName?: string;
  estimatedDealValue: number; // in ₹ INR (optional, defaults to 0)
  notes?: string;
  assignedTeam: StaffTeam;
  assignedManagerId?: string;
  assignedManager?: StaffMember;
  consultationNotes?: ConsultationNote[];
  leadGeneratedDate?: string; // YYYY-MM-DD
  contactedDate?: string; // YYYY-MM-DD
  nextFollowUpDate?: string; // YYYY-MM-DD
  followUpNotes?: string;
  convertedDate?: string; // YYYY-MM-DD (when won)
  followUpTaskId?: string; // ID of the linked task in calendar
  rentalReservationId?: string; // Linked rental booking request ID (if source is marketplace/rental)
  rentalRequest?: {
    productId: string;
    productTitle: string;
    pickupDate: string;
    pickupTime?: string;
    returnDate: string;
    returnTime?: string;
    quantity: number;
    rentalAmount: number;
    securityDeposit: number;
    status?: string;
  };
  isGreetingSent?: boolean; // Whether WhatsApp greeting was dispatched
  greetingSentAt?: string; // Timestamp when greeting was dispatched
  createdAt: string;
  updatedAt: string;
}

export type GSTType = 'ADDITIONAL_18' | 'INCLUSIVE_18' | 'NO_GST';

export interface QuotationLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number; // in ₹ INR
  amount: number; // in ₹ INR
  catalogItemId?: string;
  itemSource?: 'CATALOGUE_SERVICE' | 'CATALOGUE_RENTAL' | 'CUSTOM_ADDON';
  sku?: string;
}

export interface Quotation {
  id: string;
  organizationId?: string;
  quotationNumber: string; // e.g. "QTN-001-26"
  recoveredFrom?: string; // Previous quotation number if recovered from Recycle Bin
  leadId: string;
  clientBusiness: string;
  clientContact: string;
  clientPhone: string;
  clientEmail?: string;
  lineItems: QuotationLineItem[];
  subtotal: number;
  gstType: GSTType;
  taxAmount: number;
  totalAmount: number;
  internalTaxCalculated: number; // Underlying 18% GST component
  paymentTerms: string;
  lateFeeTerms: string;
  status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED';
  sentViaWhatsApp: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ClientType =
  | 'ONE_TIME_PROJECT'
  | 'RECURRING_RETAINER';

export type ClientStatus =
  | 'ONBOARDING'
  | 'ACTIVE'
  | 'PAUSED'
  | 'CHURNED';

export type CredentialCategory =
  | 'WORDPRESS'
  | 'META_BUSINESS_MANAGER'
  | 'HOSTING_CPANEL_AWS'
  | 'GOOGLE_ANALYTICS_GTM'
  | 'SHOPIFY'
  | 'CUSTOM_APP';

export interface VaultCredential {
  id: string;
  clientId: string;
  category: CredentialCategory;
  label: string;
  loginUrl?: string;
  username: string;
  encryptedPassword?: string;
  iv?: string;
  decryptedPassword?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentReceipt {
  id: string;
  organizationId?: string;
  receiptNumber: string; // e.g. "RCP-001-26"
  recoveredFrom?: string; // Previous receipt number if recovered from Recycle Bin
  projectId: string;
  projectTitle?: string;
  clientId: string;
  clientName: string;
  clientPhone?: string;
  amount: number; // in ₹ INR
  totalContractValue?: number;
  totalPaidToDate?: number;
  remainingBalanceDue?: number;
  lateFeeAccrued?: number;
  nextDueDate?: string;
  nextDueAmount?: number;
  referenceId?: string;
  notes?: string;
  milestoneLabel: string; // e.g. "50% Advance", "30% Review", "20% Completion"
  paymentMethod: string;
  recordedByStaffId?: string;
  recordedByStaffName?: string;
  recordedByStaffPhone?: string;
  autoInvoiceGenerated?: boolean;
  invoiceId?: string;
  invoiceNumber?: string;
  createdAt: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  deliverable?: string;
  amount: number;
  dueDate?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'UAT_REVIEW' | 'COMPLETED';
}

export interface Project {
  id: string;
  organizationId?: string;
  code?: string;
  recoveredFrom?: string; // Previous project code if recovered from Recycle Bin
  clientId: string;
  clientName?: string;
  title: string;
  description?: string;
  domain?: 'SOFTWARE' | 'WEB' | 'AI' | 'MARKETING' | string;
  techStack?: string;
  projectType: ClientType | string;
  contractType?: string;
  status: string;
  isAdvanceReceived: boolean;
  advanceRequired: number;
  securityDeposit?: number; // Refundable deposit liability (excluded from revenue & GST)
  totalValue: number;
  billedAmount: number;
  collectedAmount: number;
  balanceDue: number;
  lateFeeAssigned?: boolean;
  lateFeeAccrued?: number;
  lateFeeWeeks?: number;
  dueDate?: string;
  startDate?: string;
  targetDate?: string;
  budget: number;
  location?: string;
  category?: string;
  cashCollected?: number;
  bankCollected?: number;
  gstAmount?: number;
  expensesTotal?: number;
  progressPercent?: number;
  clientPhone?: string;
  assignedLeadId?: string;
  assignedLeadName?: string;
  milestones?: ProjectMilestone[];
  receipts?: PaymentReceipt[];
  createdAt: string;
  updatedAt: string;
}

export interface DailyReport {
  id: string;
  organizationId?: string;
  reportDate: string; // YYYY-MM-DD
  staffId: string;
  staffName: string;
  staffRole: string;
  projectId?: string;
  projectName?: string;
  domain: 'SOFTWARE' | 'WEB' | 'AI' | 'MARKETING' | string;
  tasksCompleted: string;
  hoursWorked: number;
  blockers?: string;
  nextDayPlan?: string;
  repoOrAssetUrl?: string;
  supervisorNotes?: string;
  status: 'SUBMITTED' | 'APPROVED' | 'NEEDS_REVISION';
  completedTasksCount?: number;
  pendingTasksCount?: number;
  overdueTasksCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type ITInventoryCategory =
  | 'HARDWARE_LAPTOPS'
  | 'HARDWARE_MONITORS'
  | 'HARDWARE_PERIPHERALS'
  | 'SOFTWARE_LICENSES'
  | 'CLOUD_SUBSCRIPTIONS'
  | 'OFFICE_SUPPLIES';

export type ITInventoryStatus =
  | 'IN_USE'
  | 'AVAILABLE_IN_STORE'
  | 'UNDER_REPAIR'
  | 'EXPIRED_OR_RETIRED';

export interface ITInventoryItem {
  id: string;
  organizationId?: string;
  itemCode: string;
  name: string;
  category: ITInventoryCategory;
  serialOrLicenseKey?: string;
  totalQuantity: number;
  availableQuantity: number;
  assignedStaffId?: string;
  assignedStaffName?: string;
  vendorName?: string;
  purchaseValue: number; // in ₹ INR
  purchaseDate?: string;
  warrantyExpiry?: string;
  status: ITInventoryStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';

export interface AccountHead {
  id?: string;
  code: string;
  name: string;
  type: AccountType;
  subtype: string;
  balance: number;
}

export interface JournalLine {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
}

export interface JournalVoucher {
  id: string;
  organizationId?: string;
  voucherNumber: string;
  voucherType: 'JOURNAL' | 'RECEIPT' | 'PAYMENT' | 'SALES' | 'PURCHASE' | 'CONTRA';
  date: string;
  narration: string;
  totalAmount: number;
  lines: JournalLine[];
  referenceNo?: string;
  createdAt: string;
}

export type TaskStatus =
  | 'BACKLOG'
  | 'TO_DO'
  | 'IN_PROGRESS'
  | 'INTERNAL_REVIEW'
  | 'CLIENT_REVIEW'
  | 'COMPLETED';

export type TaskPriority =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'URGENT'
  | 'CRITICAL';

export type RecurringInterval =
  | 'NONE'
  | 'WEEKLY_MONDAY'
  | 'BI_WEEKLY'
  | 'MONTHLY_1ST';

export interface SubTask {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface Task {
  id: string;
  organizationId?: string;
  taskType?: 'CLIENT_PROJECT' | 'INTERNAL_OFFICE';
  internalDepartment?: string;
  projectId?: string;
  clientId: string;
  clientName?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  serviceCategory: ServiceType;
  assignedStaffId?: string;
  assignedStaffName?: string;
  assignedStaff?: StaffMember;
  dueDate?: string;
  estimatedHours: number;
  isRecurring: boolean;
  recurringRule: RecurringInterval;
  order: number;
  subTasks: SubTask[];
  proofFiles?: TaskProofFile[];
  notesTrail?: TaskNote[];
  completionNotes?: string;
  sharedWithClientAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TimeLog {
  id: string;
  taskId: string;
  taskTitle?: string;
  staffId: string;
  staffName?: string;
  durationMinutes: number;
  startTime?: string;
  endTime?: string;
  isBillable: boolean;
  notes?: string;
  loggedAt: string;
}

export type InvoiceType =
  | 'RECURRING_RETAINER'
  | 'MILESTONE_PROJECT'
  | 'MILESTONE_WEB_DEV'
  | 'RENTAL_BOOKING'
  | 'SERVICE_BOOKING'
  | 'AD_HOC';

export type InvoiceStatus =
  | 'DRAFT'
  | 'SENT'
  | 'PAID'
  | 'CLOSED'
  | 'OVERDUE'
  | 'PARTIALLY_PAID';

export interface InvoicePaymentInstallment {
  id: string;
  label: string; // e.g. "1st Payment - Advance", "2nd Payment - Milestone 1", "3rd Payment - Delivery"
  amount: number;
  dueDate: string;
  paidAmount?: number;
  status: 'PAID' | 'PENDING' | 'OVERDUE' | 'PARTIALLY_PAID';
  paidDate?: string;
  paymentMethod?: string;
  referenceId?: string;
  delayReason?: 'NONE' | 'OUR_MISTAKE_PROJECT_DELAY' | 'CLIENT_DELAY' | 'MUTUAL_AGREEMENT';
  delayNotes?: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  organizationId?: string;
  invoiceNumber: string;
  recoveredFrom?: string; // Previous invoice number if recovered from Recycle Bin
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  projectId?: string;
  projectTitle?: string;
  type: InvoiceType;
  subtotal?: number;
  gstType?: GSTType;
  amount: number;
  taxAmount: number;
  totalAmount: number;
  securityDeposit?: number; // Refundable deposit liability (excluded from revenue, GST & profit)
  paidAmount?: number;
  balanceDue?: number;
  lateFeeAssigned?: boolean;
  lateFeeAccrued?: number;
  lateFeeWeeks?: number;
  internalTaxCalculated?: number;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  lineItems: InvoiceLineItem[];
  notes?: string;
  isFinalInvoice?: boolean;
  paymentSplits?: any[];
  installments?: InvoicePaymentInstallment[];
  nextScheduledPaymentAmount?: number;
  nextScheduledDueDate?: string;
  delayReason?: 'NONE' | 'OUR_MISTAKE_PROJECT_DELAY' | 'CLIENT_DELAY' | 'MUTUAL_AGREEMENT';
  delayNotes?: string;
  isOnHold?: boolean;
  holdReason?: string;
  closedMonth?: string;
  createdAt: string;
  updatedAt?: string;
}

export type ExpenseCategory =
  | 'SALARY'
  | 'RENT'
  | 'ELECTRICITY_EB'
  | 'MAINTENANCE'
  | 'PURCHASES_HARDWARE'
  | 'TEA_SNACKS'
  | 'SAAS_TOOL'
  | 'HOSTING_DOMAIN'
  | 'AD_SPEND'
  | 'SUBCONTRACTOR'
  | 'FREELANCER'
  | 'INFLUENCER_PAYOUT'
  | 'MISCELLANEOUS';

export type VendorType = 'VENDOR' | 'INFLUENCER' | 'FREELANCER';

export interface Influencer {
  id: string;
  organizationId?: string;
  name: string;
  handle: string;
  platform: 'Instagram' | 'YouTube' | 'LinkedIn' | 'Twitter/X' | 'TikTok' | string;
  phone?: string;
  email?: string;
  category: string;
  followersCount: string;
  standardRate: number;
  bankDetails?: string;
  upiId?: string;
  address?: string;
  notes?: string;
  status: 'ACTIVE' | 'INACTIVE';
  totalPaidToDate?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Vendor {
  id: string;
  organizationId?: string;
  companyName: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  bankDetails?: string;
  vendorType?: VendorType;
  serviceCategory: string;
  projectId?: string;
  projectName?: string;
  clientName?: string;
  influencerId?: string;
  influencerName?: string;
  totalPayable: number;
  advancePaid: number;
  balanceDue: number;
  advanceCredit?: number;
  lateFeeAssigned?: boolean;
  lateFeeAccrued?: number;
  lateFeeWeeks?: number;
  dueDate?: string;
  platform?: string;
  followerCount?: string;
  paymentMode?: string;
  invoiceNumber?: string;
  receiptUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  id: string;
  organizationId?: string;
  clientId?: string;
  clientName?: string;
  vendorId?: string;
  vendorName?: string;
  category: ExpenseCategory;
  description: string;
  amount: number; // in ₹ INR
  date: string;
  paymentMode?: 'CASH' | 'BANK';
  receiptUrl?: string;
  receiptName?: string;
  createdAt?: string;
}

export type AttendanceStatus = 'PRESENT' | 'HALF_DAY' | 'ABSENT' | 'PRE_APPLIED_LEAVE';

export interface AttendanceRecord {
  id: string;
  organizationId?: string;
  staffId: string;
  staffName?: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  reason?: string;
  clockInTime?: string;
  clockOutTime?: string;
  durationMinutes?: number;
  isDeductionApplied: boolean;
  deductionAmount: number;
  createdAt: string;
}

export interface HolidayItem {
  date: string; // YYYY-MM-DD
  name: string;
}

export interface MonthlyWorkCalendar {
  id: string;
  yearMonth: string; // "2026-10"
  workingDaysCount: number;
  holidays: HolidayItem[];
  updatedAt: string;
}

export type SocialMediaPlatform = 'INSTAGRAM' | 'LINKEDIN' | 'YOUTUBE' | 'FACEBOOK' | 'TWITTER';

export interface SocialMediaTask {
  id: string;
  organizationId?: string;
  projectId?: string;
  clientId: string;
  clientName: string;
  title: string;
  platform: SocialMediaPlatform;
  contentCreationDate?: string;
  shootDate?: string;
  editingDate?: string;
  postingDate: string;
  status: 'PLANNED' | 'IN_PRODUCTION' | 'CLIENT_REVIEW' | 'APPROVED' | 'POSTED';
  assignedStaffId?: string;
  assignedStaffName?: string;
  postUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type WhatsAppRecipientType = 'CLIENT' | 'STAFF' | 'VENDOR';

export type WhatsAppEventType =
  | 'LEAD_WELCOME'
  | 'PROPOSAL_SENT'
  | 'QUOTATION_DISPATCH'
  | 'RETAINER_INVOICE'
  | 'MILESTONE_COMPLETION'
  | 'DUE_REMINDER'
  | 'TASK_ASSIGNED'
  | 'TASK_STATUS_UPDATE'
  | 'PAYMENT_RECEIVED'
  | 'CONTENT_APPROVAL'
  | 'OVERDUE_NUDGE'
  | 'VENDOR_PAYMENT_NOTICE'
  | 'CUSTOM';

export type WhatsAppDeliveryStatus = 'DELIVERED' | 'SENT' | 'FAILED' | 'SIMULATED';

export interface WhatsAppLog {
  id: string;
  organizationId?: string;
  recipientPhone: string;
  recipientName: string;
  recipientType: WhatsAppRecipientType;
  eventType: WhatsAppEventType;
  messageBody: string;
  status: WhatsAppDeliveryStatus;
  sentAt: string;
  messageId?: string;
  responsePayload?: any;
  errorDetails?: string;
}

export interface DashboardMetrics {
  totalContractValue: number;          // Total signed projects + active client contracts
  thisMonthSales: number;              // Current month billed / booked project sales
  totalExpenses: number;               // Office expenses + IT purchases + Freelancers
  officeExpensesTotal: number;         // Rent, EB, Maintenance, Snacks
  techPurchasesTotal: number;          // Domains, Cloud/Hosting, Subcontractors, SaaS
  vendorAndInfluencerPayables: number; // Balance due to vendors, hosting providers, influencers, freelancers
  vendorPayablesCount: number;         // Count of pending vendor & influencer payouts
  clientInvoicesTotal: number;         // Total client amount billed
  clientCollectedTotal: number;        // Total payments collected from clients
  clientBalanceToBePaid: number;       // Outstanding balance to be paid by clients
  totalActiveProjects: number;
  totalActiveRetainers: number;
  activeRetainersCount?: number;
  mrrThisMonth: number;
  revenueThisMonth: number;
  pendingClientApprovals: number;
  averageStaffUtilization: number;
  activeLeadsCount: number;
  totalPipelineValue: number;
  overdueInvoicesCount: number;
  overdueInvoicesAmount: number;
  totalCollectedTaxLiability?: number; // Total GST collected internally to remit
  pendingVendorBalances?: number; // Total unpaid vendor dues
  upcomingVendorDuesCount?: number;
  todayDeliverablesCount?: number;
  totalCollectionsInBank?: number;
  totalCollectionsInCash?: number;
  // Collection Forecasts (Today, This Month, Next Month)
  toBeCollectedToday?: number;
  toBeCollectedThisMonth?: number;
  toBeCollectedNextMonth?: number;
  // 2-Day Due Alert & Action Center
  twoDayUpcomingDuesCount?: number;
  twoDayUpcomingDuesAmount?: number;
  twoDayUpcomingDuesList?: any[];
  // Closed Business & Monthly Statutory GST
  thisMonthClosedBusiness?: number;
  gstPayableThisMonth?: number;
}

export interface Client {
  id: string;
  organizationId?: string;
  businessName: string;
  contactName: string;
  whatsappNumber: string;
  phone?: string;
  email: string;
  website?: string;
  city?: string;
  address?: string;
  notes?: string;
  clientType: ClientType;
  status: ClientStatus;
  monthlyRetainerAmount: number;
  billingCycleDay: number;
  retainerStartDate?: string;
  retainerRenewalDate?: string;
  assignedManagerId?: string;
  assignedManager?: StaffMember;
  credentials?: VaultCredential[];
  projects?: Project[];
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// AI EXECUTIVE CHATBOT & AUDIT TRAIL TYPES
// ==========================================

export type AIChatIntent =
  | 'GET_TODAYS_TASKS'
  | 'ADD_TASK'
  | 'UPDATE_TASK_STATUS'
  | 'GET_PROJECTS_SUMMARY'
  | 'GET_PROJECT_DETAIL'
  | 'GET_PAYMENT_DUES'
  | 'RECORD_PAYMENT'
  | 'UPDATE_ATTENDANCE'
  | 'GET_ATTENDANCE_REPORT'
  | 'GET_METRICS_OVERVIEW'
  | 'GET_LEADS_SUMMARY'
  | 'ASSIGN_LEAD'
  | 'UPDATE_LEAD_STAGE'
  | 'CREATE_QUOTATION'
  | 'CREATE_INVOICE'
  | 'LOG_EXPENSE'
  | 'DELETE_RECORD'
  | 'ALTER_CONTRACT'
  | 'GET_VENDOR_PAYABLES'
  | 'CLEAR_ADVANCE_GATE'
  | 'GENERAL_QUERY';

export type AIActionCategory =
  | 'READ_QUERY'
  | 'TASK_MUTATION'
  | 'ATTENDANCE_UPDATE'
  | 'FINANCE_ACTION'
  | 'STATUS_UPDATE'
  | 'LEAD_MUTATION'
  | 'QUOTATION_MUTATION'
  | 'EXPENSE_MUTATION'
  | 'APPROVAL_GATE';

export type AIChatStatusBadge =
  | '[SUCCESS]'
  | '[APPROVAL REQUIRED]'
  | '[ACTION FAILED]'
  | '[UNAUTHORIZED]'
  | '[CANCELLED]';

export interface AIChatActionLink {
  label: string;
  url?: string;
  isWhatsApp?: boolean;
  phone?: string;
  message?: string;
}

export interface AIChatPendingApproval {
  id: string;
  actionType: string;
  title: string;
  description: string;
  payload: any;
  status: 'PENDING' | 'APPROVED' | 'CANCELLED';
}

export interface AIChatAction {
  type: string;
  description: string;
  payload?: any;
  success: boolean;
  resultData?: any;
}

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  intent?: AIChatIntent;
  statusBadge?: AIChatStatusBadge;
  actionExecuted?: AIChatAction;
  pendingApproval?: AIChatPendingApproval;
  actionLinks?: AIChatActionLink[];
  dataPayload?: any;
  suggestedNextPrompts?: string[];
  userStaff?: {
    id: string;
    name: string;
    role: StaffRole;
  };
}

export interface AIChatAuditLog {
  id: string;
  timestamp: string; // ISO 8601
  date: string; // YYYY-MM-DD
  time: string; // HH:MM:SS
  staffId: string;
  staffName: string;
  staffRole: StaffRole;
  userPrompt: string;
  detectedIntent: string;
  actionTaken: string;
  actionCategory: AIActionCategory;
  responseSummary: string;
  status: 'SUCCESS' | 'ERROR' | 'INFO' | 'UNAUTHORIZED' | 'APPROVAL_REQUIRED' | 'CANCELLED';
  metadata?: Record<string, any>;
}

export type RecycleBinEntityType =
  | 'PROJECT'
  | 'LEAD'
  | 'QUOTATION'
  | 'INVOICE'
  | 'EXPENSE'
  | 'TASK'
  | 'DAILY_REPORT'
  | 'INVENTORY'
  | 'CLIENT'
  | 'VENDOR'
  | 'STAFF'
  | 'ATTENDANCE'
  | 'RECEIPT'
  | 'CREDENTIAL'
  | 'ACCOUNTING_VOUCHER'
  | 'APPOINTMENT'
  | 'OTHER';

export type AppointmentType =
  | 'CLIENT_MEETING'
  | 'DEMO_CONSULTATION'
  | 'PROJECT_REVIEW'
  | 'INTERNAL_SPRINT'
  | 'DISCOVERY_CALL'
  | 'INFLUENCER_BRIEFING';

export type AppointmentLocation =
  | 'GOOGLE_MEET'
  | 'ZOOM'
  | 'OFFICE_IN_PERSON'
  | 'PHONE_CALL'
  | 'CLIENT_SITE';

export type AppointmentStatus =
  | 'PENDING_CONFIRMATION'
  | 'CONFIRMED'
  | 'SCHEDULED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RESCHEDULED';

export interface AppointmentMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'CUSTOMER' | 'PROVIDER' | 'STAFF' | 'SYSTEM';
  message: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  organizationId?: string;
  title: string;
  description?: string;
  appointmentType: AppointmentType;
  serviceId?: string;
  serviceName?: string;
  customerUserId?: string;
  bookingPrice?: number;
  paymentStatus?: 'PAID' | 'PENDING' | 'AT_CLINIC_OR_SALON';
  paymentMode?: string;
  address?: string;
  slotDurationMinutes?: number;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm (e.g. "10:30")
  endTime: string; // HH:mm (e.g. "11:30")
  clientId?: string;
  clientName?: string;
  clientPhone?: string;
  clientEmail?: string;
  bookingReference?: string;
  leadId?: string;
  leadName?: string;
  projectId?: string;
  projectName?: string;
  assignedStaffId?: string;
  assignedStaffName?: string;
  attendees?: string[];
  locationType: AppointmentLocation;
  meetingLink?: string;
  status: AppointmentStatus;
  cancellationReason?: string;
  cancelledBy?: 'CUSTOMER' | 'PROVIDER' | string;
  confirmedAt?: string;
  confirmedByStaffId?: string;
  confirmedByStaffName?: string;
  messages?: AppointmentMessage[];
  reminderMinutes?: number;
  color?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RecycleBinItem {
  id: string; // e.g. rb-171829...
  organizationId?: string;
  originalId: string;
  entityType: RecycleBinEntityType;
  title: string;
  subtitle?: string;
  details?: Record<string, any>;
  deletedAt: string; // ISO 8601 string
  deletedBy: string; // Staff member name / role
  data: any; // Full preserved JSON representation for 100% restoration
}

// ============================================================================
// MULTI-TENANT ARCHITECTURE & GLOBAL SERVICE PLATFORM TYPES (PHASE 1)
// ============================================================================

export type BusinessType =
  | 'IT_SOFTWARE'
  | 'SALON_SPA'
  | 'HEALTHCARE_CLINIC'
  | 'HOME_SERVICES_ELECTRICAL_PLUMBING'
  | 'APPLIANCE_REPAIR'
  | 'AUTOMOTIVE'
  | 'TRAVEL_TOURISM'
  | 'CLEANING_FACILITY'
  | 'CONSULTING_PROFESSIONAL'
  | 'GENERAL_SERVICES'
  | (string & {});

export type UserType = 'BUYER' | 'PROVIDER_OWNER' | 'PROVIDER_STAFF' | 'SUPER_ADMIN';

export interface OrganizationBankDetails {
  accountName: string;
  accountNumber: string;
  bankName: string;
  ifscCode: string;
  branch?: string;
  upiId?: string;
}

export interface DayOperatingHours {
  day: 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
  isOpen: boolean;
  openTime: string; // "09:00"
  closeTime: string; // "19:00"
  slotDurationMinutes?: number; // e.g. 30, 45, 60
}

export interface PayslipSettings {
  headerTitle?: string;
  companyNameOverride?: string;
  companyAddressOverride?: string;
  logoUrl?: string;
  basicSalaryLabel?: string;
  hraLabel?: string;
  specialAllowanceLabel?: string;
  unapprovedAbsenceLabel?: string;
  halfDayLabel?: string;
  professionalTaxLabel?: string;
  earning1Label?: string;
  earning2Label?: string;
  earning3Label?: string;
  deduction1Label?: string;
  deduction2Label?: string;
  deduction3Label?: string;
  declarationText?: string;
  footerNotes?: string;
  showSignatures?: boolean;
}

export interface Organization {
  id: string; // e.g. 'org-nearlook-01'
  companyCode?: string; // e.g. 'SP-1024' or 'NL-1001' (Unique workspace identifier)
  name: string; // e.g. 'Nearlook Mart Pvt Ltd'
  slug: string; // e.g. 'nearlook'
  businessType: BusinessType;
  category?: string; // e.g. 'SALON_SPA', 'ELECTRONICS_APPLIANCE'
  categoryName?: string; // Human-readable category
  subcategory?: string; // e.g. 'haircut_men', 'tv_repair'
  subcategoryName?: string; // Human-readable subcategory
  tagline?: string;
  logoUrl?: string;
  taxId?: string; // GSTIN / VAT / EIN
  taxLabel?: string; // "GSTIN", "VAT ID", "Tax ID"
  currency: string; // 'INR', 'USD', 'EUR', 'GBP', 'AED'
  currencySymbol: string; // '₹', '$', '€', '£', 'AED'
  phone: string;
  email: string;
  website?: string;
  address: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
  bankDetails?: OrganizationBankDetails;
  invoicePrefix?: string; // e.g. "INV"
  quotationPrefix?: string; // e.g. "QTN"
  receiptPrefix?: string; // e.g. "RCP"
  termsAndConditions?: string;
  lateFeeTerms?: string;
  ownerName?: string;
  ownerLoginId?: string;
  operatingHours?: DayOperatingHours[];
  zone?: string; // e.g. "Theni", "Periyakulam", "Aundipatty", "Bodi", "Chinnamanur", "Palayam", "Cumbum"
  googleMapUrl?: string; // Direct Google Maps link or pin URL set by provider
  rating?: number;
  reviewsCount?: number;
  coverUrl?: string;
  facilities?: string[];
  about?: string;
  status: 'ACTIVE' | 'PENDING_VERIFICATION' | 'PENDING_APPROVAL' | 'REJECTED' | 'SUSPENDED' | 'ACTIVE_ANNUAL' | 'EXPIRED' | 'TRIAL_ACTIVE';
  subscriptionPlan: 'FREE' | 'STARTER' | 'GROWTH' | 'ENTERPRISE' | '14_DAY_TRIAL' | 'ANNUAL';
  trialStartsAt?: string; // Exact start date and time when Super Admin approved
  trialEndsAt?: string; // 14-day trial expiration date
  access_start_date?: string; // Exact start date of validity
  access_end_date?: string; // Expiration date of validity
  trialExtended?: boolean; // Whether trial was extended
  isTrialActive?: boolean;
  rejectionReason?: string;
  enabledModules?: string[];
  payslipSettings?: PayslipSettings;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MasterCategory {
  id: string;
  name: string;
  icon: string;
  description?: string;
  isActive: boolean;
  displayOrder?: number;
}

export interface MasterSubcategory {
  id: string;
  categoryId: string;
  name: string;
  icon?: string;
  isActive: boolean;
  defaultStartingPrice?: number;
  suggestedServices?: { name: string; startingPrice: number; description?: string }[];
}

export interface CustomerAddress {
  id: string;
  label: string; // "Home", "Work", "Clinic"
  street: string;
  city: string;
  state?: string;
  pincode: string;
  isDefault?: boolean;
}

export interface CustomerUser {
  id: string; // e.g. 'cust-101'
  name: string;
  email: string;
  phone: string;
  password?: string;
  avatar?: string;
  status: 'ACTIVE' | 'BLOCKED';
  addresses?: CustomerAddress[];
  walletBalance?: number;
  bookingsCount?: number;
  tier?: string;
  city?: string;
  country?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SuperAdminUser {
  id: string; // e.g. 'super-01'
  username: string; // e.g. 'admin' or 'superadmin'
  name: string;
  email: string;
  password?: string;
  role: 'SUPER_ADMIN';
  mfaSecretPin?: string; // e.g. "123456"
  lastLogin?: string;
}

// ============================================================================
// DYNAMIC SERVICE CATALOGUE & PRICING MATRIX TYPES (PHASE 2)
// ============================================================================

export type ServicePricingType =
  | 'FIXED'
  | 'HOURLY'
  | 'MONTHLY_RETAINER'
  | 'CUSTOM_QUOTE'
  | 'PER_SESSION';

export type CatalogueItemType = 'SERVICE' | 'RENTAL_PRODUCT';
export type RentalBillingUnit = 'PER_HOUR' | 'PER_DAY' | 'PER_EVENT' | 'PER_WEEK' | 'PER_MONTH' | 'CUSTOM';
export type RentalDurationUnit = 'HOURS' | 'DAYS' | 'WEEKS' | 'MONTHS';

export function formatRentalUnitLabel(item: {
  rentalBillingUnit?: RentalBillingUnit | string;
  rentalDurationValue?: number;
  rentalDurationUnit?: RentalDurationUnit | string;
  rentalBillingLabel?: string;
}): string {
  if (item.rentalBillingLabel) return item.rentalBillingLabel;
  const u = item.rentalBillingUnit;
  if (u === 'CUSTOM' && item.rentalDurationValue) {
    const unit = (item.rentalDurationUnit || 'DAYS').toLowerCase();
    const cleanUnit = item.rentalDurationValue === 1 ? unit.replace(/s$/, '') : unit;
    return `/ ${item.rentalDurationValue} ${cleanUnit}`;
  }
  if (u === 'PER_HOUR') return '/ hour';
  if (u === 'PER_WEEK') return '/ week';
  if (u === 'PER_MONTH') return '/ month';
  if (u === 'PER_EVENT') return item.rentalDurationValue ? `/ event (${item.rentalDurationValue} ${(item.rentalDurationUnit || 'days').toLowerCase()})` : '/ event (3 days)';
  return '/ day';
}

export function isHourlyRental(item?: {
  rentalBillingUnit?: RentalBillingUnit | string;
  rentalDurationUnit?: RentalDurationUnit | string;
} | null): boolean {
  if (!item) return false;
  return item.rentalBillingUnit === 'PER_HOUR' ||
    (item.rentalBillingUnit === 'CUSTOM' && item.rentalDurationUnit === 'HOURS') ||
    (item.rentalBillingUnit === 'PER_EVENT' && item.rentalDurationUnit === 'HOURS');
}

export interface RentalChargeBreakdown {
  isHourly: boolean;
  daysCount: number;
  hoursCount: number;
  packageSize: number; // hours if isHourly, else days
  unitsCharged: number;
  extraUnits: number;
  rate: number;
  extraRate: number;
  rentalAmount: number;
  securityDeposit: number;
  totalPayable: number;
  durationLabel: string; // e.g. "3 days" or "4 hours"
  breakdownText: string; // e.g. "1 pkg (3 days) × ₹2,500"
}

export function calculateRentalCharge(
  item: {
    rentalRate?: number;
    basePrice?: number;
    securityDeposit?: number;
    rentalBillingUnit?: RentalBillingUnit | string;
    rentalDurationValue?: number;
    rentalDurationUnit?: RentalDurationUnit | string;
    rentalExtraRate?: number;
  } | null | undefined,
  pickupDate: string,
  returnDate: string,
  pickupTime?: string,
  returnTime?: string,
  currencySymbol: string = '₹'
): RentalChargeBreakdown {
  const rate = Number(item?.rentalRate ?? item?.basePrice ?? 0);
  const securityDeposit = Number(item?.securityDeposit ?? 0);
  const extraRate = Number(item?.rentalExtraRate ?? 0);
  const hourly = isHourlyRental(item);
  const safePickup = pickupDate && /^\d{4}-\d{2}-\d{2}$/.test(pickupDate)
    ? pickupDate
    : new Date().toISOString().split('T')[0];
  const safeReturn = returnDate && /^\d{4}-\d{2}-\d{2}$/.test(returnDate)
    ? returnDate
    : safePickup;

  if (hourly) {
    const startMs = new Date(`${safePickup}T${pickupTime || '10:00'}`).getTime();
    const endMs = new Date(`${safeReturn}T${returnTime || '12:00'}`).getTime();
    const diffHours = (endMs - startMs) / (1000 * 60 * 60);
    const hoursCount = Math.max(1, Number.isFinite(diffHours) && diffHours > 0 ? Math.ceil(diffHours) : 1);
    const packageHours = (item?.rentalBillingUnit === 'CUSTOM' || item?.rentalBillingUnit === 'PER_EVENT') && item?.rentalDurationValue
      ? Math.max(1, Number(item.rentalDurationValue))
      : 1;
    const daysCount = Math.max(1, Math.ceil(hoursCount / 24));
    const durationLabel = `${hoursCount} hr${hoursCount > 1 ? 's' : ''}`;

    let unitsCharged = 1;
    let extraUnits = 0;
    let rentalAmount = rate;
    let breakdownText = '';

    if (packageHours === 1) {
      unitsCharged = hoursCount;
      rentalAmount = unitsCharged * rate;
      breakdownText = `${hoursCount} hr${hoursCount > 1 ? 's' : ''} × ${currencySymbol}${rate.toLocaleString('en-IN')}`;
    } else if (hoursCount <= packageHours) {
      unitsCharged = 1;
      rentalAmount = rate;
      breakdownText = `1 pkg (${packageHours} hrs) × ${currencySymbol}${rate.toLocaleString('en-IN')}`;
    } else if (extraRate > 0) {
      unitsCharged = 1;
      extraUnits = hoursCount - packageHours;
      rentalAmount = rate + extraUnits * extraRate;
      breakdownText = `1 pkg (${packageHours} hrs) ${currencySymbol}${rate.toLocaleString('en-IN')} + ${extraUnits} extra hr${extraUnits > 1 ? 's' : ''} × ${currencySymbol}${extraRate.toLocaleString('en-IN')}`;
    } else {
      unitsCharged = Math.ceil(hoursCount / packageHours);
      rentalAmount = unitsCharged * rate;
      breakdownText = `${unitsCharged} pkgs (${packageHours} hrs ea.) × ${currencySymbol}${rate.toLocaleString('en-IN')}`;
    }

    return {
      isHourly: true,
      daysCount,
      hoursCount,
      packageSize: packageHours,
      unitsCharged,
      extraUnits,
      rate,
      extraRate,
      rentalAmount,
      securityDeposit,
      totalPayable: rentalAmount + securityDeposit,
      durationLabel,
      breakdownText
    };
  }

  const pMs = new Date(safePickup).getTime();
  const rMs = new Date(safeReturn).getTime();
  const diffDays = (rMs - pMs) / (1000 * 60 * 60 * 24);
  const daysCount = Math.max(1, Number.isFinite(diffDays) ? Math.round(diffDays) : 1);
  const packageDays = item ? getRentalUnitDays(item) : 1;
  const durationLabel = `${daysCount} day${daysCount > 1 ? 's' : ''}`;
  const hoursCount = daysCount * 24;

  let unitsCharged = 1;
  let extraUnits = 0;
  let rentalAmount = rate;
  let breakdownText = '';

  if (packageDays === 1) {
    unitsCharged = daysCount;
    rentalAmount = unitsCharged * rate;
    breakdownText = `${daysCount} day${daysCount > 1 ? 's' : ''} × ${currencySymbol}${rate.toLocaleString('en-IN')}`;
  } else if (daysCount <= packageDays) {
    unitsCharged = 1;
    rentalAmount = rate;
    const pkgTag = item?.rentalBillingUnit === 'PER_EVENT' ? `event (${packageDays}d)` : `${packageDays}d pkg`;
    breakdownText = `1 ${pkgTag} × ${currencySymbol}${rate.toLocaleString('en-IN')}`;
  } else if (extraRate > 0) {
    unitsCharged = 1;
    extraUnits = daysCount - packageDays;
    rentalAmount = rate + extraUnits * extraRate;
    const pkgTag = item?.rentalBillingUnit === 'PER_EVENT' ? `event (${packageDays}d)` : `${packageDays}d pkg`;
    breakdownText = `1 ${pkgTag} ${currencySymbol}${rate.toLocaleString('en-IN')} + ${extraUnits} extra day${extraUnits > 1 ? 's' : ''} × ${currencySymbol}${extraRate.toLocaleString('en-IN')}`;
  } else {
    unitsCharged = Math.ceil(daysCount / packageDays);
    rentalAmount = unitsCharged * rate;
    const pkgTag = item?.rentalBillingUnit === 'PER_EVENT' ? `event (${packageDays}d ea.)` : `${packageDays}d pkg`;
    breakdownText = `${unitsCharged} ${pkgTag} × ${currencySymbol}${rate.toLocaleString('en-IN')}`;
  }

  return {
    isHourly: false,
    daysCount,
    hoursCount,
    packageSize: packageDays,
    unitsCharged,
    extraUnits,
    rate,
    extraRate,
    rentalAmount,
    securityDeposit,
    totalPayable: rentalAmount + securityDeposit,
    durationLabel,
    breakdownText
  };
}

export function getRentalUnitDays(item: {
  rentalBillingUnit?: RentalBillingUnit | string;
  rentalDurationValue?: number;
  rentalDurationUnit?: RentalDurationUnit | string;
}): number {
  const u = item.rentalBillingUnit;
  if (u === 'PER_WEEK') return 7;
  if (u === 'PER_MONTH') return 30;
  if (u === 'PER_EVENT') {
    if (item.rentalDurationValue && item.rentalDurationUnit === 'DAYS') return Math.max(1, item.rentalDurationValue);
    return 3;
  }
  if (u === 'CUSTOM' && item.rentalDurationValue) {
    if (item.rentalDurationUnit === 'WEEKS') return item.rentalDurationValue * 7;
    if (item.rentalDurationUnit === 'MONTHS') return item.rentalDurationValue * 30;
    if (item.rentalDurationUnit === 'HOURS') return Math.max(1, Math.ceil(item.rentalDurationValue / 24));
    return Math.max(1, item.rentalDurationValue);
  }
  return 1;
}

export interface ServiceCatalogueItem {
  id: string; // e.g. "srv-101" or "rnt-101"
  organizationId: string; // e.g. "org-nearlook-01" or "org-aura-spa"
  itemType?: CatalogueItemType; // 'SERVICE' (default) or 'RENTAL_PRODUCT'
  sku?: string; // Item Code / SKU (e.g. "SKU #JW-104")
  name: string; // e.g. "Full-Stack Web App Development" or "Kundan Bridal Choker & Haram Set"
  category: string; // e.g. "Software Engineering", "Bridal Jewellery", "Reception Outfits"
  subcategory?: string;
  description: string;
  pricingType: ServicePricingType;
  basePrice: number; // in active organization currency
  startingPriceAt?: number; // Starting price at (e.g. ₹499) for flexible base pricing
  originalPrice?: number; // e.g. for strike-through discount comparison
  // Rental specific fields
  rentalRate?: number; // Rental rate (e.g. ₹2,500)
  rentalExtraRate?: number; // Optional extra day / extra hour rate beyond package duration
  rentalBillingUnit?: RentalBillingUnit; // 'PER_HOUR', 'PER_DAY', 'PER_EVENT', 'PER_WEEK', 'PER_MONTH', 'CUSTOM'
  rentalDurationValue?: number; // e.g. 3, 4, 12
  rentalDurationUnit?: RentalDurationUnit; // 'HOURS', 'DAYS', 'WEEKS', 'MONTHS'
  rentalBillingLabel?: string; // e.g. '/ 3 days' or '/ 6 hours'
  securityDeposit?: number; // Refundable security deposit in ₹ (e.g. ₹5,000)
  availableStock?: number; // Total available quantity/stock (e.g. 1 or 5)
  termsAndCare?: string; // Care instructions and terms (e.g. "Includes necklace, earrings; ID required at pickup")
  serviceMode?: 'DOORSTEP' | 'IN_STORE' | 'BOTH' | 'AT_HOME' | 'ON_LOCATION' | 'ONLINE';
  rating?: number;
  reviewsCount?: number;
  currency?: string; // 'INR', 'USD', etc.
  durationMinutes?: number; // e.g. 30, 45, 60, 120 min for appointments
  requiresAppointmentSlot: boolean; // whether calendar slot booking is mandatory
  taxRatePercent: number; // default 18
  imageUrl?: string;
  coverImage?: string;
  galleryImages?: string[];
  status: 'ACTIVE' | 'INACTIVE';
  featuredOnMarketplace?: boolean;
  serviceDeliverables?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RentalReservation {
  id: string;
  organizationId: string;
  productId: string;
  productTitle: string;
  sku?: string;
  clientId?: string;
  projectId?: string;
  leadId?: string;
  taskId?: string;
  delayReason?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  pickupDate: string; // YYYY-MM-DD
  pickupTime?: string; // HH:mm
  returnDate: string; // YYYY-MM-DD
  returnTime?: string; // HH:mm
  quantity?: number; // Number of units booked (default 1)
  daysCount: number;
  dailyRate: number;
  rentalAmount: number;
  securityDeposit: number;
  totalPayable: number;
  advancePaid?: number;
  balanceDue?: number;
  deductionAmount?: number;
  refundedAmount?: number;
  paymentMethod?: string;
  settledAt?: string;
  status: 'PENDING_APPROVAL' | 'RESERVED' | 'PICKED_UP' | 'RETURNED' | 'CANCELLED';
  depositStatus: 'HELD' | 'REFUNDED' | 'PARTIAL_REFUNDED' | 'FORFEITED';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RentalAvailabilitySlice {
  pickupDate: string;
  pickupTime?: string;
  returnDate: string;
  returnTime?: string;
  quantity?: number;
  status: 'PENDING_APPROVAL' | 'RESERVED' | 'PICKED_UP' | 'RETURNED' | 'CANCELLED' | string;
}

export function isActiveBlockingReservation(status?: string): boolean {
  return status === 'RESERVED' || status === 'PICKED_UP';
}

export function getRentalDayAvailability(
  reservations: RentalAvailabilitySlice[],
  totalStock: number,
  dateStr: string
): { totalStock: number; bookedQty: number; remainingQty: number; pendingQty: number } {
  const safeTotal = Math.max(1, Number(totalStock) || 1);
  let bookedQty = 0;
  let pendingQty = 0;
  for (const r of reservations) {
    if (!r.pickupDate || !r.returnDate) continue;
    if (r.pickupDate <= dateStr && r.returnDate >= dateStr) {
      const qty = Math.max(1, Number(r.quantity) || 1);
      if (isActiveBlockingReservation(r.status)) {
        bookedQty += qty;
      } else if (r.status === 'PENDING_APPROVAL') {
        pendingQty += qty;
      }
    }
  }
  return {
    totalStock: safeTotal,
    bookedQty,
    remainingQty: Math.max(0, safeTotal - bookedQty),
    pendingQty
  };
}

export function getRentalRemainingForRange(
  reservations: RentalAvailabilitySlice[],
  totalStock: number,
  pickupDate: string,
  returnDate: string,
  pickupTime?: string,
  returnTime?: string,
  excludeReservationId?: string
): { totalStock: number; maxBookedQty: number; remainingQty: number; pendingQty: number; conflicts: RentalAvailabilitySlice[] } {
  const safeTotal = Math.max(1, Number(totalStock) || 1);
  if (!pickupDate || !returnDate || !/^\d{4}-\d{2}-\d{2}$/.test(pickupDate) || !/^\d{4}-\d{2}-\d{2}$/.test(returnDate)) {
    return { totalStock: safeTotal, maxBookedQty: 0, remainingQty: safeTotal, pendingQty: 0, conflicts: [] };
  }
  const startStr = pickupDate;
  const endStr = returnDate >= pickupDate ? returnDate : pickupDate;
  const filtered = reservations.filter((r: any) => !excludeReservationId || r.id !== excludeReservationId);

  // Same-day time-aware check
  if (startStr === endStr && pickupTime && returnTime) {
    const reqStart = `${startStr}T${pickupTime}`;
    const reqEnd = `${endStr}T${returnTime}`;
    let booked = 0;
    let pending = 0;
    const conflicts: RentalAvailabilitySlice[] = [];
    for (const r of filtered) {
      const exStart = `${r.pickupDate}T${r.pickupTime || '00:00'}`;
      const exEnd = `${r.returnDate}T${r.returnTime || '23:59'}`;
      if (exStart < reqEnd && exEnd > reqStart) {
        const qty = Math.max(1, Number(r.quantity) || 1);
        if (isActiveBlockingReservation(r.status)) {
          booked += qty;
          conflicts.push(r);
        } else if (r.status === 'PENDING_APPROVAL') {
          pending += qty;
        }
      }
    }
    return { totalStock: safeTotal, maxBookedQty: booked, remainingQty: Math.max(0, safeTotal - booked), pendingQty: pending, conflicts };
  }

  // Multi-day peak concurrent occupancy check
  let maxBookedQty = 0;
  let maxPendingQty = 0;
  const cur = new Date(`${startStr}T00:00:00`);
  const end = new Date(`${endStr}T00:00:00`);
  let guard = 0;
  while (cur <= end && guard < 366) {
    const dStr = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
    const day = getRentalDayAvailability(filtered, safeTotal, dStr);
    if (day.bookedQty > maxBookedQty) maxBookedQty = day.bookedQty;
    if (day.pendingQty > maxPendingQty) maxPendingQty = day.pendingQty;
    cur.setDate(cur.getDate() + 1);
    guard++;
  }
  const conflicts = filtered.filter(
    r => isActiveBlockingReservation(r.status) && r.pickupDate <= endStr && r.returnDate >= startStr
  );
  return {
    totalStock: safeTotal,
    maxBookedQty,
    remainingQty: Math.max(0, safeTotal - maxBookedQty),
    pendingQty: maxPendingQty,
    conflicts
  };
}

export function hasFeature(tenant: Partial<Organization> | null | undefined, featureKey: string): boolean {
  if (!tenant) return false;
  if (Array.isArray((tenant as any).features) && (tenant as any).features.includes(featureKey)) return true;
  if (Array.isArray(tenant.enabledModules) && tenant.enabledModules.includes(featureKey)) return true;
  if ((tenant as any)[featureKey] === true) return true;
  if (featureKey === 'rental_catalogue_returns') {
    const cat = (tenant.category || '').toUpperCase();
    const sub = (tenant.subcategory || '').toUpperCase();
    const name = (tenant.name || '').toUpperCase();
    const rentalKeywords = ['BRIDAL', 'JEWELLERY', 'JEWELRY', 'FASHION', 'COSTUME', 'EVENT', 'RENTAL', 'EQUIPMENT', 'CAMERA', 'AUDIO', 'SOUND', 'LIGHTING', 'WARDROBE', 'DRESS', 'OUTFIT', 'DECOR', 'SHOWROOM', 'WEDDING'];
    if (rentalKeywords.some(k => cat.includes(k) || sub.includes(k) || name.includes(k))) {
      return true;
    }
  }
  return false;
}

export interface PrebuiltServiceDefinition {
  id: string;
  categoryId: string;
  categoryName: string;
  subcategoryId: string;
  subcategoryName: string;
  name: string;
  description: string;
  suggestedStartingPrice: number;
  durationMinutes: number;
  requiresAppointmentSlot: boolean;
  serviceMode?: 'DOORSTEP' | 'IN_STORE' | 'BOTH';
}

// ============================================================================
// AVAILABILITY, WORKING SCHEDULE & SLOT ENGINE TYPES (PHASE 3)
// ============================================================================

export type SlotStatus = 'FREE' | 'BOOKED' | 'BLOCKED';

export interface TimeSlot {
  slotId: string; // e.g. "slot-0900-1000"
  id?: string;
  startTime: string; // "09:00"
  endTime: string; // "10:00"
  durationMinutes?: number;
  status: SlotStatus;
  appointment?: Appointment;
  assignedStaffId?: string;
  assignedStaffName?: string;
}

export interface DayAvailabilitySchedule {
  date: string; // YYYY-MM-DD
  dayOfWeek: string; // "MONDAY", "TUESDAY", etc.
  isOpen: boolean;
  openTime: string; // "09:00"
  closeTime: string; // "19:00"
  workingHours?: {
    start: string;
    end: string;
  };
  slotDurationMinutes: number; // 30, 45, 60
  totalSlots: number;
  availableSlotsCount: number;
  availableSlots?: number;
  bookedSlotsCount: number;
  bookedSlots?: number;
  slots: TimeSlot[];
}
