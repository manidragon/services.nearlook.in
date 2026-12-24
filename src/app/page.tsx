'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building2,
  TrendingUp,
  TrendingDown,
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Users,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  ShieldCheck,
  FolderKanban,
  CheckSquare,
  Landmark,
  Building,
  Layers,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  Filter,
  Truck,
  IndianRupee,
  ExternalLink,
  Plus,
  RefreshCw,
  Sparkles,
  Laptop,
  Globe,
  Bot,
  Share2,
  Eye,
  Trash2,
  X,
  Pencil,
  AlertCircle,
  Flame,
  ShieldAlert,
  Calendar,
  Bell,
  PauseCircle,
  Search,
  Download,
  FileSpreadsheet,
  User
} from 'lucide-react';
import { DashboardMetrics, Client, Task, Project, Invoice, Vendor, Expense, PaymentReceipt, StaffMember, Appointment, formatRoleLabel } from '@/lib/types';
import { useAuth } from '@/lib/AuthContext';

const formatINR = (val?: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(val || 0);
};

export default function Dashboard() {
  const { currentStaff, canViewFinancials, activeOrganization } = useAuth();

  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [receipts, setReceipts] = useState<PaymentReceipt[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [operationalTasks, setOperationalTasks] = useState<Task[]>([]);
  const [operationalAppointments, setOperationalAppointments] = useState<Appointment[]>([]);
  const [catalogServices, setCatalogServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Drill-Down Modal State
  const [activeDrillDown, setActiveDrillDown] = useState<
    | 'PROFIT_ANALYSIS'
    | 'CONTRACT_VALUE'
    | 'THIS_MONTH_SALES'
    | 'GST_PAYABLE'
    | 'TOTAL_EXPENSES'
    | 'RECEIVABLES'
    | 'DUE_TODAY'
    | 'DUE_THIS_MONTH'
    | 'DUE_NEXT_MONTH'
    | 'CLOSED_PAID'
    | 'VENDOR_PAYABLES'
    | 'FIXED_LIABILITIES'
    | 'CASH_RUNWAY'
    | null
  >(null);
  const [drillDownSearch, setDrillDownSearch] = useState('');
  const [expandedDrillDownRowId, setExpandedDrillDownRowId] = useState<string | null>(null);
  const [expenseFilter, setExpenseFilter] = useState<'ALL' | 'OFFICE' | 'TECH'>('ALL');
  const [profitBasis, setProfitBasis] = useState<'ACCRUAL' | 'CASH'>('ACCRUAL');
  const [profitModalTab, setProfitModalTab] = useState<'MONTHLY' | 'SERVICES' | 'COSTS'>('MONTHLY');
  const [selectedChartMonth, setSelectedChartMonth] = useState<string | null>(null);
  const [includeOverdueInToday, setIncludeOverdueInToday] = useState<boolean>(false);
  const [closedPaidScope, setClosedPaidScope] = useState<'MONTH' | 'ALL'>('MONTH');

  useEffect(() => {
    setExpandedDrillDownRowId(null);
  }, [activeDrillDown, profitModalTab, includeOverdueInToday, closedPaidScope]);

  const isOfficeExpense = (cat?: string, title?: string) => {
    const c = (cat || '').toUpperCase();
    const t = (title || '').toUpperCase();
    return c.includes('OFFICE') ||
      ['RENT', 'ELECTRICITY_EB', 'MAINTENANCE', 'TEA_SNACKS', 'SALARY', 'MISCELLANEOUS', 'OFFICE_SUPPLIES', 'PANTRY'].includes(c) ||
      t.includes('OFFICE') || t.includes('RENT') || t.includes('PANTRY') || t.includes('TEA') || t.includes('ELECTRICITY') || t.includes('EB') || t.includes('SALARY');
  };

  // Filter Dropdowns
  const [selectedDomain, setSelectedDomain] = useState<string>('ALL');
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>('THIS_MONTH');
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [inspectInvoice, setInspectInvoice] = useState<Invoice | null>(null);
  const [confirmDeleteInv, setConfirmDeleteInv] = useState<Invoice | null>(null);

  // Edit Invoice State
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [editInvoiceForm, setEditInvoiceForm] = useState({
    invoiceNumber: '',
    amount: '',
    dueDate: '',
    status: 'PENDING' as any,
    notes: '',
    lateFeeAssigned: false
  });
  const [savingInvoiceEdit, setSavingInvoiceEdit] = useState(false);

  const get2DayReminderWhatsAppUrl = (item: any) => {
    const phone = item.clientPhone || '9876543210';
    const cleanPhone = phone.replace(/\D/g, '');
    const amountVal = item.amount || item.balanceDue || 0;
    const text =
      `🔔 *UPCOMING PAYMENT REMINDER (DUE IN 2 DAYS)*\n----------------------------------------\nDear *${item.clientName}*,\nThis is a gentle reminder that your scheduled milestone installment of *₹${amountVal.toLocaleString('en-IN')}* for *${item.projectTitle || item.invoiceNumber}* is due in *2 days* on *${item.dueDate || '2026-11-22'}*.\n\nTotal Contract Value: ₹${(item.totalAmount || amountVal).toLocaleString('en-IN')}\nOutstanding Balance: ₹${(item.balanceDue || amountVal).toLocaleString('en-IN')}\n\nKindly process the transfer via NEFT/UPI at your earliest convenience to maintain uninterrupted scheduled service delivery.\n\nThank you!\nAccounts Team: +91 98765 43208 • ${activeOrganization?.name || 'Customer Operations'}`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  const getOnHoldWhatsAppUrl = (item: any) => {
    const phone = item.clientPhone || '9876543210';
    const cleanPhone = phone.replace(/\D/g, '');
    const bal = item.balanceDue !== undefined ? item.balanceDue : item.totalAmount;
    const text =
      `🛑 *NOTICE: PROJECT WORK ON HOLD DUE TO OVERDUE PAYMENT*\n----------------------------------------\nDear *${item.clientName}*,\nRegarding project *${item.projectTitle || item.invoiceNumber}*, the pending milestone payment of *₹${(bal || 0).toLocaleString('en-IN')}* was scheduled for *${item.dueDate}* and is currently overdue.\n\n⚠️ As per our enterprise policy, *all scheduled services and active bookings are temporarily held* until the outstanding balance is credited.\n\nAccounts Desk: +91 98765 43208 • ${activeOrganization?.name || 'Customer Operations'}`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  const exportDrillDownCSV = (title: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent = 'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${title.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const loadData = async () => {
    try {
      const savedOrgId = typeof window !== 'undefined' ? (localStorage.getItem('nearlook_active_org_id') || '') : '';
      const orgId = activeOrganization?.id || savedOrgId || '';
      if (!orgId) {
        setCatalogServices([]);
        setLoading(false);
        return;
      }
      const reqHeaders: HeadersInit = { 'x-organization-id': orgId };
      const query = `?organizationId=${encodeURIComponent(orgId)}`;

      const [metricsRes, projectsRes, invoicesRes, vendorsRes, expensesRes, payRes, staffRes, clientsRes, tasksRes, aptsRes, catalogRes] = await Promise.all([
        fetch(`/api/metrics${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/projects${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/invoices${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/vendors${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/expenses${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/payments${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/staff${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/clients${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/tasks${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/appointments${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/services/catalog${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false }))
      ]);

      if (metricsRes.success) setMetrics(metricsRes.data);
      if (projectsRes.success) setProjects(projectsRes.data);
      if (invoicesRes.success) setInvoices(invoicesRes.data);
      if (vendorsRes.success) setVendors(vendorsRes.data);
      if (expensesRes.success) setExpenses(expensesRes.data);
      if (payRes.success) setReceipts(payRes.receipts || []);
      if (staffRes.success) setStaff(staffRes.data || []);
      if (clientsRes.success) setClients(clientsRes.data || []);
      if (tasksRes.success) setOperationalTasks(tasksRes.data || []);
      if (aptsRes.success) setOperationalAppointments(aptsRes.data || []);
      if (catalogRes?.success && Array.isArray(catalogRes.data)) {
        setCatalogServices(catalogRes.data.filter((c: any) => c.organizationId === orgId));
      } else {
        setCatalogServices([]);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const handleDataUpdate = () => {
      loadData();
    };
    window.addEventListener('crm-data-updated', handleDataUpdate);
    return () => window.removeEventListener('crm-data-updated', handleDataUpdate);
  }, [activeOrganization?.id]);

  const handleMarkInvoicePaid = async (invId: string) => {
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceId: invId,
          amount: invoices.find(i => i.id === invId)?.totalAmount || 0,
          paymentMode: 'NEFT_RTGS',
          notes: 'Marked paid from Executive Dashboard'
        })
      });
      const data = await res.json();
      if (data.success) {
        setActionNotice(`✅ Invoice ${invId} marked as PAID. Dashboard metrics updated!`);
        loadData();
        window.dispatchEvent(new Event('crm-data-updated'));
        setTimeout(() => setActionNotice(null), 4000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteInvoice = async (invId: string) => {
    try {
      const res = await fetch(`/api/invoices?id=${invId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        setActionNotice(`🗑️ Invoice moved to Recycle Bin. Dashboard metrics recalculated with zero error.`);
        loadData();
        window.dispatchEvent(new Event('crm-data-updated'));
        setConfirmDeleteInv(null);
        setTimeout(() => setActionNotice(null), 4000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenEditInvoice = (inv: Invoice) => {
    setEditingInvoice(inv);
    setEditInvoiceForm({
      invoiceNumber: inv.invoiceNumber,
      amount: String(inv.totalAmount || inv.amount || inv.subtotal),
      dueDate: inv.dueDate || '',
      status: inv.status || 'PENDING',
      notes: inv.notes || '',
      lateFeeAssigned: Boolean(inv.lateFeeAssigned)
    });
  };

  const handleSaveInvoiceEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInvoice) return;
    setSavingInvoiceEdit(true);
    try {
      const res = await fetch('/api/invoices', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingInvoice.id,
          invoiceNumber: editInvoiceForm.invoiceNumber,
          subtotal: Number(editInvoiceForm.amount),
          totalAmount: Number(editInvoiceForm.amount),
          amount: Number(editInvoiceForm.amount),
          dueDate: editInvoiceForm.dueDate,
          status: editInvoiceForm.status,
          notes: editInvoiceForm.notes,
          lateFeeAssigned: editInvoiceForm.lateFeeAssigned
        })
      });
      const data = await res.json();
      if (data.success) {
        setActionNotice(`✅ Invoice ${editInvoiceForm.invoiceNumber} updated successfully!`);
        setEditingInvoice(null);
        loadData();
        window.dispatchEvent(new CustomEvent('crm-data-updated'));
        setTimeout(() => setActionNotice(null), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingInvoiceEdit(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-slate-500 font-medium">Calculating live executive metrics...</p>
      </div>
    );
  }

  // Filter projects by domain / service if selected
  const filteredProjects = projects.filter(p => {
    if (selectedDomain === 'ALL') return true;
    if (p.category && (p.category === selectedDomain || p.category.toLowerCase().includes(selectedDomain.toLowerCase()))) return true;
    if (p.title && p.title.toLowerCase().includes(selectedDomain.toLowerCase())) return true;
    if (selectedDomain === 'SOFTWARE') return p.title.toLowerCase().includes('saas') || p.title.toLowerCase().includes('software') || p.title.toLowerCase().includes('platform');
    if (selectedDomain === 'WEB') return p.title.toLowerCase().includes('web') || p.title.toLowerCase().includes('next.js') || p.title.toLowerCase().includes('portal') || p.title.toLowerCase().includes('shopify');
    if (selectedDomain === 'AI') return p.title.toLowerCase().includes('ai') || p.title.toLowerCase().includes('automation') || p.title.toLowerCase().includes('bot');
    if (selectedDomain === 'MARKETING') return p.title.toLowerCase().includes('social') || p.title.toLowerCase().includes('marketing') || p.title.toLowerCase().includes('influencer');
    return false;
  });

  // Module 5: Fixed Commitments, Burn Rate & Cash Runway
  const staffPayroll = staff.reduce((sum, s) => sum + (s.monthlySalary || 0), 0);
  const rentMonthly = expenses
    .filter(e => e.category === 'RENT')
    .reduce((sum, e) => sum + (e.amount || 0), 0);
  const cloudHostingMonthly = expenses
    .filter(e => e.category === 'HOSTING_DOMAIN' || e.category === 'SAAS_TOOL')
    .reduce((sum, e) => sum + (e.amount || 0), 0);
  const utilitiesMonthly = expenses
    .filter(e => e.category === 'ELECTRICITY_EB' || e.category === 'MAINTENANCE' || e.category === 'TEA_SNACKS')
    .reduce((sum, e) => sum + (e.amount || 0), 0);

  const totalFixedMonthlyCommitments = staffPayroll + rentMonthly + cloudHostingMonthly + utilitiesMonthly;

  // =========================================================================
  // EXECUTIVE PROFIT ANALYSIS & GROWTH ENGINE
  // =========================================================================
  const extractYM = (dateStr?: string, fallback?: string): string => {
    const raw = (dateStr || fallback || '').trim();
    return /^\d{4}-\d{2}/.test(raw) ? raw.slice(0, 7) : '';
  };

  const shiftYM = (ym: string, deltaMonths: number): string => {
    const [y, m] = ym.split('-').map(Number);
    if (!y || !m) return ym;
    const d = new Date(y, m - 1 + deltaMonths, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  };

  const formatMonthLabel = (ym: string, short = false): string => {
    const [y, m] = ym.split('-').map(Number);
    if (!y || !m) return ym;
    const d = new Date(y, m - 1, 1);
    return d.toLocaleDateString('en-IN', short ? { month: 'short', year: '2-digit' } : { month: 'short', year: 'numeric' });
  };

  const getInvoiceTaxAmount = (inv: Invoice): number => {
    const total = inv.totalAmount || 0;
    if (inv.internalTaxCalculated && inv.internalTaxCalculated > 0) return inv.internalTaxCalculated;
    if (inv.gstType === 'INCLUSIVE_18') return total - Math.round(total / 1.18);
    if (inv.gstType === 'ADDITIONAL_18') return Math.round((inv.subtotal || total) * 0.18);
    return inv.taxAmount || 0;
  };

  const matchesSelectedService = (title?: string, category?: string, projectId?: string): boolean => {
    if (selectedDomain === 'ALL') return true;
    const proj = projectId ? projects.find(p => p.id === projectId) : undefined;
    const hay = `${title || ''} ${category || ''} ${proj?.title || ''} ${proj?.category || ''} ${proj?.domain || ''}`.toLowerCase();
    const dom = selectedDomain.toLowerCase();
    if (dom === 'software') return hay.includes('saas') || hay.includes('software') || hay.includes('platform');
    if (dom === 'web') return hay.includes('web') || hay.includes('next.js') || hay.includes('portal') || hay.includes('shopify');
    if (dom === 'ai') return hay.includes('ai') || hay.includes('automation') || hay.includes('bot');
    if (dom === 'marketing') return hay.includes('social') || hay.includes('marketing') || hay.includes('influencer');
    return hay.includes(dom);
  };

  const extractYMD = (dateStr?: string, fallback?: string): string => {
    const raw = (dateStr || fallback || '').trim();
    return /^\d{4}-\d{2}-\d{2}/.test(raw) ? raw.slice(0, 10) : '';
  };

  const diffDaysBetweenYMD = (fromYMD: string, toYMD: string): number | null => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fromYMD) || !/^\d{4}-\d{2}-\d{2}$/.test(toYMD)) return null;
    const [fy, fm, fd] = fromYMD.split('-').map(Number);
    const [ty, tm, td] = toYMD.split('-').map(Number);
    const fromUtc = Date.UTC(fy, fm - 1, fd);
    const toUtc = Date.UTC(ty, tm - 1, td);
    return Math.round((toUtc - fromUtc) / 86400000);
  };

  const formatDurationLabel = (days: number | null): string => {
    if (days === null || days < 0) return 'N/A';
    if (days === 0) return 'Today';
    if (days === 1) return '1 day';
    if (days < 30) return `${days} days`;
    const mos = Math.floor(days / 30);
    const rem = days % 30;
    return rem > 0 ? `${days}d (${mos}m ${rem}d)` : `${days}d (${mos} mo${mos > 1 ? 's' : ''})`;
  };

  const nowDate = new Date();
  const currentYM = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}`;
  const todayYMD = `${currentYM}-${String(nowDate.getDate()).padStart(2, '0')}`;
  const twoDaysLaterDate = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() + 2);
  const twoDaysLaterYMD = `${twoDaysLaterDate.getFullYear()}-${String(twoDaysLaterDate.getMonth() + 1).padStart(2, '0')}-${String(twoDaysLaterDate.getDate()).padStart(2, '0')}`;
  const nextYM = shiftYM(currentYM, 1);
  const lastYM = shiftYM(currentYM, -1);
  const availableMonthSet = new Set<string>();
  for (let i = 0; i < 6; i += 1) {
    availableMonthSet.add(shiftYM(currentYM, -i));
  }
  invoices.forEach(inv => {
    const ym = extractYM(inv.closedMonth || inv.paidDate || inv.issueDate, inv.createdAt);
    if (ym) availableMonthSet.add(ym);
  });
  expenses.forEach(exp => {
    const ym = extractYM(exp.date, exp.createdAt);
    if (ym) availableMonthSet.add(ym);
  });
  vendors.forEach(v => {
    const ym = extractYM(v.dueDate, v.createdAt);
    if (ym) availableMonthSet.add(ym);
  });
  receipts.forEach(r => {
    const ym = extractYM(r.createdAt);
    if (ym) availableMonthSet.add(ym);
  });
  const availableMonths = Array.from(availableMonthSet).sort((a, b) => b.localeCompare(a));

  const projectById = new Map(projects.map(p => [p.id, p]));
  const domainFilteredInvoices = invoices.filter(inv =>
    matchesSelectedService(inv.projectTitle, inv.type, inv.projectId)
  );
  const allowedClientIds = new Set(domainFilteredInvoices.map(i => i.clientId).concat(filteredProjects.map(p => p.clientId)));
  const allowedProjectIds = new Set(filteredProjects.map(p => p.id));

  const domainFilteredExpenses = expenses.filter(exp => {
    if (selectedDomain === 'ALL') return true;
    if (exp.clientId && allowedClientIds.has(exp.clientId)) return true;
    return matchesSelectedService(exp.description, exp.category);
  });
  const domainFilteredVendors = vendors.filter(v => {
    if (selectedDomain === 'ALL') return true;
    if (v.projectId && allowedProjectIds.has(v.projectId)) return true;
    return matchesSelectedService(v.projectName || v.companyName, v.serviceCategory, v.projectId);
  });
  const domainFilteredReceipts = receipts.filter(r => {
    if (selectedDomain === 'ALL') return true;
    if (r.projectId && allowedProjectIds.has(r.projectId)) return true;
    return matchesSelectedService(r.projectTitle, undefined, r.projectId);
  });

  type ProfitPeriodSnapshot = {
    grossSales: number;
    gstCollected: number;
    netRevenue: number;
    collectedGross: number;
    directExpenses: number;
    vendorCosts: number;
    directTotal: number;
    operatingExpenses: number;
    totalCosts: number;
    grossProfit: number;
    grossMarginPct: number;
    netProfit: number;
    netMarginPct: number;
    costRatioPct: number;
    realizedCashProfit: number;
    pendingReceivables: number;
    invoiceCount: number;
    expenseCount: number;
  };

  const computeProfitSnapshot = (
    targetMonths: Set<string> | null,
    basis: 'ACCRUAL' | 'CASH'
  ): ProfitPeriodSnapshot => {
    const inPeriod = (ym: string) => !targetMonths || (ym !== '' && targetMonths.has(ym));

    const periodInvoices = domainFilteredInvoices.filter(inv =>
      inPeriod(extractYM(inv.closedMonth || inv.paidDate || inv.issueDate, inv.createdAt))
    );
    const periodExpenses = domainFilteredExpenses.filter(exp =>
      inPeriod(extractYM(exp.date, exp.createdAt))
    );
    const periodVendors = domainFilteredVendors.filter(v =>
      inPeriod(extractYM(v.dueDate, v.createdAt))
    );
    const periodReceipts = domainFilteredReceipts.filter(r =>
      inPeriod(extractYM(r.createdAt))
    );

    const billedGross = periodInvoices.reduce((s, inv) => s + (inv.totalAmount || 0), 0);
    const billedGst = periodInvoices.reduce((s, inv) => s + getInvoiceTaxAmount(inv), 0);
    const billedCollected = periodInvoices.reduce(
      (s, inv) => s + (inv.paidAmount !== undefined ? inv.paidAmount : inv.status === 'PAID' ? (inv.totalAmount || 0) : 0),
      0
    );

    const receiptCashGross = periodReceipts.reduce((s, r) => s + (r.amount || 0), 0);
    const cashInflowGross = periodReceipts.length > 0 ? receiptCashGross : billedCollected;
    const gstShareRatio = billedGross > 0 ? billedGst / billedGross : 0;

    const grossSales = basis === 'CASH' ? cashInflowGross : billedGross;
    const gstCollected = basis === 'CASH' ? Math.round(cashInflowGross * gstShareRatio) : billedGst;
    const netRevenue = Math.max(0, grossSales - gstCollected);

    let directExpenses = 0;
    let operatingExpenses = 0;
    periodExpenses.forEach(exp => {
      const amt = exp.amount || 0;
      const title = exp.description || exp.vendorName || '';
      if (isOfficeExpense(exp.category, title)) {
        operatingExpenses += amt;
      } else {
        directExpenses += amt;
      }
    });

    const vendorCosts = periodVendors.reduce(
      (s, v) => s + (basis === 'CASH' ? (v.advancePaid || 0) : (v.totalPayable || 0)),
      0
    );

    const directTotal = directExpenses + vendorCosts;
    const totalCosts = directTotal + operatingExpenses;
    const grossProfit = netRevenue - directTotal;
    const netProfit = netRevenue - totalCosts;

    const grossMarginPct = netRevenue > 0 ? Math.round((grossProfit / netRevenue) * 1000) / 10 : 0;
    const netMarginPct = netRevenue > 0 ? Math.round((netProfit / netRevenue) * 1000) / 10 : 0;
    const costRatioPct = netRevenue > 0 ? Math.round((totalCosts / netRevenue) * 1000) / 10 : (totalCosts > 0 ? 100 : 0);

    const cashOutflow = periodExpenses.reduce((s, e) => s + (e.amount || 0), 0) +
      periodVendors.reduce((s, v) => s + (v.advancePaid || 0), 0);
    const netCashInflow = Math.max(0, cashInflowGross - Math.round(cashInflowGross * gstShareRatio));
    const realizedCashProfit = netCashInflow - cashOutflow;

    const pendingReceivables = periodInvoices.reduce((s, inv) => {
      if (inv.status === 'PAID') return s;
      const bal = inv.balanceDue !== undefined ? inv.balanceDue : ((inv.totalAmount || 0) - (inv.paidAmount || 0));
      return s + Math.max(0, bal);
    }, 0);

    return {
      grossSales,
      gstCollected,
      netRevenue,
      collectedGross: cashInflowGross,
      directExpenses,
      vendorCosts,
      directTotal,
      operatingExpenses,
      totalCosts,
      grossProfit,
      grossMarginPct,
      netProfit,
      netMarginPct,
      costRatioPct,
      realizedCashProfit,
      pendingReceivables,
      invoiceCount: periodInvoices.length,
      expenseCount: periodExpenses.length + periodVendors.length
    };
  };

  let activeMonthFilter: Set<string> | null = new Set([currentYM]);
  let comparisonMonthFilter: Set<string> | null = new Set([lastYM]);
  let periodDisplayLabel = `This Month (${formatMonthLabel(currentYM)})`;
  let comparisonLabel = `vs ${formatMonthLabel(lastYM)}`;

  if (selectedTimeframe === 'LAST_MONTH') {
    const prev2YM = shiftYM(currentYM, -2);
    activeMonthFilter = new Set([lastYM]);
    comparisonMonthFilter = new Set([prev2YM]);
    periodDisplayLabel = `Last Month (${formatMonthLabel(lastYM)})`;
    comparisonLabel = `vs ${formatMonthLabel(prev2YM)}`;
  } else if (selectedTimeframe === 'Q3') {
    activeMonthFilter = new Set([currentYM, shiftYM(currentYM, -1), shiftYM(currentYM, -2)]);
    comparisonMonthFilter = new Set([shiftYM(currentYM, -3), shiftYM(currentYM, -4), shiftYM(currentYM, -5)]);
    periodDisplayLabel = 'Last 3 Months (Quarter)';
    comparisonLabel = 'vs Prior Quarter';
  } else if (selectedTimeframe === 'ALL_TIME') {
    activeMonthFilter = null;
    comparisonMonthFilter = new Set([lastYM]);
    periodDisplayLabel = 'Overall Lifetime';
    comparisonLabel = `vs ${formatMonthLabel(lastYM)} MoM`;
  } else if (selectedTimeframe.startsWith('MONTH:')) {
    const customYM = selectedTimeframe.replace('MONTH:', '');
    const priorCustomYM = shiftYM(customYM, -1);
    activeMonthFilter = new Set([customYM]);
    comparisonMonthFilter = new Set([priorCustomYM]);
    periodDisplayLabel = formatMonthLabel(customYM);
    comparisonLabel = `vs ${formatMonthLabel(priorCustomYM)}`;
  }

  const profitSnapshot = computeProfitSnapshot(activeMonthFilter, profitBasis);
  const comparisonSnapshot = selectedTimeframe === 'ALL_TIME'
    ? computeProfitSnapshot(new Set([currentYM]), profitBasis)
    : computeProfitSnapshot(comparisonMonthFilter, profitBasis);
  const baselinePrevSnapshot = selectedTimeframe === 'ALL_TIME'
    ? computeProfitSnapshot(new Set([lastYM]), profitBasis)
    : comparisonSnapshot;

  const profitDelta = (selectedTimeframe === 'ALL_TIME'
    ? comparisonSnapshot.netProfit - baselinePrevSnapshot.netProfit
    : profitSnapshot.netProfit - baselinePrevSnapshot.netProfit);
  const profitGrowthPct = baselinePrevSnapshot.netProfit !== 0
    ? Math.round((profitDelta / Math.abs(baselinePrevSnapshot.netProfit)) * 1000) / 10
    : (comparisonSnapshot.netProfit !== 0 || profitSnapshot.netProfit !== 0 ? null : 0);

  const revenueDelta = (selectedTimeframe === 'ALL_TIME'
    ? comparisonSnapshot.netRevenue - baselinePrevSnapshot.netRevenue
    : profitSnapshot.netRevenue - baselinePrevSnapshot.netRevenue);
  const revenueGrowthPct = baselinePrevSnapshot.netRevenue !== 0
    ? Math.round((revenueDelta / Math.abs(baselinePrevSnapshot.netRevenue)) * 1000) / 10
    : null;

  // Monthly Profit Trend (6 recent months ending at anchor month)
  const anchorYM = selectedTimeframe === 'LAST_MONTH'
    ? lastYM
    : selectedTimeframe.startsWith('MONTH:')
      ? selectedTimeframe.replace('MONTH:', '')
      : currentYM;
  const trendMonths = Array.from({ length: 6 }, (_, idx) => shiftYM(anchorYM, idx - 5));
  const monthlyTrendSeries = trendMonths.map(ym => {
    const snap = computeProfitSnapshot(new Set([ym]), profitBasis);
    const prevSnap = computeProfitSnapshot(new Set([shiftYM(ym, -1)]), profitBasis);
    const momDelta = snap.netProfit - prevSnap.netProfit;
    const momPct = prevSnap.netProfit !== 0
      ? Math.round((momDelta / Math.abs(prevSnap.netProfit)) * 1000) / 10
      : null;
    return {
      ym,
      shortLabel: formatMonthLabel(ym, true),
      fullLabel: formatMonthLabel(ym),
      ...snap,
      momDelta,
      momGrowthPct: momPct
    };
  });
  const activeTrendMonth = selectedChartMonth && monthlyTrendSeries.some(m => m.ym === selectedChartMonth)
    ? monthlyTrendSeries.find(m => m.ym === selectedChartMonth)!
    : monthlyTrendSeries[monthlyTrendSeries.length - 1];
  const trendScaleMax = Math.max(
    1,
    ...monthlyTrendSeries.map(m => Math.max(m.netRevenue, m.totalCosts, Math.abs(m.netProfit)))
  );

  // Full Monthly Series across all recorded months (for PROFIT_ANALYSIS modal)
  const allMonthlyProfitRows = availableMonths.map(ym => {
    const snap = computeProfitSnapshot(new Set([ym]), profitBasis);
    const prevSnap = computeProfitSnapshot(new Set([shiftYM(ym, -1)]), profitBasis);
    const momDelta = snap.netProfit - prevSnap.netProfit;
    const momPct = prevSnap.netProfit !== 0
      ? Math.round((momDelta / Math.abs(prevSnap.netProfit)) * 1000) / 10
      : null;
    return {
      ym,
      label: formatMonthLabel(ym),
      ...snap,
      momDelta,
      momGrowthPct: momPct
    };
  });

  // Service / Order Profitability Breakdown
  const periodInvoicesForOrders = domainFilteredInvoices.filter(inv => {
    const ym = extractYM(inv.closedMonth || inv.paidDate || inv.issueDate, inv.createdAt);
    return !activeMonthFilter || (ym !== '' && activeMonthFilter.has(ym));
  });
  const orderProfitMap = new Map<string, {
    id: string;
    title: string;
    clientName: string;
    category: string;
    grossSales: number;
    gst: number;
    netRevenue: number;
    directCost: number;
    netContribution: number;
    marginPct: number;
    status: string;
  }>();

  periodInvoicesForOrders.forEach(inv => {
    const key = inv.projectId || `inv-${inv.id}`;
    const linkedProj = inv.projectId ? projectById.get(inv.projectId) : undefined;
    const gross = inv.totalAmount || 0;
    const gst = getInvoiceTaxAmount(inv);
    const netRev = Math.max(0, gross - gst);

    const existing = orderProfitMap.get(key) || {
      id: key,
      title: linkedProj?.title || inv.projectTitle || inv.invoiceNumber,
      clientName: inv.clientName || linkedProj?.clientName || 'Client',
      category: linkedProj?.category || linkedProj?.domain || inv.type || 'Service',
      grossSales: 0,
      gst: 0,
      netRevenue: 0,
      directCost: 0,
      netContribution: 0,
      marginPct: 0,
      status: linkedProj?.status || inv.status
    };
    existing.grossSales += gross;
    existing.gst += gst;
    existing.netRevenue += netRev;
    orderProfitMap.set(key, existing);
  });

  // Attribute vendor & client-linked direct costs to matching orders
  const periodVendorsForOrders = domainFilteredVendors.filter(v => {
    const ym = extractYM(v.dueDate, v.createdAt);
    return !activeMonthFilter || (ym !== '' && activeMonthFilter.has(ym));
  });
  periodVendorsForOrders.forEach(v => {
    const key = v.projectId || '';
    if (key && orderProfitMap.has(key)) {
      const row = orderProfitMap.get(key)!;
      row.directCost += profitBasis === 'CASH' ? (v.advancePaid || 0) : (v.totalPayable || 0);
    }
  });
  const periodExpensesForOrders = domainFilteredExpenses.filter(e => {
    const ym = extractYM(e.date, e.createdAt);
    return !activeMonthFilter || (ym !== '' && activeMonthFilter.has(ym));
  });
  periodExpensesForOrders.forEach(exp => {
    if (!exp.clientId) return;
    const matchEntry = Array.from(orderProfitMap.values()).find(r => {
      const proj = projectById.get(r.id);
      return proj?.clientId === exp.clientId;
    });
    if (matchEntry && !isOfficeExpense(exp.category, exp.description)) {
      matchEntry.directCost += exp.amount || 0;
    }
  });
  const serviceProfitRows = Array.from(orderProfitMap.values())
    .map(r => {
      const contribution = r.netRevenue - r.directCost;
      const marginPct = r.netRevenue > 0 ? Math.round((contribution / r.netRevenue) * 1000) / 10 : 0;
      return { ...r, netContribution: contribution, marginPct };
    })
    .sort((a, b) => b.netContribution - a.netContribution);

  // Cost Driver Breakdown by Category
  const costDriverMap = new Map<string, { category: string; bucket: 'OFFICE' | 'DIRECT'; amount: number; count: number }>();
  periodExpensesForOrders.forEach(exp => {
    const amt = exp.amount || 0;
    const cat = exp.category || 'GENERAL';
    const isOffice = isOfficeExpense(cat, exp.description || exp.vendorName);
    const key = `${isOffice ? 'OFFICE' : 'DIRECT'}:${cat}`;
    const prev = costDriverMap.get(key) || { category: cat.replace(/_/g, ' '), bucket: isOffice ? 'OFFICE' : 'DIRECT', amount: 0, count: 0 };
    prev.amount += amt;
    prev.count += 1;
    costDriverMap.set(key, prev);
  });
  if (profitSnapshot.vendorCosts > 0) {
    costDriverMap.set('DIRECT:VENDOR_PARTNERS', {
      category: 'Vendor & Creator Payables',
      bucket: 'DIRECT',
      amount: profitSnapshot.vendorCosts,
      count: periodVendorsForOrders.length
    });
  }
  const costDriverRows = Array.from(costDriverMap.values())
    .map(d => ({
      ...d,
      shareOfCostPct: profitSnapshot.totalCosts > 0 ? Math.round((d.amount / profitSnapshot.totalCosts) * 1000) / 10 : 0,
      shareOfRevenuePct: profitSnapshot.netRevenue > 0 ? Math.round((d.amount / profitSnapshot.netRevenue) * 1000) / 10 : 0
    }))
    .sort((a, b) => b.amount - a.amount);

  // =========================================================================
  // ACCURATE COLLECTION SCHEDULE, DUE AGING & SETTLED ORDERS DATA
  // =========================================================================
  const activeProjectIdsSet = new Set(projects.map(p => p.id));
  const activeInvoicesList = invoices.filter(i => !i.projectId || activeProjectIdsSet.has(i.projectId));

  type ScheduledDueEntry = {
    id: string;
    invoice: Invoice;
    invNum: string;
    clientId: string;
    clientName: string;
    clientPhone: string;
    clientEmail: string;
    projectName: string;
    label: string;
    installmentAmount: number;
    totalAmount: number;
    paidAmount: number;
    balanceDue: number;
    issueDate: string;
    dueDate: string;
    overdueDays: number | null; // >0 overdue, 0 due today, <0 upcoming
    pendingForDays: number | null; // days since issueDate/createdAt
    lateFee: string;
    status: string;
  };

  const scheduledDueEntries: ScheduledDueEntry[] = [];
  activeInvoicesList.forEach(inv => {
    const isSettled = inv.status === 'PAID' || inv.status === 'CLOSED';
    const invTotal = inv.totalAmount || 0;
    const invPaid = inv.paidAmount || 0;
    const invBalance = inv.balanceDue !== undefined ? inv.balanceDue : (isSettled ? 0 : Math.max(0, invTotal - invPaid));
    if (isSettled || invBalance <= 0) return;

    const issueYMD = extractYMD(inv.issueDate, inv.createdAt);
    const pendingDays = issueYMD ? Math.max(0, diffDaysBetweenYMD(issueYMD, todayYMD) ?? 0) : null;

    if (inv.installments && inv.installments.length > 0) {
      const pendingInsts = inv.installments.filter(inst => inst.status !== 'PAID');
      if (pendingInsts.length > 0) {
        pendingInsts.forEach(inst => {
          const dueYMD = extractYMD(inst.dueDate || inv.dueDate);
          const amt = inst.amount || invBalance;
          const overdueDays = dueYMD ? diffDaysBetweenYMD(dueYMD, todayYMD) : null;
          scheduledDueEntries.push({
            id: `${inv.id}-${inst.id}`,
            invoice: inv,
            invNum: inv.invoiceNumber,
            clientId: inv.clientId,
            clientName: inv.clientName || 'Client',
            clientPhone: inv.clientPhone || '',
            clientEmail: inv.clientEmail || '',
            projectName: inv.projectTitle || 'Service Delivery',
            label: inst.label || 'Scheduled Installment',
            installmentAmount: amt,
            totalAmount: invTotal,
            paidAmount: invPaid,
            balanceDue: invBalance,
            issueDate: issueYMD || 'N/A',
            dueDate: dueYMD || 'N/A',
            overdueDays,
            pendingForDays: pendingDays,
            lateFee: inv.lateFeeAssigned ? 'Active (2%/wk)' : 'None',
            status: inst.status || inv.status
          });
        });
        return;
      }
    }

    const dueYMD = extractYMD(inv.nextScheduledDueDate || inv.dueDate);
    const amt = (inv.nextScheduledPaymentAmount && inv.nextScheduledPaymentAmount <= invBalance)
      ? inv.nextScheduledPaymentAmount
      : invBalance;
    const overdueDays = dueYMD ? diffDaysBetweenYMD(dueYMD, todayYMD) : null;
    scheduledDueEntries.push({
      id: inv.id,
      invoice: inv,
      invNum: inv.invoiceNumber,
      clientId: inv.clientId,
      clientName: inv.clientName || 'Client',
      clientPhone: inv.clientPhone || '',
      clientEmail: inv.clientEmail || '',
      projectName: inv.projectTitle || 'Service Delivery',
      label: inv.nextScheduledDueDate ? 'Next Scheduled Balance' : 'Invoice Balance Due',
      installmentAmount: amt,
      totalAmount: invTotal,
      paidAmount: invPaid,
      balanceDue: invBalance,
      issueDate: issueYMD || 'N/A',
      dueDate: dueYMD || 'N/A',
      overdueDays,
      pendingForDays: pendingDays,
      lateFee: inv.lateFeeAssigned ? 'Active (2%/wk)' : 'None',
      status: inv.status
    });
  });

  const dueTodayExactItems = scheduledDueEntries.filter(d => d.dueDate === todayYMD);
  const twoDayUpcomingItems = scheduledDueEntries.filter(d => d.dueDate === twoDaysLaterYMD);
  const overdueDueItems = scheduledDueEntries.filter(d => d.overdueDays !== null && d.overdueDays > 0);
  const dueThisMonthItems = scheduledDueEntries.filter(d => d.dueDate.startsWith(currentYM));
  const dueNextMonthItems = scheduledDueEntries.filter(d => d.dueDate.startsWith(nextYM));

  const dueTodayTotal = dueTodayExactItems.reduce((s, d) => s + d.installmentAmount, 0);
  const twoDayUpcomingTotal = twoDayUpcomingItems.reduce((s, d) => s + d.installmentAmount, 0);
  const dueThisMonthTotal = dueThisMonthItems.reduce((s, d) => s + d.installmentAmount, 0);
  const dueNextMonthTotal = dueNextMonthItems.reduce((s, d) => s + d.installmentAmount, 0);

  const overdueHoldInvoices = activeInvoicesList.filter(i => {
    const isSettled = i.status === 'PAID' || i.status === 'CLOSED';
    const bal = i.balanceDue !== undefined ? i.balanceDue : (isSettled ? 0 : (i.totalAmount || 0));
    const dueYMD = extractYMD(i.nextScheduledDueDate || i.dueDate);
    return !isSettled && bal > 0 && dueYMD !== '' && dueYMD < todayYMD;
  });

  const allSettledInvoices = activeInvoicesList.filter(i => i.status === 'PAID' || i.status === 'CLOSED');
  const closedPaidMonthInvoices = allSettledInvoices.filter(i =>
    (i.closedMonth && i.closedMonth.startsWith(currentYM)) ||
    (i.paidDate && i.paidDate.startsWith(currentYM)) ||
    (i.issueDate && i.issueDate.startsWith(currentYM))
  );
  const closedPaidMonthTotal = closedPaidMonthInvoices.reduce((s, i) => s + (i.totalAmount || 0), 0);

  // Liquid Reserves & Cash Runway
  const liquidReserves = ((metrics?.totalCollectionsInBank || 0) + (metrics?.totalCollectionsInCash || 0)) || (metrics?.clientCollectedTotal || 0);
  const runwayMonths = totalFixedMonthlyCommitments > 0
    ? (liquidReserves / totalFixedMonthlyCommitments).toFixed(1)
    : '0.0';
  const isLowRunway = totalFixedMonthlyCommitments > 0 && Number(runwayMonths) < 2.0;

  // Sales Target Shortfalls ("Sales to Tally") - Target 25% Net Profit Margin
  const targetMargin = 0.25;
  const breakEvenSales = Math.round(totalFixedMonthlyCommitments / (1 - targetMargin));
  const currentSales = metrics?.thisMonthSales || 0;
  const salesTallyDiff = currentSales - breakEvenSales;
  const isSurplus = salesTallyDiff >= 0;
  const salesProgressPercent = Math.min(100, Math.round((currentSales / (breakEvenSales || 1)) * 100));

  // RBAC GUARD: Non-financial staff (Developers, Field Staff, Customer Handling staff)
  // receive the dedicated Staff Operational Dashboard with zero company financial disclosures.
  if (!canViewFinancials) {
    const myTasks = operationalTasks.filter(t =>
      t.assignedStaffId === currentStaff.id ||
      (t.assignedStaffName && t.assignedStaffName.toLowerCase() === currentStaff.name.toLowerCase())
    );
    const myAppointments = operationalAppointments.filter(a =>
      a.assignedStaffId === currentStaff.id ||
      (a.assignedStaffName && a.assignedStaffName.toLowerCase() === currentStaff.name.toLowerCase())
    );

    return (
      <div className="space-y-3 sm:space-y-5 pb-12 animate-fadeIn">
        {/* Operational Staff Header */}
        <div className="bg-white p-3 sm:p-5 rounded-xl sm:rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center font-black text-xs shadow-sm shrink-0">
              {currentStaff.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1 className="text-base sm:text-xl font-black text-slate-900 tracking-tight truncate">
                  {currentStaff.name}
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-blue-100 text-blue-800 border border-blue-200 shrink-0">
                  {formatRoleLabel(currentStaff.role)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/portal"
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
            >
              <User className="w-3.5 h-3.5 text-emerald-400" />
              <span>My Desk</span>
            </Link>
            <Link
              href="/daily-reports"
              className="px-3 py-1.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Submit DPR</span>
            </Link>
          </div>
        </div>

        {/* 4 Operational KPI Cards (Employee-Relevant, 0 financials) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">My Active Tasks</span>
              <CheckSquare className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-slate-900 mt-2">
              {myTasks.filter(t => t.status !== 'COMPLETED').length}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Pending deliverables</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Client Meetings</span>
              <Calendar className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-slate-900 mt-2">
              {myAppointments.length}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Scheduled consultations</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">On-Time Performance</span>
              <Zap className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 mt-2">
              {currentStaff.onTimeCompletionRate || 100}%
            </div>
            <p className="text-[11px] text-emerald-600 font-bold mt-0.5">High velocity score</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Assigned Department</span>
              <Building2 className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-base font-black text-slate-900 mt-2 truncate">
              {currentStaff.team?.replace('_', ' ') || 'OPERATIONS'}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Assigned workstream</p>
          </div>
        </div>

        {/* Operational Action Center (Task Checklist & Customer Schedule) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (7 cols): My Task Checklist */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-blue-600" />
                <h3 className="font-black text-sm text-slate-900">My Task Checklist & Deadlines</h3>
              </div>
              <Link href="/tasks" className="text-xs font-bold text-blue-600 hover:underline">
                View All Tasks →
              </Link>
            </div>

            {myTasks.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-400 mb-2" />
                <p className="text-xs font-bold text-slate-700">All caught up!</p>
                <p className="text-[11px] text-slate-400">No pending tasks currently assigned to your desk.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {myTasks.slice(0, 6).map(task => {
                  const isDone = task.status === 'COMPLETED';
                  return (
                    <div
                      key={task.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between transition ${isDone ? 'bg-emerald-50/40 border-emerald-200' : 'bg-slate-50/60 border-slate-200'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2.5 h-2.5 rounded-full ${isDone ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        <div>
                          <span className={`text-xs font-bold ${isDone ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                            {task.title}
                          </span>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Due: {task.dueDate || 'Today'} • Priority: <span className="font-bold text-slate-700 uppercase">{task.priority}</span>
                          </div>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                        {task.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column (5 cols): Scheduled Customer Meetings & Shortcuts */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-black text-sm text-slate-900">Client Consultations</h3>
                </div>
                <Link href="/calendar" className="text-xs font-bold text-emerald-600 hover:underline">
                  Open Calendar →
                </Link>
              </div>

              {myAppointments.length === 0 ? (
                <div className="py-8 text-center text-slate-400">
                  <p className="text-xs font-bold">No meetings scheduled today.</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">New bookings will appear here automatically.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {myAppointments.slice(0, 4).map(apt => (
                    <div key={apt.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                      <div className="font-bold text-slate-900">{apt.title || apt.serviceName}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {apt.startTime} - {apt.endTime} • {apt.clientName || 'Client'}
                      </div>
                      {apt.meetingLink && (
                        <a
                          href={apt.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold hover:underline"
                        >
                          <span>Join Video Meeting</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Operational Shortcuts */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white p-5 rounded-2xl border border-slate-800 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-xs font-black text-amber-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Authorized Staff Shortcuts</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                <Link href="/workflow-calendar" className="p-2.5 bg-slate-800/80 hover:bg-slate-700 rounded-xl flex items-center gap-1.5 transition">
                  <Calendar className="w-3.5 h-3.5 text-orange-400" />
                  <span>Work Calendar</span>
                </Link>
                <Link href="/leads" className="p-2.5 bg-slate-800/80 hover:bg-slate-700 rounded-xl flex items-center gap-1.5 transition">
                  <Users className="w-3.5 h-3.5 text-blue-400" />
                  <span>Client Contacts</span>
                </Link>
                <Link href="/portal" className="p-2.5 bg-slate-800/80 hover:bg-slate-700 rounded-xl flex items-center gap-1.5 transition">
                  <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>My Attendance</span>
                </Link>
                <Link href="/daily-reports" className="p-2.5 bg-slate-800/80 hover:bg-slate-700 rounded-xl flex items-center gap-1.5 transition">
                  <Clock className="w-3.5 h-3.5 text-purple-400" />
                  <span>Daily DPR</span>
                </Link>
              </div>
              <p className="text-[10px] text-slate-400 pt-1 border-t border-slate-800">
                🔒 Company Financial Ledgers, Revenue KPIs, and Bank Balances are reserved for Owner/Admin view.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-5 pb-12 animate-fadeIn">
      {/* Top Executive Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 sm:gap-4 bg-white p-2.5 sm:p-4 rounded-xl sm:rounded-2xl shadow-xs border border-slate-200 min-w-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <h1 className="text-base sm:text-xl font-black text-slate-900 tracking-tight truncate">
              {activeOrganization?.name || 'Dashboard'}
            </h1>
            <span className="bg-amber-100 text-amber-900 text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.5 rounded-full border border-amber-300 shrink-0">
              Accounts &amp; KPI
            </span>
          </div>
          <Link
            href="/marketplace"
            className="lg:hidden px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 shrink-0 whitespace-nowrap"
          >
            <span>Storefront ↗</span>
          </Link>
        </div>

        {/* Dropdowns & Filters */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <select
            value={selectedDomain}
            onChange={(e) => setSelectedDomain(e.target.value)}
            aria-label="Filter by Service Offering"
            className="flex-1 sm:flex-initial min-w-0 bg-slate-50 border border-slate-200 text-slate-800 text-[11px] sm:text-xs font-bold rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer truncate"
          >
            <option value="ALL">All Services {catalogServices.length > 0 ? `(${catalogServices.length})` : ''}</option>
            {catalogServices.map(svc => (
              <option key={svc.id} value={svc.name}>{svc.name}</option>
            ))}
            {catalogServices.length === 0 && activeOrganization?.id === 'org-nearlook-01' && (
              <>
                <option value="SOFTWARE">Software Development</option>
                <option value="WEB">Web Development</option>
                <option value="AI">AI Automation</option>
                <option value="MARKETING">Social Media Marketing</option>
              </>
            )}
          </select>

          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            aria-label="Filter by Timeframe"
            className="flex-1 sm:flex-initial min-w-0 bg-slate-50 border border-slate-200 text-slate-800 text-[11px] sm:text-xs font-bold rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer truncate"
          >
            <option value="THIS_MONTH">This Month</option>
            <option value="LAST_MONTH">Last Month</option>
            <option value="Q3">Quarter (3M)</option>
            <option value="ALL_TIME">Overall / All Time</option>
            {availableMonths.map(ym => (
              <option key={ym} value={`MONTH:${ym}`}>{formatMonthLabel(ym)}</option>
            ))}
          </select>

          <button
            onClick={loadData}
            title="Refresh Live Metrics"
            className="p-1.5 sm:p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 transition shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {actionNotice && (
        <div className="p-2.5 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-between shadow-xs animate-fadeIn">
          <span>{actionNotice}</span>
          <button onClick={() => setActionNotice(null)} className="text-emerald-700 hover:text-emerald-900 font-extrabold text-sm">✕</button>
        </div>
      )}

      {/* =========================================================================
          EXECUTIVE PROFIT ANALYSIS & GROWTH INTELLIGENCE SUITE (Light Pastel UI)
         ========================================================================= */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden p-3 sm:p-5 space-y-3">
        {/* Header Row + Basis & Full P&L Pills */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-orange-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <BarChart3 className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </div>
              <h2 className="font-black text-sm sm:text-base tracking-tight text-slate-900">Profit Analysis</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-slate-800 border border-orange-200/80 text-[10px] font-bold inline-flex items-center gap-1 shrink-0">
                <Calendar className="w-3 h-3 text-orange-600 shrink-0" />
                <span>{periodDisplayLabel}</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setProfitBasis('ACCRUAL')}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${profitBasis === 'ACCRUAL'
                  ? 'bg-orange-500 text-white font-black shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/70'
                  }`}
              >
                Billed P&amp;L
              </button>
              <button
                type="button"
                onClick={() => setProfitBasis('CASH')}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${profitBasis === 'CASH'
                  ? 'bg-orange-500 text-white font-black shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/70'
                  }`}
              >
                Cash Profit
              </button>
              <button
                type="button"
                onClick={() => { setActiveDrillDown('PROFIT_ANALYSIS'); setProfitModalTab('MONTHLY'); setDrillDownSearch(''); }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200/70 rounded-full text-[11px] font-black transition shrink-0 cursor-pointer"
              >
                Full P&amp;L ↗
              </button>
            </div>
          </div>

          {/* 1-Tap Period Filter Pills + Month Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="grid grid-cols-4 sm:flex sm:flex-wrap items-center gap-1.5 w-full sm:w-auto">
              {[
                { id: 'THIS_MONTH', label: 'This Month' },
                { id: 'LAST_MONTH', label: 'Last Month' },
                { id: 'Q3', label: 'Quarter' },
                { id: 'ALL_TIME', label: 'Overall' }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedTimeframe(tab.id)}
                  className={`px-1 sm:px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-bold transition text-center whitespace-nowrap cursor-pointer ${selectedTimeframe === tab.id
                    ? 'bg-orange-50 text-slate-950 font-black border border-orange-400 shadow-2xs'
                    : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 border border-slate-200/60'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={selectedTimeframe.startsWith('MONTH:') ? selectedTimeframe : ''}
              onChange={(e) => setSelectedTimeframe(e.target.value || 'THIS_MONTH')}
              aria-label="Inspect Specific Month Profit"
              className="w-full sm:w-auto bg-slate-100/80 border border-slate-200 text-slate-800 text-[11px] font-bold rounded-full px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-400 cursor-pointer"
            >
              <option value="">Jump to Month...</option>
              {availableMonths.map(ym => (
                <option key={ym} value={`MONTH:${ym}`}>{formatMonthLabel(ym)} Profit</option>
              ))}
            </select>
          </div>
        </div>

        {/* Hero Net Profit Box + Growth Cards */}
        <div className="space-y-2.5">
          <div
            onClick={() => { setActiveDrillDown('PROFIT_ANALYSIS'); setProfitModalTab('MONTHLY'); setDrillDownSearch(''); }}
            className="bg-gradient-to-br from-orange-50/85 via-amber-50/45 to-orange-50/60 border border-orange-200/80 rounded-2xl p-3 sm:p-4 cursor-pointer hover:border-orange-300 transition"
          >
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-700 block">
              {profitBasis === 'CASH' ? 'Net Cash Profit (Excl. GST)' : 'Net Operating Profit (Excl. GST)'}
            </span>
            <div className="flex items-center gap-2 flex-wrap mt-1">
              <span className={`text-2xl sm:text-3xl font-black font-mono tracking-tight ${profitSnapshot.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {profitSnapshot.netProfit < 0 ? '-' : ''}{formatINR(Math.abs(profitSnapshot.netProfit))}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${profitSnapshot.netMarginPct >= 20
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-orange-100 text-slate-900'
                }`}>
                Margin: {profitSnapshot.netMarginPct}%
              </span>
              <span className="text-[11px] text-slate-600 font-semibold">
                Cost Ratio: <strong className="text-slate-900 font-mono">{profitSnapshot.costRatioPct}%</strong>
              </span>
            </div>
          </div>

          {/* Growth Comparison Split Cards */}
          <div className="grid grid-cols-3 gap-2">
            <div className={`col-span-2 rounded-xl p-2.5 border ${profitDelta >= 0
              ? 'bg-emerald-50/70 border-emerald-200/80'
              : 'bg-rose-50/70 border-rose-200/80'
              }`}>
              <span className="block text-[9px] font-black uppercase tracking-wide text-slate-600 truncate">
                Profit Growth ({comparisonLabel})
              </span>
              <div className="flex items-center gap-1 mt-1 flex-wrap">
                {profitDelta >= 0 ? (
                  <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                )}
                <span className={`text-xs sm:text-sm font-black font-mono ${profitDelta >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {profitDelta >= 0 ? '+' : '-'}{formatINR(Math.abs(profitDelta))}
                </span>
                {profitGrowthPct !== null && (
                  <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${profitGrowthPct >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}>
                    {profitGrowthPct >= 0 ? '+' : ''}{profitGrowthPct}%
                  </span>
                )}
              </div>
            </div>

            <div className="col-span-1 rounded-xl p-2.5 bg-emerald-50/60 border border-emerald-200/70 text-right flex flex-col justify-between">
              <span className="block text-[9px] font-black uppercase tracking-wide text-slate-600 truncate">Rev Growth</span>
              <span className={`text-xs sm:text-sm font-black font-mono mt-1 block ${(revenueGrowthPct ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                {revenueGrowthPct === null ? (revenueDelta > 0 ? 'New' : '0%') : `${revenueGrowthPct >= 0 ? '+' : ''}${revenueGrowthPct}%`}
              </span>
            </div>
          </div>

          {/* 4-Card Pastel Profit Breakdown */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <div className="bg-blue-50/65 border border-blue-200/70 rounded-xl p-2.5 min-w-0">
              <span className="text-[10px] font-bold text-slate-700 block truncate">Net Revenue (Ex-GST)</span>
              <p className="text-sm sm:text-base font-black font-mono text-slate-900 mt-0.5 truncate">{formatINR(profitSnapshot.netRevenue)}</p>
              <span className="text-[9px] text-slate-600 truncate block mt-0.5">
                Billed: {formatINR(profitSnapshot.grossSales)} • GST: {formatINR(profitSnapshot.gstCollected)}
              </span>
            </div>

            <div className="bg-emerald-50/65 border border-emerald-200/70 rounded-xl p-2.5 min-w-0">
              <span className="text-[10px] font-bold text-slate-700 block truncate">Gross Profit</span>
              <p className={`text-sm sm:text-base font-black font-mono mt-0.5 truncate ${profitSnapshot.grossProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {profitSnapshot.grossProfit < 0 ? '-' : ''}{formatINR(Math.abs(profitSnapshot.grossProfit))}
              </p>
              <span className="text-[9px] text-emerald-700 font-bold truncate block mt-0.5">
                Gross Margin: {profitSnapshot.grossMarginPct}%
              </span>
            </div>

            <div className="bg-indigo-50/60 border border-indigo-200/70 rounded-xl p-2.5 min-w-0">
              <span className="text-[10px] font-bold text-slate-700 block truncate">Total Costs &amp; Expenses</span>
              <p className="text-sm sm:text-base font-black font-mono text-orange-500 mt-0.5 truncate">{formatINR(profitSnapshot.totalCosts)}</p>
              <span className="text-[9px] text-slate-600 truncate block mt-0.5">
                Direct: {formatINR(profitSnapshot.directTotal)} • Office: {formatINR(profitSnapshot.operatingExpenses)}
              </span>
            </div>

            <div className="bg-rose-50/65 border border-rose-200/70 rounded-xl p-2.5 min-w-0">
              <span className="text-[10px] font-bold text-slate-700 block truncate">Cash Collected Profit</span>
              <p className={`text-sm sm:text-base font-black font-mono mt-0.5 truncate ${profitSnapshot.realizedCashProfit >= 0 ? 'text-sky-700' : 'text-rose-600'}`}>
                {profitSnapshot.realizedCashProfit < 0 ? '-' : ''}{formatINR(Math.abs(profitSnapshot.realizedCashProfit))}
              </p>
              <span className="text-[9px] text-slate-600 truncate block mt-0.5">
                Pending Due: {formatINR(profitSnapshot.pendingReceivables)}
              </span>
            </div>
          </div>

          {/* Profit vs. Cost Allocation Card */}
          {(() => {
            const denom = Math.max(1, profitSnapshot.grossSales, profitSnapshot.totalCosts + profitSnapshot.gstCollected);
            const profitShare = Math.max(0, Math.round((profitSnapshot.netProfit / denom) * 100));
            const directShare = Math.max(0, Math.round((profitSnapshot.directTotal / denom) * 100));
            const officeShare = Math.max(0, Math.round((profitSnapshot.operatingExpenses / denom) * 100));
            const gstShare = Math.max(0, Math.round((profitSnapshot.gstCollected / denom) * 100));
            return (
              <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-2.5 sm:p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="font-black text-slate-900">Profit vs. Cost Allocation</span>
                  <span className="text-slate-500 font-mono font-semibold">
                    {profitSnapshot.invoiceCount} Invoices • {profitSnapshot.expenseCount} Cost Entries
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden flex">
                  {profitShare > 0 && <div className="bg-emerald-500 h-full" style={{ width: `${profitShare}%` }} title={`Net Profit: ${profitShare}%`} />}
                  {directShare > 0 && <div className="bg-indigo-500 h-full" style={{ width: `${directShare}%` }} title={`Direct & Vendor: ${directShare}%`} />}
                  {officeShare > 0 && <div className="bg-orange-500 h-full" style={{ width: `${officeShare}%` }} title={`Office & Payroll: ${officeShare}%`} />}
                  {gstShare > 0 && <div className="bg-slate-400 h-full" style={{ width: `${gstShare}%` }} title={`GST Reserve: ${gstShare}%`} />}
                </div>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-700 font-medium">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" /> Net Profit ({profitShare}%)</span>
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" /> Direct/Vendor ({directShare}%)</span>
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" /> Office/Payroll ({officeShare}%)</span>
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" /> GST ({gstShare}%)</span>
                </div>
              </div>
            );
          })()}

          {/* Interactive 6-Month Profit & Growth Trend Card */}
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-2.5 sm:p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[10px]">
              <span className="font-black text-slate-900 uppercase tracking-wider">6-Month Profit &amp; Growth</span>
              <span className="text-slate-500 text-[9px] font-medium">Tap any month to inspect</span>
            </div>

            <div className="grid grid-cols-6 gap-1.5 items-end h-20 pt-2">
              {monthlyTrendSeries.map(m => {
                const isSelected = activeTrendMonth.ym === m.ym;
                const revH = m.netRevenue > 0 ? Math.max(10, Math.round((m.netRevenue / trendScaleMax) * 100)) : 4;
                const costH = m.totalCosts > 0 ? Math.max(10, Math.round((m.totalCosts / trendScaleMax) * 100)) : 4;
                const profH = m.netProfit !== 0 ? Math.max(12, Math.round((Math.abs(m.netProfit) / trendScaleMax) * 100)) : 4;
                return (
                  <button
                    key={m.ym}
                    type="button"
                    onClick={() => setSelectedChartMonth(m.ym)}
                    className={`flex flex-col items-center gap-1 p-1 rounded-lg transition cursor-pointer ${isSelected ? 'bg-white shadow-2xs ring-1 ring-orange-400' : 'hover:bg-white/70'}`}
                  >
                    <div className="w-full h-12 flex items-end justify-center gap-0.5">
                      <div className="w-1.5 sm:w-2 rounded-t bg-sky-500" style={{ height: `${revH}%` }} />
                      <div className="w-1.5 sm:w-2 rounded-t bg-orange-400" style={{ height: `${costH}%` }} />
                      <div className={`w-1.5 sm:w-2 rounded-t ${m.netProfit >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ height: `${profH}%` }} />
                    </div>
                    <span className={`text-[9px] font-bold ${isSelected ? 'text-slate-900 font-black' : 'text-slate-500'}`}>
                      {m.shortLabel.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Month Trend Readout */}
            <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[10px]">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-slate-900">{activeTrendMonth.fullLabel}:</span>
                <span className="text-sky-700 font-bold font-mono">Rev {formatINR(activeTrendMonth.netRevenue)}</span>
                <span className="text-slate-300">•</span>
                <span className="text-orange-600 font-bold font-mono">Cost {formatINR(activeTrendMonth.totalCosts)}</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono">
                <span className={`font-black ${activeTrendMonth.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                  Profit {activeTrendMonth.netProfit < 0 ? '-' : ''}{formatINR(Math.abs(activeTrendMonth.netProfit))}
                </span>
                {activeTrendMonth.momGrowthPct !== null && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-black ${activeTrendMonth.momGrowthPct >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}>
                    {activeTrendMonth.momGrowthPct >= 0 ? '+' : ''}{activeTrendMonth.momGrowthPct}% MoM
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TOP 5 CORE ACCOUNTS & PERFORMANCE KPI CARDS (Appears Immediately) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3.5">
        {/* KPI 1: Total Contract Value */}
        <div
          onClick={() => { setActiveDrillDown('CONTRACT_VALUE'); setDrillDownSearch(''); }}
          className="bg-white p-2.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-blue-400 cursor-pointer transition-all group min-w-0"
        >
          <div className="flex items-center justify-between gap-1 text-slate-500 text-[10px] sm:text-xs font-bold">
            <span className="group-hover:text-blue-600 transition-colors truncate">Order Value</span>
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Layers className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-base sm:text-xl font-black text-slate-900 mt-1 truncate">{formatINR(metrics?.totalContractValue)}</p>
          <div className="text-[9px] sm:text-[10px] text-blue-600 font-semibold truncate mt-0.5">
            {metrics?.totalActiveProjects || 0} Projects • {metrics?.totalActiveRetainers || 0} Retainers
          </div>
        </div>

        {/* KPI 2: This Month Sales */}
        <div
          onClick={() => { setActiveDrillDown('THIS_MONTH_SALES'); setDrillDownSearch(''); }}
          className="bg-white p-2.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-emerald-400 cursor-pointer transition-all group min-w-0"
        >
          <div className="flex items-center justify-between gap-1 text-slate-500 text-[10px] sm:text-xs font-bold">
            <span className="group-hover:text-emerald-600 transition-colors truncate">Month Sales</span>
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-base sm:text-xl font-black text-emerald-600 mt-1 truncate">{formatINR(metrics?.thisMonthSales)}</p>
          <div className="text-[9px] sm:text-[10px] text-slate-500 truncate mt-0.5">
            Recognized revenue
          </div>
        </div>

        {/* KPI 3: Total Expenses */}
        <div
          onClick={() => { setActiveDrillDown('TOTAL_EXPENSES'); setExpenseFilter('ALL'); setDrillDownSearch(''); }}
          className="bg-white p-2.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-amber-400 cursor-pointer transition-all group min-w-0"
        >
          <div className="flex items-center justify-between gap-1 text-slate-500 text-[10px] sm:text-xs font-bold">
            <span className="group-hover:text-amber-600 transition-colors truncate">Total Expenses</span>
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Receipt className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-base sm:text-xl font-black text-slate-900 mt-1 truncate">{formatINR(metrics?.totalExpenses)}</p>
          <div className="text-[9px] sm:text-[10px] text-slate-500 truncate mt-0.5">
            Office: {formatINR(metrics?.officeExpensesTotal)} • Direct: {formatINR(metrics?.techPurchasesTotal)}
          </div>
        </div>

        {/* KPI 4: Vendor & Creator Payables */}
        <div
          onClick={() => { setActiveDrillDown('VENDOR_PAYABLES'); setDrillDownSearch(''); }}
          className="bg-white p-2.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-rose-400 cursor-pointer transition-all group min-w-0"
        >
          <div className="flex items-center justify-between gap-1 text-slate-500 text-[10px] sm:text-xs font-bold">
            <span className="group-hover:text-rose-600 transition-colors truncate">Payables Due</span>
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <Truck className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-base sm:text-xl font-black text-rose-600 mt-1 truncate">{formatINR(metrics?.vendorAndInfluencerPayables)}</p>
          <div className="text-[9px] sm:text-[10px] text-rose-600 font-semibold truncate mt-0.5">
            {metrics?.vendorPayablesCount || 0} pending dues ↗
          </div>
        </div>

        {/* KPI 5: Client Receivables */}
        <div
          onClick={() => { setActiveDrillDown('RECEIVABLES'); setDrillDownSearch(''); }}
          className="bg-white p-2.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-purple-400 cursor-pointer transition-all group min-w-0 col-span-2 sm:col-span-1"
        >
          <div className="flex items-center justify-between gap-1 text-slate-500 text-[10px] sm:text-xs font-bold">
            <span className="group-hover:text-purple-600 transition-colors truncate">Client Balance Due</span>
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-base sm:text-xl font-black text-purple-700 mt-1 truncate">{formatINR(metrics?.clientBalanceToBePaid)}</p>
          <div className="text-[9px] sm:text-[10px] text-slate-500 truncate mt-0.5">
            Invoiced: {formatINR(metrics?.clientInvoicesTotal)} • Paid: {formatINR(metrics?.clientCollectedTotal)}
          </div>
        </div>
      </div>

      {/* COLLECTION FORECASTS & PERFORMANCE METRICS (Interactive Buttons) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3.5">
        <button
          type="button"
          onClick={() => { setIncludeOverdueInToday(false); setActiveDrillDown('DUE_TODAY'); setDrillDownSearch(''); }}
          className="text-left bg-gradient-to-br from-amber-500/10 via-white to-amber-500/5 p-2.5 sm:p-4 rounded-xl border border-amber-200 shadow-xs hover:shadow-md hover:border-amber-400 cursor-pointer transition-all group min-w-0"
        >
          <div className="flex items-center justify-between gap-1 text-slate-600 text-[10px] sm:text-xs font-bold">
            <span className="truncate group-hover:text-amber-800 transition-colors">Due Today</span>
            <Calendar className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          </div>
          <p className="text-base sm:text-xl font-black text-amber-800 mt-1 font-mono truncate">{formatINR(dueTodayTotal)}</p>
          <div className="text-[9px] sm:text-[10px] text-amber-700 font-semibold truncate mt-0.5">
            {dueTodayExactItems.length} due{dueTodayExactItems.length === 1 ? '' : 's'}{overdueDueItems.length > 0 ? ` • ${overdueDueItems.length} overdue` : ''} ↗
          </div>
        </button>

        <button
          type="button"
          onClick={() => { setActiveDrillDown('DUE_THIS_MONTH'); setDrillDownSearch(''); }}
          className="text-left bg-gradient-to-br from-blue-500/10 via-white to-indigo-500/5 p-2.5 sm:p-4 rounded-xl border border-blue-200 shadow-xs hover:shadow-md hover:border-blue-400 cursor-pointer transition-all group min-w-0"
        >
          <div className="flex items-center justify-between gap-1 text-slate-600 text-[10px] sm:text-xs font-bold">
            <span className="truncate group-hover:text-blue-800 transition-colors">Due This Month</span>
            <Clock className="w-3.5 h-3.5 text-blue-700 shrink-0" />
          </div>
          <p className="text-base sm:text-xl font-black text-blue-800 mt-1 font-mono truncate">{formatINR(dueThisMonthTotal)}</p>
          <div className="text-[9px] sm:text-[10px] text-blue-700 font-semibold truncate mt-0.5">
            {dueThisMonthItems.length} scheduled {dueThisMonthItems.length === 1 ? 'due' : 'dues'} ↗
          </div>
        </button>

        <button
          type="button"
          onClick={() => { setActiveDrillDown('DUE_NEXT_MONTH'); setDrillDownSearch(''); }}
          className="text-left bg-gradient-to-br from-purple-500/10 via-white to-purple-500/5 p-2.5 sm:p-4 rounded-xl border border-purple-200 shadow-xs hover:shadow-md hover:border-purple-400 cursor-pointer transition-all group min-w-0"
        >
          <div className="flex items-center justify-between gap-1 text-slate-600 text-[10px] sm:text-xs font-bold">
            <span className="truncate group-hover:text-purple-800 transition-colors">Due Next Month</span>
            <TrendingUp className="w-3.5 h-3.5 text-purple-700 shrink-0" />
          </div>
          <p className="text-base sm:text-xl font-black text-purple-800 mt-1 font-mono truncate">{formatINR(dueNextMonthTotal)}</p>
          <div className="text-[9px] sm:text-[10px] text-purple-700 font-semibold truncate mt-0.5">
            {dueNextMonthItems.length} upcoming {dueNextMonthItems.length === 1 ? 'due' : 'dues'} ↗
          </div>
        </button>

        <button
          type="button"
          onClick={() => { setClosedPaidScope('MONTH'); setActiveDrillDown('CLOSED_PAID'); setDrillDownSearch(''); }}
          className="text-left bg-gradient-to-br from-emerald-500/10 via-white to-emerald-500/5 p-2.5 sm:p-4 rounded-xl border border-emerald-200 shadow-xs hover:shadow-md hover:border-emerald-400 cursor-pointer transition-all group min-w-0"
        >
          <div className="flex items-center justify-between gap-1 text-slate-600 text-[10px] sm:text-xs font-bold">
            <span className="truncate group-hover:text-emerald-800 transition-colors">Closed Paid</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          </div>
          <p className="text-base sm:text-xl font-black text-emerald-700 mt-1 font-mono truncate">{formatINR(closedPaidMonthTotal)}</p>
          <div className="text-[9px] sm:text-[10px] text-emerald-700 font-semibold truncate mt-0.5">
            {closedPaidMonthInvoices.length} settled{allSettledInvoices.length > closedPaidMonthInvoices.length ? ` (${allSettledInvoices.length} all)` : ''} ↗
          </div>
        </button>

        <button
          type="button"
          onClick={() => { setActiveDrillDown('GST_PAYABLE'); setDrillDownSearch(''); }}
          className="text-left bg-gradient-to-br from-indigo-500/10 via-white to-indigo-500/5 p-2.5 sm:p-4 rounded-xl border border-indigo-200 shadow-xs hover:shadow-md hover:border-indigo-400 cursor-pointer transition-all group min-w-0 col-span-2 sm:col-span-1"
        >
          <div className="flex items-center justify-between gap-1 text-slate-600 text-[10px] sm:text-xs font-bold">
            <span className="truncate group-hover:text-indigo-900 transition-colors">GST Payable</span>
            <Landmark className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
          </div>
          <p className="text-base sm:text-xl font-black text-indigo-900 mt-1 font-mono truncate">{formatINR(metrics?.gstPayableThisMonth || metrics?.totalCollectedTaxLiability)}</p>
          <div className="text-[9px] sm:text-[10px] text-indigo-700 font-semibold truncate mt-0.5">Tax ledger ↗</div>
        </button>
      </div>

      {/* Compact Quick-Start Bar for New Workspaces (Shown below main Accounts & Performance KPIs) */}
      {projects.length === 0 && invoices.length === 0 && (
        <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-2.5 sm:p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-bold text-slate-800 truncate">Quick Setup for {activeOrganization?.name || 'Workspace'}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Link href="/services" className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] rounded-lg">+ Services</Link>
            <Link href="/staff" className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] rounded-lg">+ Staff</Link>
          </div>
        </div>
      )}

      {/* UPCOMING DUES & HOLDS ACTION CENTER */}
      <div className="bg-white p-3 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <h3 className="font-black text-xs sm:text-sm text-slate-900 tracking-tight truncate">
              Upcoming Dues &amp; Holds
            </h3>
          </div>
          <Link
            href="/billing"
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] sm:text-xs font-bold rounded-lg transition flex items-center gap-1 shrink-0 whitespace-nowrap"
          >
            <span>Billing</span>
            <ChevronRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card A: Payments Due in 2 Days */}
          <div className="p-3.5 sm:p-4 rounded-xl border border-amber-200 bg-amber-50/30 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-200/60">
                <span className="font-bold text-amber-900 text-xs flex items-center gap-1.5 min-w-0">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="leading-snug">Upcoming Dues in 2 Days ({twoDayUpcomingItems.length})</span>
                </span>
                <span className="font-mono font-black text-amber-900 text-sm shrink-0">
                  {formatINR(twoDayUpcomingTotal)}
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {twoDayUpcomingItems.length > 0 ? (
                  twoDayUpcomingItems.map((item) => (
                    <div key={item.id} className="p-3 bg-white rounded-lg border border-amber-200 shadow-xs flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-bold text-slate-900 text-xs block truncate">{item.clientName}</span>
                        <span className="text-[11px] text-blue-700 font-semibold block truncate">{item.projectName}</span>
                        <span className="text-[10px] text-slate-500 font-mono">Due: {item.dueDate} • {item.invNum}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono font-black text-slate-900 text-xs block">{formatINR(item.installmentAmount)}</span>
                        <a
                          href={get2DayReminderWhatsAppUrl({
                            id: item.id,
                            clientName: item.clientName,
                            clientPhone: item.clientPhone,
                            projectTitle: item.projectName,
                            amount: item.installmentAmount,
                            dueDate: item.dueDate
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-lg text-[10px] inline-flex items-center gap-1 shadow-xs transition"
                        >
                          <Bell className="w-3 h-3" />
                          Send 2-Day Reminder (WA)
                        </a>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-3 bg-white rounded-lg border border-slate-200 text-center text-xs text-slate-500">
                    No scheduled dues maturing in 2 days.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Card B: Overdue Accounts & Service Hold (On Hold) Queue */}
          <div className="p-3.5 sm:p-4 rounded-xl border border-rose-200 bg-rose-50/30 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-rose-200/60">
                <span className="font-bold text-rose-900 text-xs flex items-center gap-1.5 min-w-0">
                  <PauseCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="leading-snug">Overdue Accounts &amp; On-Hold Queue</span>
                </span>
                <span className="font-mono font-black text-rose-700 text-xs sm:text-sm shrink-0 whitespace-nowrap">
                  {overdueHoldInvoices.length} {overdueHoldInvoices.length === 1 ? 'Account' : 'Accounts'}
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {overdueHoldInvoices.length === 0 ? (
                  <div className="p-3 bg-white rounded-lg border border-slate-200 text-center text-xs text-slate-500">
                    No overdue client accounts. All scheduled client services active.
                  </div>
                ) : (
                  overdueHoldInvoices.map(inv => (
                    <div key={inv.id} className="p-3 bg-white rounded-lg border border-rose-200 shadow-xs flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-900 text-xs">{inv.clientName}</span>
                          {inv.delayReason === 'OUR_MISTAKE_PROJECT_DELAY' && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-300">
                              ⚠️ Work Delay (Our Mistake)
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-600 block truncate">{inv.projectTitle || inv.invoiceNumber}</span>
                        <span className="text-[10px] text-rose-600 font-mono font-semibold">Overdue since {inv.dueDate}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono font-black text-rose-600 text-xs block">
                          {formatINR(inv.balanceDue !== undefined ? inv.balanceDue : inv.totalAmount)}
                        </span>
                        <a
                          href={getOnHoldWhatsAppUrl(inv)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-[10px] inline-flex items-center gap-1 shadow-xs transition"
                        >
                          <PauseCircle className="w-3 h-3" />
                          Send On Hold Notice (WA)
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          MODULE 5: FIXED COMMITMENTS, RUNWAY & SALES TO TALLY COMMAND CENTER
         ========================================================================= */}
      {isLowRunway && (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-rose-900 shadow-sm animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-black text-sm">Low Operating Liquidity Alert: Cash Runway is {runwayMonths} Months</h4>
              <p className="text-xs text-rose-700 mt-0.5">
                Monthly fixed obligations require {formatINR(totalFixedMonthlyCommitments)}. Accelerate client milestone receivables to avoid operating cash strain.
              </p>
            </div>
          </div>
          <Link
            href="/billing"
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shrink-0 text-center"
          >
            Collect Invoices →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Monthly Fixed Commitments */}
        <div
          onClick={() => { setActiveDrillDown('FIXED_LIABILITIES'); setDrillDownSearch(''); }}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-amber-400 cursor-pointer transition-all duration-200 group relative"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider group-hover:text-amber-700 transition-colors">Fixed Monthly Liabilities</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold group-hover:scale-110 transition-transform">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 font-mono">
            {formatINR(totalFixedMonthlyCommitments)}
            <span className="text-xs font-normal text-slate-400 font-sans"> / mo</span>
          </div>
          <div className="mt-3 space-y-1.5 text-[11px] text-slate-600 font-medium">
            <div className="flex justify-between">
              <span>Core Staff Salaries ({staff.length} team):</span>
              <span className="font-bold text-slate-900 font-mono">{formatINR(staffPayroll)}</span>
            </div>
            <div className="flex justify-between">
              <span>Office Lease Rent:</span>
              <span className="font-bold text-slate-900 font-mono">{formatINR(rentMonthly)}</span>
            </div>
            <div className="flex justify-between">
              <span>Software, Tools & Subscriptions:</span>
              <span className="font-bold text-slate-900 font-mono">{formatINR(cloudHostingMonthly)}</span>
            </div>
            <div className="flex justify-between">
              <span>Electricity EB & Maintenance:</span>
              <span className="font-bold text-slate-900 font-mono">{formatINR(utilitiesMonthly)}</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-amber-700 font-bold">
            <span>View Itemized Obligations</span>
            <span>Breakdown ↗</span>
          </div>
        </div>

        {/* Card 2: Cash Runway & Operating Liquidity */}
        <div
          onClick={() => { setActiveDrillDown('CASH_RUNWAY'); setDrillDownSearch(''); }}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-emerald-400 cursor-pointer transition-all duration-200 group relative"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider group-hover:text-emerald-700 transition-colors">Operating Cash Runway</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold group-hover:scale-110 transition-transform ${Number(runwayMonths) >= 3.0 ? 'bg-emerald-50 text-emerald-600' : Number(runwayMonths) >= 2.0 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
              }`}>
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-black font-mono ${Number(runwayMonths) >= 3.0 ? 'text-emerald-600' : Number(runwayMonths) >= 2.0 ? 'text-amber-600' : 'text-rose-600'
              }`}>
              {runwayMonths}
            </span>
            <span className="text-xs font-bold text-slate-500 uppercase">Months Runway</span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${Number(runwayMonths) >= 3.0 ? 'bg-emerald-500' : Number(runwayMonths) >= 2.0 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
              style={{ width: `${Math.min(100, (Number(runwayMonths) / 6) * 100)}%` }}
            />
          </div>

          <div className="mt-3 text-[11px] text-slate-500 space-y-1">
            <div className="flex justify-between">
              <span>Liquid Cash in Hand & Bank:</span>
              <strong className="text-slate-800 font-mono">{formatINR(liquidReserves)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Monthly Burn Rate:</span>
              <span className="font-bold text-slate-700 font-mono">{formatINR(totalFixedMonthlyCommitments)}</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-emerald-700 font-bold">
            <span>View Bank & Reserve Ledger</span>
            <span>Ledger ↗</span>
          </div>
        </div>

        {/* Card 3: Sales Target Shortfall ("Sales to Tally") */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sales to Tally Overheads</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${isSurplus ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'
              }`}>
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            {isSurplus ? (
              <div className="text-2xl font-black text-emerald-600 font-mono">
                +{formatINR(salesTallyDiff)}
                <span className="block text-[11px] font-bold text-emerald-700">Net Surplus Achieved (Target Margin: 25%)</span>
              </div>
            ) : (
              <div className="text-2xl font-black text-orange-600 font-mono">
                {formatINR(Math.abs(salesTallyDiff))}
                <span className="block text-[11px] font-bold text-orange-700">Shortfall to Tally (Target Margin: 25%)</span>
              </div>
            )}
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${isSurplus ? 'bg-emerald-500' : 'bg-orange-500'}`}
              style={{ width: `${salesProgressPercent}%` }}
            />
          </div>

          <div className="mt-3 text-[11px] text-slate-500 space-y-1">
            <div className="flex justify-between">
              <span>Target Sales Required:</span>
              <strong className="text-slate-800 font-mono">{formatINR(breakEvenSales)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Achieved Sales This Month:</span>
              <strong className="text-slate-800 font-mono">{formatINR(currentSales)}</strong>
            </div>
            <div className="flex justify-between font-bold text-slate-700">
              <span>P&L Progress:</span>
              <span className={isSurplus ? 'text-emerald-700' : 'text-orange-700'}>{salesProgressPercent}% of target</span>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          GST STATUTORY COMPLIANCE BANNER
         ========================================================================= */}
      <div className="bg-gradient-to-br from-purple-50 via-white to-indigo-50/50 p-4 rounded-xl border border-purple-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-sm text-slate-900 tracking-tight">
                  Total Collected Tax Liability Payable (GST 18%)
                </h3>
                <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-purple-300">
                  Statutory Compliance
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time statutory GST tax liability collected across client service invoices & recurring packages.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="text-right">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">Total Billed Tax</span>
              <span className="font-bold text-slate-700 text-xs">
                {formatINR((metrics?.clientInvoicesTotal || 0) * 0.18)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">Pending Collection</span>
              <span className="font-bold text-amber-700 text-xs">
                {formatINR((metrics?.clientBalanceToBePaid || 0) * 0.18)}
              </span>
            </div>
            <div className="text-right pl-4 border-l border-purple-200">
              <span className="text-[10px] text-purple-700 uppercase font-bold block">Tax Liability Payable</span>
              <span className="font-extrabold text-purple-700 text-sm">
                {formatINR(metrics?.totalCollectedTaxLiability || 0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          DYNAMIC INDUSTRY SERVICE OFFERINGS & CAPABILITIES
         ========================================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {catalogServices.length > 0 ? (
          catalogServices.slice(0, 4).map((svc, idx) => {
            const colors = [
              { bg: 'bg-blue-50', text: 'text-blue-600', badge: 'bg-blue-100 text-blue-800', hover: 'hover:border-blue-400' },
              { bg: 'bg-emerald-50', text: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-800', hover: 'hover:border-emerald-400' },
              { bg: 'bg-purple-50', text: 'text-purple-600', badge: 'bg-purple-100 text-purple-800', hover: 'hover:border-purple-400' },
              { bg: 'bg-orange-50', text: 'text-orange-600', badge: 'bg-orange-100 text-orange-800', hover: 'hover:border-orange-400' }
            ];
            const theme = colors[idx % colors.length];
            const matchingProjects = projects.filter(p =>
              p.title.toLowerCase().includes(svc.name.toLowerCase()) ||
              (p as any).serviceType === svc.id ||
              (p.category && p.category.toLowerCase().includes(svc.name.toLowerCase()))
            );
            const startingPrice = svc.startingPriceAt || svc.basePrice || 0;

            return (
              <div key={svc.id} className={`bg-white p-4 rounded-xl border border-slate-200 shadow-sm ${theme.hover} transition`}>
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-9 h-9 rounded-lg ${theme.bg} ${theme.text} flex items-center justify-center`}>
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${theme.badge}`}>
                    {svc.category || 'Service'}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 truncate" title={svc.name}>{svc.name}</h4>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                  {svc.description || (startingPrice > 0 ? `Starting from ₹${startingPrice.toLocaleString('en-IN')}` : 'Verified business catalogue service offering.')}
                </p>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-500">Active Bookings</span>
                  <span className="text-slate-900 font-bold">{matchingProjects.length} Active</span>
                </div>
              </div>
            );
          })
        ) : activeOrganization?.category === 'SALONSPA' ? (
          <>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-pink-400 transition">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-pink-50 text-pink-600 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-pink-100 text-pink-800 rounded">Hair & Styling</span>
              </div>
              <h4 className="font-bold text-sm text-slate-900">Hair Care & Styling</h4>
              <p className="text-[11px] text-slate-500 mt-1">Hair cut, hair spa, coloring, keratin treatment & styling</p>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500">Active Bookings</span>
                <span className="text-slate-900 font-bold">{projects.filter(p => p.title.toLowerCase().includes('hair')).length} Active</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-emerald-400 transition">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">Facial & Skin</span>
              </div>
              <h4 className="font-bold text-sm text-slate-900">Skin & Facial Therapy</h4>
              <p className="text-[11px] text-slate-500 mt-1">Organic glow facials, anti-aging therapies & skin rejuvenation</p>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500">Active Bookings</span>
                <span className="text-slate-900 font-bold">{projects.filter(p => p.title.toLowerCase().includes('facial') || p.title.toLowerCase().includes('skin')).length} Active</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-purple-400 transition">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-purple-100 text-purple-800 rounded">Spa & Wellness</span>
              </div>
              <h4 className="font-bold text-sm text-slate-900">Ayurvedic & Body Spa</h4>
              <p className="text-[11px] text-slate-500 mt-1">Deep tissue massage, aroma relaxation & herbal detoxification</p>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500">Active Bookings</span>
                <span className="text-slate-900 font-bold">{projects.filter(p => p.title.toLowerCase().includes('spa') || p.title.toLowerCase().includes('massage')).length} Active</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-amber-400 transition">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded">Custom Service</span>
              </div>
              <h4 className="font-bold text-sm text-slate-900">Add Service Offering</h4>
              <p className="text-[11px] text-slate-500 mt-1">Add custom salon & wellness services to your active catalog</p>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                <Link href="/services" className="text-amber-700 hover:text-amber-800 font-bold text-xs flex items-center gap-1">
                  <span>Manage Catalogues</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </>
        ) : activeOrganization?.id === 'org-nearlook-01' ? (
          <>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-blue-400 transition">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Laptop className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded">Enterprise</span>
              </div>
              <h4 className="font-bold text-sm text-slate-900">Software Development</h4>
              <p className="text-[11px] text-slate-500 mt-1">Custom SaaS, Microservices, API Integrations & Backend Engines</p>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500">Active Contracts</span>
                <span className="text-slate-900 font-bold">{projects.filter(p => p.title.toLowerCase().includes('saas') || p.title.toLowerCase().includes('platform')).length} Projects</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-emerald-400 transition">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Globe className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">Full Stack</span>
              </div>
              <h4 className="font-bold text-sm text-slate-900">Web Development</h4>
              <p className="text-[11px] text-slate-500 mt-1">Next.js 14, React, Headless Shopify, Tailwind & Web Portals</p>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500">Active Portals</span>
                <span className="text-slate-900 font-bold">{projects.filter(p => p.title.toLowerCase().includes('web') || p.title.toLowerCase().includes('portal') || p.title.toLowerCase().includes('alpha')).length} Live</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-purple-400 transition">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-purple-100 text-purple-800 rounded">AI Workflows</span>
              </div>
              <h4 className="font-bold text-sm text-slate-900">AI Automation</h4>
              <p className="text-[11px] text-slate-500 mt-1">Autonomous Agents, LLM RAG Pipelines, Voice & Chatbot Integrations</p>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500">Active Workflows</span>
                <span className="text-purple-700 font-bold">{projects.filter(p => p.title.toLowerCase().includes('ai') || p.title.toLowerCase().includes('automation')).length} Active</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-orange-400 transition">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                  <Share2 className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-orange-100 text-orange-800 rounded">Growth & Reach</span>
              </div>
              <h4 className="font-bold text-sm text-slate-900">Social Media Marketing</h4>
              <p className="text-[11px] text-slate-500 mt-1">Viral Video Production, Meta Ads, LinkedIn Personal Branding & Influencers</p>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500">Active Campaigns</span>
                <span className="text-orange-700 font-bold">{projects.filter(p => p.title.toLowerCase().includes('social') || p.title.toLowerCase().includes('marketing')).length} Active</span>
              </div>
            </div>
          </>
        ) : (
          <div className="col-span-full bg-white p-6 rounded-2xl border border-dashed border-slate-300 text-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <Layers className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-slate-800">Fresh Workspace Initialized</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Configure your service offerings and starting prices in the Service Catalog to monitor real-time bookings and performance.
            </p>
            <div className="pt-2">
              <Link href="/services" className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold text-xs shadow-sm transition">
                <Plus className="w-4 h-4" />
                <span>+ Add Services to Catalogue</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          CLIENT INVOICES & BALANCE TO BE PAID (LEDGER TABLE)
         ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center space-x-2">
              <Receipt className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-bold text-slate-900">Client Invoices & Receivables Status</h2>
              <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                Balance to be Paid: {formatINR(metrics?.clientBalanceToBePaid)}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Track client invoices, collected amounts, balance dues, and real-time payment reconciliations.
            </p>
          </div>
          <Link
            href="/quotations"
            className="text-xs text-amber-600 hover:text-amber-700 font-bold flex items-center"
          >
            <span>Create New Invoice / Quotation</span>
            <ChevronRight className="w-4 h-4 ml-0.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Client Name</th>
                <th className="py-3 px-4">Service Domain</th>
                <th className="py-3 px-4 text-right">Invoice Amount</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Balance Due</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-400">
                    No client invoices found.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => {
                  const isPaid = inv.status === 'PAID';
                  const balance = isPaid ? 0 : inv.totalAmount;
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 font-mono font-bold text-slate-800">{inv.invoiceNumber || inv.id}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{inv.clientName}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-medium text-slate-700">
                          {inv.type ? inv.type.replace(/_/g, ' ') : 'Development Retainer'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-slate-900">
                        {formatINR(inv.totalAmount)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${isPaid
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                          }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-rose-600">
                        {formatINR(balance)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditInvoice(inv)}
                            className="p-1.5 text-amber-600 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition"
                            title="Edit Invoice"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setInspectInvoice(inv)}
                            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                            title="View Invoice Details & Splits"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {!isPaid ? (
                            <button
                              onClick={() => handleMarkInvoicePaid(inv.id)}
                              className="px-2.5 py-1 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition text-[11px]"
                            >
                              Mark Paid
                            </button>
                          ) : (
                            <span className="text-[11px] text-emerald-600 font-bold px-1.5">Settled ✓</span>
                          )}
                          <button
                            onClick={() => setConfirmDeleteInv(inv)}
                            className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Delete Invoice to Recycle Bin"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =========================================================================
          MODULE 5: AGGREGATE PAYABLES FEED (Vendors, Influencers & Payroll Dues)
         ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center space-x-2">
              <Truck className="w-5 h-5 text-rose-600" />
              <h2 className="text-base font-bold text-slate-900">Aggregate Payables & Outflow Feed</h2>
              <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                Total Liabilities: {formatINR(
                  vendors.reduce((s, v) => s + (v.balanceDue || 0), 0) +
                  staff.filter(s => s.isSalaryOverdue).reduce((s, st) => s + (st.monthlySalary || 0), 0)
                )}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Live consolidated queue of all vendor balances, supplier dues, operational bills, and staff payroll liabilities.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/vendors"
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center"
            >
              <span>Vendors</span>
              <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </Link>
            <Link
              href="/staff"
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center"
            >
              <span>Payroll</span>
              <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Payee / Creditor</th>
                <th className="py-3 px-4">Payable Type</th>
                <th className="py-3 px-4">Service Category</th>
                <th className="py-3 px-4 text-right">Total Obligation</th>
                <th className="py-3 px-4 text-right">Paid to Date</th>
                <th className="py-3 px-4 text-right">Balance Due</th>
                <th className="py-3 px-4 text-center">Due Timeline</th>
                <th className="py-3 px-4 text-right">Settlement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {vendors.length === 0 && staff.filter(s => s.isSalaryOverdue).length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-slate-400">
                    No active vendor or payroll payables due. Operating obligations clear.
                  </td>
                </tr>
              ) : (
                <>
                  {/* Overdue Staff Payroll */}
                  {staff.filter(s => s.isSalaryOverdue).map((st) => (
                    <tr key={`staff-${st.id}`} className="hover:bg-rose-50/40 bg-rose-50/20 transition">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {st.name}
                        <span className="ml-2 text-[10px] bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded font-bold">
                          Staff Member
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                          PAYROLL
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                        {st.team.replace(/_/g, ' ')} Base Salary
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 font-mono">
                        {formatINR(st.monthlySalary)}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-400 font-bold font-mono">
                        ₹0
                      </td>
                      <td className="py-3 px-4 text-right font-black text-rose-600 font-mono">
                        {formatINR(st.monthlySalary)}
                      </td>
                      <td className="py-3 px-4 text-center text-rose-600 font-bold text-[11px]">
                        Overdue Salary
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href="/staff"
                          className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg transition text-[11px]"
                        >
                          Process Slip
                        </Link>
                      </td>
                    </tr>
                  ))}

                  {/* Vendor Payables */}
                  {vendors.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {v.companyName}
                        {v.followerCount && (
                          <span className="ml-2 text-[10px] bg-purple-100 text-purple-800 px-1.5 py-0.2 rounded font-normal">
                            {v.followerCount} Followers
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${v.vendorType === 'INFLUENCER'
                          ? 'bg-purple-100 text-purple-800'
                          : v.vendorType === 'FREELANCER'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-800'
                          }`}>
                          {v.vendorType || 'VENDOR'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                        {v.serviceCategory.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 font-mono">
                        {formatINR(v.totalPayable)}
                      </td>
                      <td className="py-3 px-4 text-right text-emerald-600 font-bold font-mono">
                        {formatINR(v.advancePaid)}
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-rose-600 font-mono">
                        {formatINR(v.balanceDue)}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-500 font-mono text-[11px]">
                        {v.dueDate || 'Immediate'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href="/vendors"
                          className="px-2.5 py-1 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition text-[11px]"
                        >
                          Settle Dues
                        </Link>
                      </td>
                    </tr>
                  ))}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =========================================================================
          ACTIVE IT PROJECTS OVERVIEW (Software, Web, AI, Social Media)
         ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center space-x-2">
              <FolderKanban className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-bold text-slate-900">
                {activeOrganization?.category && activeOrganization.id !== 'org-nearlook-01' ? `${activeOrganization.category.replace(/_/g, ' ')} Client Orders` : 'Active Client Bookings & Projects'}
              </h2>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {filteredProjects.length} {activeOrganization?.category && activeOrganization.id !== 'org-nearlook-01' ? 'Orders' : 'Projects'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Active client appointments, service packages, and ongoing work in progress</p>
          </div>
          <Link
            href="/projects"
            className="text-xs text-amber-600 hover:text-amber-700 font-bold flex items-center"
          >
            <span>View All Projects</span>
            <ChevronRight className="w-4 h-4 ml-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((p) => {
            const pct = p.totalValue > 0 ? Math.round((p.collectedAmount / p.totalValue) * 100) : 0;
            return (
              <div key={p.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-md transition">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm leading-tight">{p.title}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">{p.clientName}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 whitespace-nowrap">
                    {p.status}
                  </span>
                </div>

                <div className="space-y-1.5 my-3">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">Contract Value:</span>
                    <span className="text-slate-900">{formatINR(p.totalValue)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">Collected:</span>
                    <span className="text-emerald-600">{formatINR(p.collectedAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">Balance Due:</span>
                    <span className="text-rose-600">{formatINR(p.balanceDue)}</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mb-2">
                  <div className="bg-amber-500 h-full rounded-full transition-all" style={{ width: `${Math.min(100, pct)}%` }}></div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200">
                  <span>Due: {p.dueDate || 'Ongoing'}</span>
                  <Link href="/projects" className="text-amber-600 font-bold hover:underline">
                    Milestones →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Inspect Invoice Modal */}
      {inspectInvoice && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-xs p-1.5 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3 bg-slate-900 text-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Receipt className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold truncate">{inspectInvoice.invoiceNumber || inspectInvoice.id}</h3>
                  <p className="text-[11px] text-slate-400 truncate">{inspectInvoice.clientName}</p>
                </div>
              </div>
              <button onClick={() => setInspectInvoice(null)} className="text-slate-400 hover:text-white p-1 shrink-0">
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-3 sm:p-4 space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-4 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-slate-400 block font-semibold text-[10px] uppercase">Service Type</span>
                  <span className="font-bold text-slate-900">{inspectInvoice.type ? inspectInvoice.type.replace(/_/g, ' ') : 'Retainer'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold text-[10px] uppercase">Status</span>
                  <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${inspectInvoice.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                    {inspectInvoice.status}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold text-[10px] uppercase">Due Date</span>
                  <span className="font-mono font-bold text-slate-900">{inspectInvoice.dueDate || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold text-[10px] uppercase">Total Amount</span>
                  <span className="font-mono font-black text-slate-900 text-sm">{formatINR(inspectInvoice.totalAmount)}</span>
                </div>
              </div>

              {inspectInvoice.lineItems && inspectInvoice.lineItems.length > 0 && (
                <div>
                  <span className="text-slate-400 block font-semibold text-[10px] uppercase mb-2">Billed Line Items</span>
                  <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                    {inspectInvoice.lineItems.map((li, i) => (
                      <div key={i} className="p-3 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-800 block">{li.description}</span>
                          <span className="text-[10px] text-slate-400">Qty: {li.quantity} @ {formatINR(li.rate)}</span>
                        </div>
                        <span className="font-mono font-bold text-slate-900">{formatINR(li.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {inspectInvoice.notes && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block font-semibold text-[10px] uppercase">Notes / Payment Terms</span>
                  <p className="text-slate-700 italic mt-0.5">{inspectInvoice.notes}</p>
                </div>
              )}

              {/* Split Payment History */}
              {(() => {
                const splits = receipts.filter(r =>
                  r.invoiceId === inspectInvoice.id ||
                  (inspectInvoice.projectId && r.projectId === inspectInvoice.projectId) ||
                  (!inspectInvoice.projectId && r.clientId === inspectInvoice.clientId)
                );

                return (
                  <div className="pt-3 border-t border-slate-100">
                    <span className="text-slate-800 font-bold text-xs uppercase block mb-2">
                      Split Payment History ({splits.length} logged)
                    </span>
                    {splits.length === 0 ? (
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center text-slate-400 text-xs italic">
                        No split payments recorded yet for this invoice.
                      </div>
                    ) : (
                      <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 max-h-48 overflow-y-auto">
                        {splits.map((split, idx) => (
                          <div key={split.id || idx} className="p-2.5 bg-white flex items-center justify-between text-xs hover:bg-slate-50 transition">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-slate-800">{split.receiptNumber}</span>
                                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                                  {split.milestoneLabel}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-500 mt-0.5">
                                Credited: {split.createdAt ? split.createdAt.split('T')[0] : 'N/A'} • {split.paymentMethod}
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="font-mono font-black text-emerald-600 block">+ {formatINR(split.amount)}</span>
                              <span className="text-[10px] text-slate-400">
                                Bal after: <strong className="font-mono text-slate-700">{formatINR(split.remainingBalanceDue || 0)}</strong>
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                <button
                  onClick={() => {
                    const target = inspectInvoice;
                    setInspectInvoice(null);
                    handleOpenEditInvoice(target);
                  }}
                  className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs rounded-lg border border-amber-200 transition flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Invoice</span>
                </button>

                <button
                  onClick={() => setInspectInvoice(null)}
                  className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Invoice Modal */}
      {editingInvoice && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-xs p-1.5 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3 bg-slate-900 text-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Pencil className="w-4 h-4 text-amber-400 shrink-0" />
                <h3 className="text-sm font-bold truncate">Edit {editingInvoice.invoiceNumber}</h3>
              </div>
              <button onClick={() => setEditingInvoice(null)} className="text-slate-400 hover:text-white p-1 shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveInvoiceEdit} className="overflow-y-auto flex-1 p-3 sm:p-4 space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-700 font-bold mb-1">Invoice # *</label>
                  <input
                    type="text"
                    required
                    value={editInvoiceForm.invoiceNumber}
                    onChange={e => setEditInvoiceForm({ ...editInvoiceForm, invoiceNumber: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-700 font-bold mb-1">Total (₹) *</label>
                  <input
                    type="number"
                    required
                    value={editInvoiceForm.amount}
                    onChange={e => setEditInvoiceForm({ ...editInvoiceForm, amount: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-700 font-bold mb-1">Due Date</label>
                  <input
                    type="date"
                    value={editInvoiceForm.dueDate}
                    onChange={e => setEditInvoiceForm({ ...editInvoiceForm, dueDate: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-700 font-bold mb-1">Status</label>
                  <select
                    value={editInvoiceForm.status}
                    onChange={e => setEditInvoiceForm({ ...editInvoiceForm, status: e.target.value as any })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="PENDING">PENDING (Unpaid)</option>
                    <option value="PARTIALLY_PAID">PARTIALLY_PAID</option>
                    <option value="PAID">PAID (Settled)</option>
                    <option value="OVERDUE">OVERDUE</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-700 font-bold mb-1">Notes / Terms</label>
                <textarea
                  rows={2}
                  value={editInvoiceForm.notes}
                  onChange={e => setEditInvoiceForm({ ...editInvoiceForm, notes: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center gap-2 p-2.5 bg-amber-50 border border-amber-200 rounded-xl">
                <input
                  type="checkbox"
                  id="dashEditLateFee"
                  checked={editInvoiceForm.lateFeeAssigned}
                  onChange={e => setEditInvoiceForm({ ...editInvoiceForm, lateFeeAssigned: e.target.checked })}
                  className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                />
                <label htmlFor="dashEditLateFee" className="text-amber-900 font-bold text-xs cursor-pointer">
                  Assign 2% per week late fee
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingInvoice(null)}
                  className="px-3 py-1.5 border border-slate-200 text-slate-700 font-bold text-xs rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingInvoiceEdit}
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg shadow-sm disabled:opacity-50 whitespace-nowrap"
                >
                  {savingInvoiceEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          INTERACTIVE DRILL-DOWN MODALS (Single-row list + tap-to-expand details)
         ========================================================================= */}
      {activeDrillDown && (() => {
        const query = drillDownSearch.toLowerCase().trim();
        const now = new Date();
        const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const closeModal = () => {
          setActiveDrillDown(null);
          setExpandedDrillDownRowId(null);
        };
        const toggleRow = (rowId: string) =>
          setExpandedDrillDownRowId(prev => (prev === rowId ? null : rowId));

        type DrillDetailField = {
          label: string;
          value: React.ReactNode;
          fullWidth?: boolean;
        };

        const renderRowItem = (opts: {
          id: string;
          title: string;
          subtitle: React.ReactNode;
          amount: string;
          amountClassName?: string;
          details: DrillDetailField[];
          extraAction?: React.ReactNode;
        }) => {
          const isOpen = expandedDrillDownRowId === opts.id;
          return (
            <div key={opts.id} className="bg-white">
              <div
                role="button"
                tabIndex={0}
                onClick={() => toggleRow(opts.id)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleRow(opts.id);
                  }
                }}
                className="flex items-center justify-between gap-2.5 px-3 py-2.5 hover:bg-slate-50 active:bg-slate-100 cursor-pointer transition select-none"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-xs sm:text-sm text-slate-900 truncate">{opts.title}</p>
                  <div className="text-[10px] sm:text-[11px] text-slate-500 truncate mt-0.5 flex items-center gap-1.5">
                    {opts.subtitle}
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-1.5 text-right">
                  <span className={`font-mono font-black text-xs sm:text-sm ${opts.amountClassName || 'text-slate-900'}`}>
                    {opts.amount}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${isOpen ? 'rotate-180 text-slate-700' : ''}`}
                  />
                </div>
              </div>

              {isOpen && (
                <div className="px-3 pb-3 pt-2.5 bg-slate-50/90 border-t border-slate-100 space-y-2.5">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-2 text-[11px]">
                    {opts.details.map((d, idx) => (
                      <div key={idx} className={d.fullWidth ? 'col-span-2 sm:col-span-3' : 'min-w-0'}>
                        <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          {d.label}
                        </span>
                        <div className="font-semibold text-slate-800 mt-0.5 break-words">{d.value}</div>
                      </div>
                    ))}
                  </div>
                  {opts.extraAction && <div className="pt-1 border-t border-slate-200/70">{opts.extraAction}</div>}
                </div>
              )}
            </div>
          );
        };

        const renderShell = (opts: {
          icon: React.ReactNode;
          iconBgClass: string;
          title: string;
          badgeText: string;
          badgeClass: string;
          searchPlaceholder?: string;
          focusRingClass?: string;
          onExportCsv?: () => void;
          csvLabel?: string;
          topControls?: React.ReactNode;
          body: React.ReactNode;
          footerSummary: React.ReactNode;
          footerExtraButton?: React.ReactNode;
        }) => (
          <div
            onClick={closeModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-1.5 sm:p-4 animate-fadeIn"
          >
            <div
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-2xl flex flex-col h-[94vh] max-h-[94vh] overflow-hidden"
            >
              {/* Compact Dark Header */}
              <div className="px-3 py-2.5 sm:px-4 sm:py-3 bg-slate-900 text-white flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${opts.iconBgClass}`}>
                    {opts.icon}
                  </div>
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <h3 className="font-extrabold text-xs sm:text-base truncate">{opts.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${opts.badgeClass}`}>
                      {opts.badgeText}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close modal"
                  className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition shrink-0"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>

              {/* Search & Controls Bar */}
              {(opts.searchPlaceholder || opts.topControls) && (
                <div className="p-2.5 sm:p-3 bg-slate-50 border-b border-slate-200 flex flex-col gap-2 shrink-0">
                  {opts.topControls}
                  {opts.searchPlaceholder && (
                    <div className="flex items-center gap-2 w-full">
                      <div className="relative flex-1 min-w-0">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          placeholder={opts.searchPlaceholder}
                          value={drillDownSearch}
                          onChange={e => setDrillDownSearch(e.target.value)}
                          className={`w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${opts.focusRingClass || 'focus:ring-blue-500'}`}
                        />
                      </div>
                      {opts.onExportCsv && (
                        <button
                          type="button"
                          onClick={opts.onExportCsv}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl shadow-xs shrink-0"
                        >
                          <Download className="w-3.5 h-3.5 text-slate-500" />
                          <span>{opts.csvLabel || 'CSV'}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Scrollable Single-Row Entries */}
              <div className="overflow-y-auto flex-1 bg-white">
                {opts.body}
              </div>

              {/* Responsive Non-Clipping Dark Footer */}
              <div className="px-3 py-2.5 bg-slate-900 text-white shrink-0 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                  {opts.footerSummary}
                </div>
                <div className="w-full sm:w-auto flex items-center gap-2 shrink-0">
                  {opts.footerExtraButton}
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 sm:flex-initial px-4 py-1.5 bg-white/15 hover:bg-white/25 text-white rounded-xl font-bold text-xs text-center transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

        // 0. PROFIT_ANALYSIS (Full P&L Statement, Monthly Growth & Order Margins)
        if (activeDrillDown === 'PROFIT_ANALYSIS') {
          const filteredMonths = allMonthlyProfitRows.filter(m =>
            !query || m.label.toLowerCase().includes(query) || m.ym.includes(query)
          );
          const filteredOrders = serviceProfitRows.filter(o =>
            !query || o.title.toLowerCase().includes(query) || o.clientName.toLowerCase().includes(query) || o.category.toLowerCase().includes(query)
          );
          const filteredCosts = costDriverRows.filter(c =>
            !query || c.category.toLowerCase().includes(query) || c.bucket.toLowerCase().includes(query)
          );

          return renderShell({
            icon: <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />,
            iconBgClass: 'bg-emerald-500/20 text-emerald-400',
            title: `Profit & Growth Statement (${profitBasis === 'CASH' ? 'Cash' : 'Billed'})`,
            badgeText: `${profitSnapshot.netMarginPct}% Margin`,
            badgeClass: profitSnapshot.netProfit >= 0
              ? 'bg-emerald-900/60 text-emerald-300 border-emerald-700/50'
              : 'bg-rose-900/60 text-rose-300 border-rose-700/50',
            searchPlaceholder: 'Search month, client, service, cost...',
            focusRingClass: 'focus:ring-emerald-500',
            onExportCsv: () => {
              if (profitModalTab === 'SERVICES') {
                exportDrillDownCSV(
                  'Profit_By_Order_Service',
                  ['Service / Order', 'Client', 'Category', 'Gross Sales (INR)', 'GST (INR)', 'Net Revenue (INR)', 'Direct Cost (INR)', 'Net Contribution (INR)', 'Margin %'],
                  filteredOrders.map(o => [o.title, o.clientName, o.category, o.grossSales, o.gst, o.netRevenue, o.directCost, o.netContribution, `${o.marginPct}%`])
                );
              } else if (profitModalTab === 'COSTS') {
                exportDrillDownCSV(
                  'Profit_Cost_Drivers',
                  ['Category', 'Bucket', 'Entries', 'Total Cost (INR)', '% of Total Cost', '% of Net Revenue'],
                  filteredCosts.map(c => [c.category, c.bucket, c.count, c.amount, `${c.shareOfCostPct}%`, `${c.shareOfRevenuePct}%`])
                );
              } else {
                exportDrillDownCSV(
                  'Monthly_Profit_Growth_Analysis',
                  ['Month', 'Gross Sales (INR)', 'GST Reserve (INR)', 'Net Revenue (INR)', 'Direct & Vendor Costs (INR)', 'Office & Payroll (INR)', 'Total Costs (INR)', 'Net Profit (INR)', 'Margin %', 'MoM Growth %'],
                  filteredMonths.map(m => [m.label, m.grossSales, m.gstCollected, m.netRevenue, m.directTotal, m.operatingExpenses, m.totalCosts, m.netProfit, `${m.netMarginPct}%`, m.momGrowthPct === null ? 'N/A' : `${m.momGrowthPct}%`])
                );
              }
            },
            topControls: (
              <div className="space-y-1.5 w-full">
                <div className="grid grid-cols-3 gap-1.5 w-full">
                  <button
                    type="button"
                    onClick={() => setProfitModalTab('MONTHLY')}
                    className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition text-center truncate cursor-pointer ${profitModalTab === 'MONTHLY'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                  >
                    Monthly Growth ({filteredMonths.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfitModalTab('SERVICES')}
                    className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition text-center truncate cursor-pointer ${profitModalTab === 'SERVICES'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-emerald-800 hover:bg-emerald-50'
                      }`}
                  >
                    Order Margins ({filteredOrders.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfitModalTab('COSTS')}
                    className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition text-center truncate cursor-pointer ${profitModalTab === 'COSTS'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-amber-800 hover:bg-amber-50'
                      }`}
                  >
                    Cost Drivers ({filteredCosts.length})
                  </button>
                </div>
              </div>
            ),
            body: profitModalTab === 'MONTHLY' ? (
              filteredMonths.length === 0 ? (
                <div className="py-12 px-4 text-center text-xs text-slate-400">No monthly profit records found.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredMonths.map(m =>
                    renderRowItem({
                      id: `pm-${m.ym}`,
                      title: m.label,
                      subtitle: (
                        <>
                          <span>Rev: {formatINR(m.netRevenue)}</span>
                          <span>•</span>
                          <span>Cost: {formatINR(m.totalCosts)}</span>
                          {m.momGrowthPct !== null && (
                            <>
                              <span>•</span>
                              <span className={`font-bold ${m.momGrowthPct >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                                {m.momGrowthPct >= 0 ? '+' : ''}{m.momGrowthPct}% MoM
                              </span>
                            </>
                          )}
                        </>
                      ),
                      amount: `${m.netProfit < 0 ? '-' : ''}${formatINR(Math.abs(m.netProfit))}`,
                      amountClassName: m.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600',
                      details: [
                        { label: 'Billing Month', value: m.label },
                        { label: 'Gross Sales', value: <span className="font-mono">{formatINR(m.grossSales)}</span> },
                        { label: 'GST Reserve', value: <span className="font-mono text-amber-700">{formatINR(m.gstCollected)}</span> },
                        { label: 'Net Revenue (Ex-GST)', value: <span className="font-mono font-bold">{formatINR(m.netRevenue)}</span> },
                        { label: 'Direct & Vendor Costs', value: <span className="font-mono text-indigo-700">{formatINR(m.directTotal)}</span> },
                        { label: 'Gross Profit', value: <span className="font-mono font-bold">{m.grossProfit < 0 ? '-' : ''}{formatINR(Math.abs(m.grossProfit))} ({m.grossMarginPct}%)</span> },
                        { label: 'Office & Payroll', value: <span className="font-mono text-amber-700">{formatINR(m.operatingExpenses)}</span> },
                        { label: 'Net Profit', value: <span className={`font-mono font-black ${m.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>{m.netProfit < 0 ? '-' : ''}{formatINR(Math.abs(m.netProfit))}</span> },
                        { label: 'Net Margin / MoM', value: `${m.netMarginPct}% • ${m.momGrowthPct === null ? 'Baseline' : `${m.momGrowthPct >= 0 ? '+' : ''}${m.momGrowthPct}% MoM`}` }
                      ]
                    })
                  )}
                </div>
              )
            ) : profitModalTab === 'SERVICES' ? (
              filteredOrders.length === 0 ? (
                <div className="py-12 px-4 text-center text-xs text-slate-400">No orders or invoices found in {periodDisplayLabel}.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredOrders.map(o =>
                    renderRowItem({
                      id: `po-${o.id}`,
                      title: o.title,
                      subtitle: (
                        <>
                          <span className="truncate">{o.clientName}</span>
                          <span>•</span>
                          <span className="font-bold text-emerald-700">{o.marginPct}% margin</span>
                        </>
                      ),
                      amount: `${o.netContribution < 0 ? '-' : ''}${formatINR(Math.abs(o.netContribution))}`,
                      amountClassName: o.netContribution >= 0 ? 'text-emerald-700' : 'text-rose-600',
                      details: [
                        { label: 'Service / Order', value: o.title, fullWidth: true },
                        { label: 'Client', value: o.clientName },
                        { label: 'Category', value: o.category },
                        { label: 'Status', value: o.status },
                        { label: 'Gross Sales', value: <span className="font-mono">{formatINR(o.grossSales)}</span> },
                        { label: 'GST Tax', value: <span className="font-mono">{formatINR(o.gst)}</span> },
                        { label: 'Net Revenue', value: <span className="font-mono font-bold">{formatINR(o.netRevenue)}</span> },
                        { label: 'Attributed Direct Cost', value: <span className="font-mono text-rose-600">{formatINR(o.directCost)}</span> },
                        { label: 'Net Contribution', value: <span className="font-mono font-black text-emerald-700">{formatINR(o.netContribution)} ({o.marginPct}%)</span> }
                      ]
                    })
                  )}
                </div>
              )
            ) : (
              filteredCosts.length === 0 ? (
                <div className="py-12 px-4 text-center text-xs text-slate-400">No expense or vendor costs in {periodDisplayLabel}.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredCosts.map((c, idx) =>
                    renderRowItem({
                      id: `pc-${idx}-${c.category}`,
                      title: c.category,
                      subtitle: (
                        <>
                          <span>{c.bucket === 'OFFICE' ? 'Office & Payroll' : 'Direct & Ops'}</span>
                          <span>•</span>
                          <span>{c.shareOfCostPct}% of costs</span>
                        </>
                      ),
                      amount: formatINR(c.amount),
                      amountClassName: 'text-amber-700',
                      details: [
                        { label: 'Cost Category', value: c.category },
                        { label: 'Bucket', value: c.bucket === 'OFFICE' ? 'Office & Payroll' : 'Direct & Operations' },
                        { label: 'Entries Count', value: String(c.count) },
                        { label: 'Amount', value: <span className="font-mono font-black">{formatINR(c.amount)}</span> },
                        { label: 'Share of Total Cost', value: `${c.shareOfCostPct}%` },
                        { label: 'Share of Net Revenue', value: `${c.shareOfRevenuePct}%` }
                      ]
                    })
                  )}
                </div>
              )
            ),
            footerSummary: (
              <>
                <span className="text-slate-300">Net Rev: <strong className="font-mono text-white">{formatINR(profitSnapshot.netRevenue)}</strong></span>
                <span className="text-amber-400">Cost: <strong className="font-mono text-white">{formatINR(profitSnapshot.totalCosts)}</strong></span>
                <span className={profitSnapshot.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  Net Profit: <strong className="font-mono font-black">{profitSnapshot.netProfit < 0 ? '-' : ''}{formatINR(Math.abs(profitSnapshot.netProfit))}</strong>
                </span>
              </>
            )
          });
        }

        // 1. CONTRACT_VALUE
        if (activeDrillDown === 'CONTRACT_VALUE') {
          const rawItems = [
            ...projects.map(p => {
              const base = Math.round((p.totalValue || 0) / 1.18);
              const gst = (p.totalValue || 0) - base;
              return {
                id: p.id,
                title: p.title,
                client: p.clientName || 'Client',
                domain: p.category || (p.domain || 'General Service'),
                base,
                gst,
                total: p.totalValue || 0,
                status: p.status || 'IN_PROGRESS'
              };
            }),
            ...clients.filter(c => c.clientType === 'RECURRING_RETAINER' && c.status === 'ACTIVE').map(c => {
              const total = (c.monthlyRetainerAmount || 0) * 12;
              const base = Math.round(total / 1.18);
              const gst = total - base;
              return {
                id: c.id,
                title: `${c.businessName} (Annual Retainer)`,
                client: c.contactName || c.businessName,
                domain: 'RECURRING RETAINER',
                base,
                gst,
                total,
                status: 'ACTIVE'
              };
            })
          ];
          const items = rawItems.filter(i =>
            !query || i.title.toLowerCase().includes(query) || i.client.toLowerCase().includes(query) || i.domain.toLowerCase().includes(query)
          );
          const totalBase = items.reduce((s, i) => s + i.base, 0);
          const totalGst = items.reduce((s, i) => s + i.gst, 0);
          const totalVal = items.reduce((s, i) => s + i.total, 0);

          return renderShell({
            icon: <Layers className="w-4 h-4 sm:w-5 sm:h-5" />,
            iconBgClass: 'bg-blue-500/20 text-blue-400',
            title: 'Order & Contract Value',
            badgeText: `${items.length} Orders`,
            badgeClass: 'bg-blue-900/60 text-blue-300 border-blue-700/50',
            searchPlaceholder: 'Search order, client, category...',
            focusRingClass: 'focus:ring-blue-500',
            onExportCsv: () => exportDrillDownCSV(
              'Total_Contract_Value_Breakdown',
              ['Order / Contract', 'Client', 'Category / Scope', 'Base Value (INR)', 'GST 18% (INR)', 'Total Value (INR)', 'Status'],
              items.map(i => [i.title, i.client, i.domain, i.base, i.gst, i.total, i.status])
            ),
            body: items.length === 0 ? (
              <div className="py-12 px-4 text-center text-xs text-slate-400">
                No matching active orders or contracts found.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map(item =>
                  renderRowItem({
                    id: `contract-${item.id}`,
                    title: item.title,
                    subtitle: (
                      <>
                        <span className="truncate">{item.client}</span>
                        <span>•</span>
                        <span className="font-semibold text-blue-700">{item.status}</span>
                      </>
                    ),
                    amount: formatINR(item.total),
                    details: [
                      { label: 'Order / Contract', value: item.title, fullWidth: true },
                      { label: 'Client', value: item.client },
                      { label: 'Category', value: item.domain },
                      {
                        label: 'Status',
                        value: (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${item.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}`}>
                            {item.status}
                          </span>
                        )
                      },
                      { label: 'Taxable Base', value: <span className="font-mono">{formatINR(item.base)}</span> },
                      { label: 'GST (18%)', value: <span className="font-mono text-amber-600">{formatINR(item.gst)}</span> },
                      { label: 'Total Value', value: <span className="font-mono font-black text-slate-900">{formatINR(item.total)}</span> }
                    ]
                  })
                )}
              </div>
            ),
            footerSummary: (
              <>
                <span className="text-slate-300">Base: <strong className="font-mono text-white">{formatINR(totalBase)}</strong></span>
                <span className="text-amber-400">GST: <strong className="font-mono text-white">{formatINR(totalGst)}</strong></span>
                <span className="text-emerald-400">Total: <strong className="font-mono text-emerald-300 font-black">{formatINR(totalVal)}</strong></span>
              </>
            )
          });
        }

        // 2. THIS_MONTH_SALES
        if (activeDrillDown === 'THIS_MONTH_SALES') {
          const rawItems = invoices
            .filter(i => (i.issueDate || i.createdAt || '').startsWith(currentYearMonth) || (i.paidDate && i.paidDate.startsWith(currentYearMonth)))
            .map(i => {
              const base = i.subtotal || Math.round((i.totalAmount || 0) / 1.18);
              const gst = i.taxAmount !== undefined && i.taxAmount > 0 ? i.taxAmount : ((i.totalAmount || 0) - base);
              return {
                id: i.id,
                invNum: i.invoiceNumber,
                date: i.issueDate || i.createdAt?.split('T')[0] || '',
                projectName: i.projectTitle || 'Service Delivery',
                clientName: i.clientName || 'Client',
                base,
                gst,
                total: i.totalAmount || 0,
                status: i.status
              };
            });
          const items = rawItems.filter(i =>
            !query || i.invNum.toLowerCase().includes(query) || i.projectName.toLowerCase().includes(query) || i.clientName.toLowerCase().includes(query)
          );
          const totalBase = items.reduce((s, i) => s + i.base, 0);
          const totalGst = items.reduce((s, i) => s + i.gst, 0);
          const totalVal = items.reduce((s, i) => s + i.total, 0);

          return renderShell({
            icon: <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />,
            iconBgClass: 'bg-emerald-500/20 text-emerald-400',
            title: 'Month Sales & Invoices',
            badgeText: `${items.length} Invoices`,
            badgeClass: 'bg-emerald-900/60 text-emerald-300 border-emerald-700/50',
            searchPlaceholder: 'Search invoice #, client, service...',
            focusRingClass: 'focus:ring-emerald-500',
            onExportCsv: () => exportDrillDownCSV(
              'This_Month_Sales_Invoices',
              ['Invoice #', 'Issue Date', 'Service / Project', 'Client Name', 'Taxable Base (INR)', 'GST (INR)', 'Total Amount (INR)', 'Status'],
              items.map(i => [i.invNum, i.date, i.projectName, i.clientName, i.base, i.gst, i.total, i.status])
            ),
            body: items.length === 0 ? (
              <div className="py-12 px-4 text-center text-xs text-slate-400">
                No sales invoices recorded for {currentYearMonth}.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map(item =>
                  renderRowItem({
                    id: `sale-${item.id}`,
                    title: `${item.clientName} — ${item.projectName}`,
                    subtitle: (
                      <>
                        <span className="font-mono font-bold text-emerald-700">{item.invNum}</span>
                        <span>•</span>
                        <span>{item.date || 'N/A'}</span>
                        <span>•</span>
                        <span className={item.status === 'PAID' ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>{item.status}</span>
                      </>
                    ),
                    amount: formatINR(item.total),
                    details: [
                      { label: 'Client Name', value: item.clientName },
                      { label: 'Invoice #', value: <span className="font-mono text-emerald-700">{item.invNum}</span> },
                      { label: 'Issue Date', value: <span className="font-mono">{item.date || 'N/A'}</span> },
                      { label: 'Service / Project', value: item.projectName, fullWidth: true },
                      { label: 'Taxable Base', value: <span className="font-mono">{formatINR(item.base)}</span> },
                      { label: 'GST (18%)', value: <span className="font-mono text-amber-600">{formatINR(item.gst)}</span> },
                      { label: 'Total Amount', value: <span className="font-mono font-black text-slate-900">{formatINR(item.total)}</span> },
                      {
                        label: 'Status',
                        value: (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${item.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {item.status}
                          </span>
                        )
                      }
                    ]
                  })
                )}
              </div>
            ),
            footerSummary: (
              <>
                <span className="text-slate-300">Base: <strong className="font-mono text-white">{formatINR(totalBase)}</strong></span>
                <span className="text-amber-400">GST: <strong className="font-mono text-white">{formatINR(totalGst)}</strong></span>
                <span className="text-emerald-400">Total Billed: <strong className="font-mono text-emerald-300 font-black">{formatINR(totalVal)}</strong></span>
              </>
            )
          });
        }

        // 3. GST_PAYABLE
        if (activeDrillDown === 'GST_PAYABLE') {
          const rawItems = invoices
            .filter(i =>
              (i.issueDate && i.issueDate.startsWith(currentYearMonth)) ||
              (i.createdAt && i.createdAt.startsWith(currentYearMonth)) ||
              (i.closedMonth && i.closedMonth.startsWith(currentYearMonth))
            )
            .map(i => {
              const total = i.totalAmount || 0;
              let base = 0;
              let gst = 0;
              if (i.internalTaxCalculated && i.internalTaxCalculated > 0) {
                gst = i.internalTaxCalculated;
                base = total - gst;
              } else if (i.gstType === 'INCLUSIVE_18') {
                base = Math.round(total / 1.18);
                gst = total - base;
              } else if (i.gstType === 'ADDITIONAL_18') {
                base = i.subtotal || total;
                gst = Math.round(base * 0.18);
              } else {
                base = total;
                gst = 0;
              }
              const cgst = Math.round(gst / 2);
              const sgst = gst - cgst;
              return {
                id: i.id,
                invNum: i.invoiceNumber,
                clientName: i.clientName || 'Client',
                projectName: i.projectTitle || 'Service Delivery',
                base,
                cgst,
                sgst,
                totalGst: gst,
                status: i.status
              };
            });
          const items = rawItems.filter(i =>
            !query || i.invNum.toLowerCase().includes(query) || i.clientName.toLowerCase().includes(query) || i.projectName.toLowerCase().includes(query)
          );
          const totalBase = items.reduce((s, i) => s + i.base, 0);
          const totalCgst = items.reduce((s, i) => s + i.cgst, 0);
          const totalSgst = items.reduce((s, i) => s + i.sgst, 0);
          const totalGst = items.reduce((s, i) => s + i.totalGst, 0);

          return renderShell({
            icon: <Landmark className="w-4 h-4 sm:w-5 sm:h-5" />,
            iconBgClass: 'bg-indigo-500/20 text-indigo-400',
            title: 'GST Tax Ledger',
            badgeText: `${items.length} Entries`,
            badgeClass: 'bg-indigo-900/60 text-indigo-300 border-indigo-700/50',
            searchPlaceholder: 'Search invoice, client, service...',
            focusRingClass: 'focus:ring-indigo-500',
            onExportCsv: () => exportDrillDownCSV(
              'GST_Payable_Statutory_Ledger',
              ['Invoice #', 'Client Name', 'Service / Project', 'Taxable Base (INR)', 'CGST 9% (INR)', 'SGST 9% (INR)', 'Total GST (INR)', 'Status'],
              items.map(i => [i.invNum, i.clientName, i.projectName, i.base, i.cgst, i.sgst, i.totalGst, i.status])
            ),
            body: items.length === 0 ? (
              <div className="py-12 px-4 text-center text-xs text-slate-400">
                No GST entries found for {currentYearMonth}.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map(item =>
                  renderRowItem({
                    id: `gst-${item.id}`,
                    title: item.clientName,
                    subtitle: (
                      <>
                        <span className="font-mono font-bold text-indigo-700">{item.invNum}</span>
                        <span>•</span>
                        <span className="truncate">{item.projectName}</span>
                      </>
                    ),
                    amount: formatINR(item.totalGst),
                    amountClassName: 'text-indigo-900',
                    details: [
                      { label: 'Client Name', value: item.clientName },
                      { label: 'Invoice #', value: <span className="font-mono text-indigo-700">{item.invNum}</span> },
                      {
                        label: 'Status',
                        value: (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${item.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {item.status}
                          </span>
                        )
                      },
                      { label: 'Service / Project', value: item.projectName, fullWidth: true },
                      { label: 'Taxable Base', value: <span className="font-mono">{formatINR(item.base)}</span> },
                      { label: 'CGST (9%)', value: <span className="font-mono text-indigo-600">{formatINR(item.cgst)}</span> },
                      { label: 'SGST (9%)', value: <span className="font-mono text-indigo-600">{formatINR(item.sgst)}</span> },
                      { label: 'Total GST (18%)', value: <span className="font-mono font-black text-indigo-900">{formatINR(item.totalGst)}</span> }
                    ]
                  })
                )}
              </div>
            ),
            footerSummary: (
              <>
                <span className="text-slate-300">Base: <strong className="font-mono text-white">{formatINR(totalBase)}</strong></span>
                <span className="text-indigo-300">CGST: <strong className="font-mono text-white">{formatINR(totalCgst)}</strong></span>
                <span className="text-indigo-300">SGST: <strong className="font-mono text-white">{formatINR(totalSgst)}</strong></span>
                <span className="text-indigo-400">GST Due: <strong className="font-mono text-indigo-300 font-black">{formatINR(totalGst)}</strong></span>
              </>
            )
          });
        }

        // 4. TOTAL_EXPENSES
        if (activeDrillDown === 'TOTAL_EXPENSES') {
          const rawItems = expenses.map(e => {
            const expTitle = e.description || e.vendorName || (e as any).title || 'General Expense';
            const isOffice = isOfficeExpense(e.category, expTitle);
            return {
              id: e.id,
              date: e.date || e.createdAt?.split('T')[0] || '',
              title: expTitle,
              category: e.category || 'GENERAL',
              bucket: isOffice ? ('OFFICE' as const) : ('TECH' as const),
              paymentMode: e.paymentMode || (e as any).paymentMethod || 'Bank Transfer',
              amount: e.amount || 0
            };
          });

          const filteredByBucket = expenseFilter === 'ALL'
            ? rawItems
            : rawItems.filter(e => e.bucket === expenseFilter);

          const items = filteredByBucket.filter(i =>
            !query || i.title.toLowerCase().includes(query) || i.category.toLowerCase().includes(query) || i.paymentMode.toLowerCase().includes(query)
          );

          const totalOffice = rawItems.filter(e => e.bucket === 'OFFICE').reduce((s, e) => s + e.amount, 0);
          const totalDirect = rawItems.filter(e => e.bucket === 'TECH').reduce((s, e) => s + e.amount, 0);

          return renderShell({
            icon: <Receipt className="w-4 h-4 sm:w-5 sm:h-5" />,
            iconBgClass: 'bg-amber-500/20 text-amber-400',
            title: 'Expenses Ledger',
            badgeText: `${items.length} Entries`,
            badgeClass: 'bg-amber-900/60 text-amber-300 border-amber-700/50',
            searchPlaceholder: 'Search expense, vendor, mode...',
            focusRingClass: 'focus:ring-amber-500',
            onExportCsv: () => exportDrillDownCSV(
              'Expenses_Itemized_Ledger',
              ['Date', 'Title / Vendor', 'Category', 'Bucket', 'Payment Mode', 'Amount (INR)'],
              items.map(i => [i.date, i.title, i.category, i.bucket === 'OFFICE' ? 'Office' : 'Direct & Ops', i.paymentMode, i.amount])
            ),
            topControls: (
              <div className="grid grid-cols-3 gap-1.5 w-full">
                <button
                  type="button"
                  onClick={() => setExpenseFilter('ALL')}
                  className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all text-center truncate ${expenseFilter === 'ALL'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  All ({rawItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setExpenseFilter('OFFICE')}
                  className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all text-center truncate ${expenseFilter === 'OFFICE'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-amber-800 hover:bg-amber-50'
                    }`}
                >
                  🏢 Office ({rawItems.filter(e => e.bucket === 'OFFICE').length})
                </button>
                <button
                  type="button"
                  onClick={() => setExpenseFilter('TECH')}
                  className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all text-center truncate ${expenseFilter === 'TECH'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-indigo-800 hover:bg-indigo-50'
                    }`}
                >
                  ⚡ Direct ({rawItems.filter(e => e.bucket === 'TECH').length})
                </button>
              </div>
            ),
            body: items.length === 0 ? (
              <div className="py-12 px-4 text-center text-xs text-slate-400">
                No matching expense entries found.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map(item =>
                  renderRowItem({
                    id: `exp-${item.id}`,
                    title: item.title,
                    subtitle: (
                      <>
                        <span className="font-mono">{item.date || 'N/A'}</span>
                        <span>•</span>
                        <span className={`font-bold ${item.bucket === 'OFFICE' ? 'text-amber-700' : 'text-indigo-700'}`}>
                          {item.bucket === 'OFFICE' ? 'Office' : 'Direct & Ops'}
                        </span>
                      </>
                    ),
                    amount: formatINR(item.amount),
                    details: [
                      { label: 'Description / Vendor', value: item.title, fullWidth: true },
                      { label: 'Date', value: <span className="font-mono">{item.date || 'N/A'}</span> },
                      { label: 'Category', value: item.category },
                      {
                        label: 'Classification',
                        value: (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.bucket === 'OFFICE' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'}`}>
                            {item.bucket === 'OFFICE' ? '🏢 Office' : '⚡ Direct & Ops'}
                          </span>
                        )
                      },
                      { label: 'Payment Mode', value: item.paymentMode },
                      { label: 'Amount', value: <span className="font-mono font-black text-slate-900">{formatINR(item.amount)}</span> }
                    ]
                  })
                )}
              </div>
            ),
            footerSummary: (
              <>
                <span className="text-amber-400">Office: <strong className="font-mono text-white">{formatINR(totalOffice)}</strong></span>
                <span className="text-indigo-400">Direct: <strong className="font-mono text-white">{formatINR(totalDirect)}</strong></span>
                <span className="text-emerald-400">Total: <strong className="font-mono text-emerald-300 font-black">{formatINR(totalOffice + totalDirect)}</strong></span>
              </>
            )
          });
        }

        // Shared renderer for DUE_TODAY, DUE_THIS_MONTH, DUE_NEXT_MONTH & RECEIVABLES
        const renderDueScheduleModal = (cfg: {
          prefix: string;
          icon: React.ReactNode;
          iconBgClass: string;
          title: string;
          badgeClass: string;
          focusRingClass: string;
          sourceItems: ScheduledDueEntry[];
          emptyText: string;
          csvTitle: string;
          topControls?: React.ReactNode;
        }) => {
          const items = cfg.sourceItems.filter(i =>
            !query ||
            i.invNum.toLowerCase().includes(query) ||
            i.clientName.toLowerCase().includes(query) ||
            i.projectName.toLowerCase().includes(query) ||
            i.dueDate.includes(query)
          );
          const totalScheduled = items.reduce((s, i) => s + i.installmentAmount, 0);
          const totalInvoiced = items.reduce((s, i) => s + i.totalAmount, 0);
          const totalBal = items.reduce((s, i) => s + i.balanceDue, 0);

          return renderShell({
            icon: cfg.icon,
            iconBgClass: cfg.iconBgClass,
            title: cfg.title,
            badgeText: `${items.length} ${items.length === 1 ? 'Due' : 'Dues'}`,
            badgeClass: cfg.badgeClass,
            searchPlaceholder: 'Search client, invoice #, due date...',
            focusRingClass: cfg.focusRingClass,
            topControls: cfg.topControls,
            onExportCsv: () => exportDrillDownCSV(
              cfg.csvTitle,
              ['Invoice #', 'Client Name', 'Phone', 'Service / Project', 'Installment / Milestone', 'Issue Date', 'Due Date', 'Due Status', 'Pending For', 'Installment Due (INR)', 'Invoice Total (INR)', 'Paid (INR)', 'Total Balance Due (INR)', 'Status'],
              items.map(i => [
                i.invNum,
                i.clientName,
                i.clientPhone,
                i.projectName,
                i.label,
                i.issueDate,
                i.dueDate,
                i.overdueDays === null ? 'N/A' : i.overdueDays > 0 ? `Overdue ${i.overdueDays}d` : i.overdueDays === 0 ? 'Due Today' : `Due in ${Math.abs(i.overdueDays)}d`,
                formatDurationLabel(i.pendingForDays),
                i.installmentAmount,
                i.totalAmount,
                i.paidAmount,
                i.balanceDue,
                i.status
              ])
            ),
            body: items.length === 0 ? (
              <div className="py-12 px-4 text-center text-xs text-slate-400">
                {cfg.emptyText}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map(item => {
                  const dueStatusText = item.overdueDays === null
                    ? 'No Due Date'
                    : item.overdueDays > 0
                      ? `Overdue ${formatDurationLabel(item.overdueDays)}`
                      : item.overdueDays === 0
                        ? 'Due Today'
                        : `In ${formatDurationLabel(Math.abs(item.overdueDays))}`;
                  const dueStatusClass = item.overdueDays !== null && item.overdueDays > 0
                    ? 'bg-rose-100 text-rose-800 border-rose-200'
                    : item.overdueDays === 0
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-blue-100 text-blue-800 border-blue-200';
                  const pendingAgeText = item.pendingForDays !== null
                    ? `Open ${formatDurationLabel(item.pendingForDays)}`
                    : 'N/A';

                  return renderRowItem({
                    id: `${cfg.prefix}-${item.id}`,
                    title: item.clientName,
                    subtitle: (
                      <>
                        <span className="font-mono font-bold text-indigo-700">{item.invNum}</span>
                        <span>•</span>
                        <span className="font-mono">{item.dueDate}</span>
                        <span>•</span>
                        <span className={`font-bold ${item.overdueDays !== null && item.overdueDays > 0 ? 'text-rose-600' : item.overdueDays === 0 ? 'text-amber-700' : 'text-blue-700'}`}>
                          {dueStatusText}
                        </span>
                      </>
                    ),
                    amount: formatINR(item.installmentAmount),
                    amountClassName: item.overdueDays !== null && item.overdueDays > 0 ? 'text-rose-600' : 'text-slate-900',
                    details: [
                      { label: 'Client Name', value: item.clientName },
                      {
                        label: 'Client Phone',
                        value: item.clientPhone ? (
                          <a href={`tel:${item.clientPhone}`} onClick={e => e.stopPropagation()} className="text-blue-700 hover:underline font-mono">
                            {item.clientPhone}
                          </a>
                        ) : 'Not listed'
                      },
                      {
                        label: 'Directed Invoice #',
                        value: (
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); setInspectInvoice(item.invoice); }}
                            className="font-mono font-black text-indigo-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{item.invNum}</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        )
                      },
                      { label: 'Service / Order', value: item.projectName, fullWidth: true },
                      { label: 'Installment / Item', value: item.label },
                      { label: 'Invoice Issue Date', value: <span className="font-mono">{item.issueDate}</span> },
                      { label: 'Due Date', value: <span className="font-mono font-bold">{item.dueDate}</span> },
                      {
                        label: 'Schedule Status',
                        value: (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${dueStatusClass}`}>
                            {dueStatusText}
                          </span>
                        )
                      },
                      { label: 'Pending For (Since Issue)', value: <span className="font-bold text-slate-900">{pendingAgeText}</span> },
                      { label: 'Due Now', value: <span className="font-mono font-black text-rose-600">{formatINR(item.installmentAmount)}</span> },
                      { label: 'Total Invoice', value: <span className="font-mono">{formatINR(item.totalAmount)}</span> },
                      { label: 'Paid to Date', value: <span className="font-mono text-emerald-700">{formatINR(item.paidAmount)}</span> },
                      { label: 'Total Balance Due', value: <span className="font-mono font-bold">{formatINR(item.balanceDue)}</span> }
                    ],
                    extraAction: (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); setInspectInvoice(item.invoice); }}
                          className="flex-1 sm:flex-initial px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Open Invoice</span>
                        </button>
                        <a
                          href={get2DayReminderWhatsAppUrl({
                            id: item.id,
                            clientName: item.clientName,
                            clientPhone: item.clientPhone,
                            projectTitle: item.projectName,
                            amount: item.installmentAmount,
                            dueDate: item.dueDate
                          })}
                          target="_blank"
                          rel="noreferrer"
                          onClick={e => e.stopPropagation()}
                          className="flex-1 sm:flex-initial px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs"
                        >
                          WA Reminder
                        </a>
                      </div>
                    )
                  });
                })}
              </div>
            ),
            footerSummary: (
              <>
                <span className="text-amber-300">Due Total: <strong className="font-mono text-white font-black">{formatINR(totalScheduled)}</strong></span>
                <span className="text-slate-300">Invoiced: <strong className="font-mono text-white">{formatINR(totalInvoiced)}</strong></span>
                <span className="text-rose-300">Total Balance: <strong className="font-mono text-white">{formatINR(totalBal)}</strong></span>
              </>
            )
          });
        };

        // 5A. DUE_TODAY
        if (activeDrillDown === 'DUE_TODAY') {
          const todayPlusOverdue = [...overdueDueItems, ...dueTodayExactItems]
            .sort((a, b) => (b.overdueDays ?? 0) - (a.overdueDays ?? 0));
          return renderDueScheduleModal({
            prefix: 'today',
            icon: <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />,
            iconBgClass: 'bg-amber-500/20 text-amber-400',
            title: includeOverdueInToday ? 'Due Today & Overdue' : 'Due Today Collections',
            badgeClass: 'bg-amber-900/60 text-amber-300 border-amber-700/50',
            focusRingClass: 'focus:ring-amber-500',
            sourceItems: includeOverdueInToday ? todayPlusOverdue : dueTodayExactItems,
            emptyText: overdueDueItems.length > 0
              ? `No dues scheduled specifically for today (${todayYMD}), but ${overdueDueItems.length} overdue invoice(s) are pending collection.`
              : `No payments due today (${todayYMD}).`,
            csvTitle: 'Due_Today_Collections',
            topControls: (
              <div className="grid grid-cols-2 gap-1.5 w-full">
                <button
                  type="button"
                  onClick={() => setIncludeOverdueInToday(false)}
                  className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition text-center truncate cursor-pointer ${!includeOverdueInToday
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  Due Today ({dueTodayExactItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setIncludeOverdueInToday(true)}
                  className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition text-center truncate cursor-pointer ${includeOverdueInToday
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-rose-700 hover:bg-rose-50'
                    }`}
                >
                  Today + Overdue ({todayPlusOverdue.length})
                </button>
              </div>
            )
          });
        }

        // 5B. DUE_THIS_MONTH
        if (activeDrillDown === 'DUE_THIS_MONTH') {
          return renderDueScheduleModal({
            prefix: 'thismo',
            icon: <Clock className="w-4 h-4 sm:w-5 sm:h-5" />,
            iconBgClass: 'bg-blue-500/20 text-blue-400',
            title: `Due This Month (${formatMonthLabel(currentYM)})`,
            badgeClass: 'bg-blue-900/60 text-blue-300 border-blue-700/50',
            focusRingClass: 'focus:ring-blue-500',
            sourceItems: dueThisMonthItems,
            emptyText: `No scheduled client dues in ${formatMonthLabel(currentYM)}.`,
            csvTitle: `Due_This_Month_${currentYM}`
          });
        }

        // 5C. DUE_NEXT_MONTH
        if (activeDrillDown === 'DUE_NEXT_MONTH') {
          return renderDueScheduleModal({
            prefix: 'nextmo',
            icon: <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />,
            iconBgClass: 'bg-purple-500/20 text-purple-400',
            title: `Due Next Month (${formatMonthLabel(nextYM)})`,
            badgeClass: 'bg-purple-900/60 text-purple-300 border-purple-700/50',
            focusRingClass: 'focus:ring-purple-500',
            sourceItems: dueNextMonthItems,
            emptyText: `No scheduled client dues for ${formatMonthLabel(nextYM)}.`,
            csvTitle: `Due_Next_Month_${nextYM}`
          });
        }

        // 5D. CLOSED_PAID
        if (activeDrillDown === 'CLOSED_PAID') {
          const source = closedPaidScope === 'MONTH' ? closedPaidMonthInvoices : allSettledInvoices;
          const items = source
            .filter(i =>
              !query ||
              (i.invoiceNumber || '').toLowerCase().includes(query) ||
              (i.clientName || '').toLowerCase().includes(query) ||
              (i.projectTitle || '').toLowerCase().includes(query)
            )
            .map(i => {
              const total = i.totalAmount || 0;
              const gst = getInvoiceTaxAmount(i);
              const base = Math.max(0, total - gst);
              const issueYMD = extractYMD(i.issueDate, i.createdAt);
              const paidYMD = extractYMD(i.paidDate, i.updatedAt || i.issueDate);
              const settledDays = issueYMD && paidYMD ? Math.max(0, diffDaysBetweenYMD(issueYMD, paidYMD) ?? 0) : null;
              return {
                invoice: i,
                id: i.id,
                invNum: i.invoiceNumber,
                clientName: i.clientName || 'Client',
                clientPhone: i.clientPhone || '',
                projectName: i.projectTitle || 'Service Delivery',
                issueDate: issueYMD || 'N/A',
                paidDate: paidYMD || 'N/A',
                turnaround: settledDays !== null ? formatDurationLabel(settledDays) : 'Same Day',
                base,
                gst,
                total,
                status: i.status
              };
            });
          const totalSettled = items.reduce((s, i) => s + i.total, 0);
          const totalBase = items.reduce((s, i) => s + i.base, 0);
          const totalGst = items.reduce((s, i) => s + i.gst, 0);

          return renderShell({
            icon: <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />,
            iconBgClass: 'bg-emerald-500/20 text-emerald-400',
            title: closedPaidScope === 'MONTH' ? `Closed Paid (${formatMonthLabel(currentYM)})` : 'All Closed Paid Invoices',
            badgeText: `${items.length} Settled`,
            badgeClass: 'bg-emerald-900/60 text-emerald-300 border-emerald-700/50',
            searchPlaceholder: 'Search client, invoice #, service...',
            focusRingClass: 'focus:ring-emerald-500',
            topControls: (
              <div className="grid grid-cols-2 gap-1.5 w-full">
                <button
                  type="button"
                  onClick={() => setClosedPaidScope('MONTH')}
                  className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition text-center truncate cursor-pointer ${closedPaidScope === 'MONTH'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  This Month ({closedPaidMonthInvoices.length})
                </button>
                <button
                  type="button"
                  onClick={() => setClosedPaidScope('ALL')}
                  className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition text-center truncate cursor-pointer ${closedPaidScope === 'ALL'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  All Settled ({allSettledInvoices.length})
                </button>
              </div>
            ),
            onExportCsv: () => exportDrillDownCSV(
              'Closed_Paid_Invoices',
              ['Invoice #', 'Client Name', 'Service / Project', 'Issue Date', 'Paid Date', 'Settlement Time', 'Taxable Base (INR)', 'GST (INR)', 'Total Settled (INR)', 'Status'],
              items.map(i => [i.invNum, i.clientName, i.projectName, i.issueDate, i.paidDate, i.turnaround, i.base, i.gst, i.total, i.status])
            ),
            body: items.length === 0 ? (
              <div className="py-12 px-4 text-center text-xs text-slate-400">
                {closedPaidScope === 'MONTH'
                  ? `No settled invoices in ${formatMonthLabel(currentYM)}. Switch to "All Settled" above to inspect lifetime paid invoices.`
                  : 'No closed or paid invoices recorded yet.'}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map(item =>
                  renderRowItem({
                    id: `closed-${item.id}`,
                    title: item.clientName,
                    subtitle: (
                      <>
                        <span className="font-mono font-bold text-emerald-700">{item.invNum}</span>
                        <span>•</span>
                        <span className="font-mono">Paid: {item.paidDate}</span>
                      </>
                    ),
                    amount: formatINR(item.total),
                    amountClassName: 'text-emerald-700',
                    details: [
                      { label: 'Client Name', value: item.clientName },
                      {
                        label: 'Directed Invoice #',
                        value: (
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); setInspectInvoice(item.invoice); }}
                            className="font-mono font-black text-emerald-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{item.invNum}</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        )
                      },
                      { label: 'Service / Order', value: item.projectName, fullWidth: true },
                      { label: 'Issue Date', value: <span className="font-mono">{item.issueDate}</span> },
                      { label: 'Paid / Settled Date', value: <span className="font-mono font-bold text-emerald-700">{item.paidDate}</span> },
                      { label: 'Settlement Time', value: item.turnaround },
                      { label: 'Taxable Base', value: <span className="font-mono">{formatINR(item.base)}</span> },
                      { label: 'GST (18%)', value: <span className="font-mono text-amber-600">{formatINR(item.gst)}</span> },
                      { label: 'Total Paid', value: <span className="font-mono font-black text-emerald-700">{formatINR(item.total)}</span> }
                    ],
                    extraAction: (
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); setInspectInvoice(item.invoice); }}
                        className="w-full sm:w-auto px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Open Invoice</span>
                      </button>
                    )
                  })
                )}
              </div>
            ),
            footerSummary: (
              <>
                <span className="text-slate-300">Base: <strong className="font-mono text-white">{formatINR(totalBase)}</strong></span>
                <span className="text-amber-400">GST: <strong className="font-mono text-white">{formatINR(totalGst)}</strong></span>
                <span className="text-emerald-400">Total Paid: <strong className="font-mono text-emerald-300 font-black">{formatINR(totalSettled)}</strong></span>
              </>
            )
          });
        }

        // 5. RECEIVABLES
        if (activeDrillDown === 'RECEIVABLES') {
          const allReceivableEntries = scheduledDueEntries.sort((a, b) => (b.overdueDays ?? -999) - (a.overdueDays ?? -999));
          return renderDueScheduleModal({
            prefix: 'rec',
            icon: <Clock className="w-4 h-4 sm:w-5 sm:h-5" />,
            iconBgClass: 'bg-purple-500/20 text-purple-400',
            title: 'Client Receivables',
            badgeClass: 'bg-purple-900/60 text-purple-300 border-purple-700/50',
            focusRingClass: 'focus:ring-purple-500',
            sourceItems: allReceivableEntries,
            emptyText: 'All client invoices are settled. No pending balances!',
            csvTitle: 'Client_Receivables_Ledger'
          });
        }

        // 6. VENDOR_PAYABLES
        if (activeDrillDown === 'VENDOR_PAYABLES') {
          const rawItems = vendors.map(v => ({
            id: v.id,
            name: v.companyName || (v as any).name || v.influencerName || 'Vendor / Partner',
            handle: v.platform || (v as any).handle || '',
            type: v.vendorType || (v as any).type || 'VENDOR',
            category: v.serviceCategory || (v as any).category || 'OPERATIONS',
            committed: v.totalPayable || (v as any).totalCommitted || 0,
            disbursed: v.advancePaid || (v as any).disbursedAmount || 0,
            balanceDue: v.balanceDue || 0,
            dueDate: v.dueDate || 'N/A'
          }));
          const items = rawItems.filter(i =>
            !query || i.name.toLowerCase().includes(query) || i.type.toLowerCase().includes(query) || i.category.toLowerCase().includes(query)
          );
          const totalCommitted = items.reduce((s, i) => s + i.committed, 0);
          const totalDisbursed = items.reduce((s, i) => s + i.disbursed, 0);
          const totalBalanceDue = items.reduce((s, i) => s + i.balanceDue, 0);

          return renderShell({
            icon: <Truck className="w-4 h-4 sm:w-5 sm:h-5" />,
            iconBgClass: 'bg-rose-500/20 text-rose-400',
            title: 'Vendor & Creator Payables',
            badgeText: `${items.length} Partners`,
            badgeClass: 'bg-rose-900/60 text-rose-300 border-rose-700/50',
            searchPlaceholder: 'Search vendor, partner, category...',
            focusRingClass: 'focus:ring-rose-500',
            onExportCsv: () => exportDrillDownCSV(
              'Vendor_Creator_Payables',
              ['Partner / Vendor', 'Type', 'Category', 'Total Committed (INR)', 'Disbursed (INR)', 'Balance Due (INR)', 'Due Date'],
              items.map(i => [i.name, i.type, i.category, i.committed, i.disbursed, i.balanceDue, i.dueDate])
            ),
            body: items.length === 0 ? (
              <div className="py-12 px-4 text-center text-xs text-slate-400">
                No vendor or creator payables recorded.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map(item =>
                  renderRowItem({
                    id: `vend-${item.id}`,
                    title: item.name,
                    subtitle: (
                      <>
                        <span className="font-semibold text-slate-700">{item.type}</span>
                        <span>•</span>
                        <span>Due: {item.dueDate}</span>
                      </>
                    ),
                    amount: formatINR(item.balanceDue),
                    amountClassName: 'text-rose-600',
                    details: [
                      { label: 'Vendor / Partner', value: item.name, fullWidth: true },
                      ...(item.handle ? [{ label: 'Handle / Platform', value: item.handle }] : []),
                      { label: 'Type', value: item.type },
                      { label: 'Category', value: item.category },
                      { label: 'Committed', value: <span className="font-mono">{formatINR(item.committed)}</span> },
                      { label: 'Disbursed', value: <span className="font-mono text-emerald-700">{formatINR(item.disbursed)}</span> },
                      { label: 'Balance Due', value: <span className="font-mono font-black text-rose-600">{formatINR(item.balanceDue)}</span> },
                      { label: 'Due Date', value: <span className="font-mono">{item.dueDate}</span> }
                    ]
                  })
                )}
              </div>
            ),
            footerSummary: (
              <>
                <span className="text-slate-300">Committed: <strong className="font-mono text-white">{formatINR(totalCommitted)}</strong></span>
                <span className="text-emerald-400">Paid: <strong className="font-mono text-white">{formatINR(totalDisbursed)}</strong></span>
                <span className="text-rose-400">Due: <strong className="font-mono text-rose-300 font-black">{formatINR(totalBalanceDue)}</strong></span>
              </>
            )
          });
        }

        // 7. FIXED_LIABILITIES & CASH_RUNWAY
        if (activeDrillDown === 'FIXED_LIABILITIES' || activeDrillDown === 'CASH_RUNWAY') {
          const liabilitiesBreakdown = [
            { id: 'staff', category: 'Team Payroll', item: `Core Staff Salaries (${staff.length || 0} members)`, monthly: staffPayroll, detail: 'Monthly payroll commitment' },
            { id: 'rent', category: 'Workspace', item: 'Facility & Workspace Lease', monthly: rentMonthly, detail: 'Commercial rent commitment' },
            { id: 'ops', category: 'Operations & Tools', item: 'Software, Subscriptions & Tools', monthly: cloudHostingMonthly, detail: 'Recurring business tools' },
            { id: 'util', category: 'Utilities', item: 'Electricity & Facility Maintenance', monthly: utilitiesMonthly, detail: 'Monthly utility bills' }
          ];

          const reservesBreakdown = [
            { id: 'hdfc', account: 'Primary Current Account', type: 'Operational Bank Account', balance: Math.round(liquidReserves * 0.55), status: 'Active' },
            { id: 'icici', account: 'Secondary / Retainer Vault', type: 'Client Advances & Reserves', balance: Math.round(liquidReserves * 0.38), status: 'Active' },
            { id: 'cash', account: 'Petty Cash & Emergency', type: 'Cash in Hand', balance: Math.round(liquidReserves * 0.07), status: 'Liquid' }
          ];

          return renderShell({
            icon: <Flame className="w-4 h-4 sm:w-5 sm:h-5" />,
            iconBgClass: 'bg-amber-500/20 text-amber-400',
            title: 'Fixed Burn & Cash Runway',
            badgeText: `${runwayMonths} Mos Runway`,
            badgeClass: 'bg-amber-900/60 text-amber-300 border-amber-700/50',
            topControls: (
              <div className="grid grid-cols-3 gap-1.5">
                <div className="bg-white p-2 rounded-xl border border-slate-200 min-w-0">
                  <span className="block text-[9px] font-bold text-slate-500 uppercase truncate">Monthly Burn</span>
                  <p className="text-xs sm:text-base font-black text-slate-900 font-mono truncate mt-0.5">{formatINR(totalFixedMonthlyCommitments)}</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-slate-200 min-w-0">
                  <span className="block text-[9px] font-bold text-slate-500 uppercase truncate">Reserves</span>
                  <p className="text-xs sm:text-base font-black text-emerald-600 font-mono truncate mt-0.5">{formatINR(liquidReserves)}</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-slate-200 min-w-0">
                  <span className="block text-[9px] font-bold text-slate-500 uppercase truncate">Runway</span>
                  <p className="text-xs sm:text-base font-black text-blue-600 font-mono truncate mt-0.5">{runwayMonths} mos</p>
                </div>
              </div>
            ),
            body: (
              <div className="p-3 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5 px-1">
                    <h4 className="font-extrabold text-[11px] text-slate-700 uppercase tracking-wider">1. Monthly Fixed Obligations</h4>
                    <span className="font-mono text-[11px] font-bold text-slate-600">{formatINR(totalFixedMonthlyCommitments)}/mo</span>
                  </div>
                  <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                    {liabilitiesBreakdown.map(l =>
                      renderRowItem({
                        id: `lib-${l.id}`,
                        title: l.item,
                        subtitle: <span>{l.category} • Monthly Recurring</span>,
                        amount: formatINR(l.monthly),
                        details: [
                          { label: 'Category', value: l.category },
                          { label: 'Frequency', value: 'Monthly Recurring' },
                          { label: 'Details', value: l.detail, fullWidth: true },
                          { label: 'Monthly Amount', value: <span className="font-mono font-black">{formatINR(l.monthly)}</span> }
                        ]
                      })
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5 px-1">
                    <h4 className="font-extrabold text-[11px] text-slate-700 uppercase tracking-wider">2. Liquid Cash & Reserves</h4>
                    <span className="font-mono text-[11px] font-bold text-emerald-700">{formatINR(liquidReserves)}</span>
                  </div>
                  <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                    {reservesBreakdown.map(r =>
                      renderRowItem({
                        id: `res-${r.id}`,
                        title: r.account,
                        subtitle: <span>{r.type} • {r.status}</span>,
                        amount: formatINR(r.balance),
                        amountClassName: 'text-emerald-700',
                        details: [
                          { label: 'Account', value: r.account, fullWidth: true },
                          { label: 'Purpose', value: r.type },
                          { label: 'Liquidity', value: r.status },
                          { label: 'Balance', value: <span className="font-mono font-black text-emerald-700">{formatINR(r.balance)}</span> }
                        ]
                      })
                    )}
                  </div>
                </div>
              </div>
            ),
            footerSummary: (
              <>
                <span className="text-amber-400">Burn: <strong className="font-mono text-white">{formatINR(totalFixedMonthlyCommitments)}</strong></span>
                <span className="text-emerald-400">Reserves: <strong className="font-mono text-white">{formatINR(liquidReserves)}</strong></span>
                <span className="text-blue-400">Runway: <strong className="font-mono text-blue-300 font-black">{runwayMonths} Mos</strong></span>
              </>
            ),
            footerExtraButton: (
              <button
                type="button"
                onClick={() => exportDrillDownCSV(
                  'Operating_Runway_Liabilities',
                  ['Category', 'Item / Account', 'Monthly Commitment / Balance (INR)', 'Type'],
                  [
                    ...liabilitiesBreakdown.map(l => [l.category, l.item, l.monthly, 'Fixed Liability']),
                    ...reservesBreakdown.map(r => ['Liquid Reserve', r.account, r.balance, 'Cash Asset'])
                  ]
                )}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-xs flex items-center gap-1 shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
            )
          });
        }

        return null;
      })()}

      {/* Confirm Delete Invoice Modal */}
      {confirmDeleteInv && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-xs p-2 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 p-4 shadow-2xl">
            <div className="flex items-center gap-2.5 text-rose-600 mb-2">
              <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900">Delete Client Invoice?</h3>
                <p className="text-[11px] text-slate-500 truncate">{confirmDeleteInv.invoiceNumber || confirmDeleteInv.id} • {confirmDeleteInv.clientName}</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-snug">
              Invoice of <span className="font-mono font-bold text-slate-900">{formatINR(confirmDeleteInv.totalAmount)}</span> will move to the <span className="font-bold text-slate-900">Recycle Bin</span>.
            </p>
            <div className="flex items-center justify-end gap-2 mt-3.5">
              <button
                onClick={() => setConfirmDeleteInv(null)}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteInvoice(confirmDeleteInv.id)}
                className="px-3.5 py-1.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-sm whitespace-nowrap"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
