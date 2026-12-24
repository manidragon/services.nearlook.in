'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  Plus,
  MessageSquare,
  TrendingUp,
  Send,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  Filter,
  Search,
  Building,
  Phone,
  Mail,
  UserCheck,
  Check,
  Sparkles,
  Lock,
  FileSpreadsheet,
  FileText,
  ShieldAlert,
  AlertCircle,
  Pencil,
  Trash2,
  Globe,
  Target,
  BarChart3,
  PieChart,
  MessageCircle,
  Instagram,
  Linkedin,
  Youtube,
  Building2,
  ChevronDown,
  ChevronUp,
  Award,
  Layers,
  UserPlus,
  Calendar,
  CalendarDays,
  CalendarClock,
  Clock,
  MapPin,
  Eye,
  AlertTriangle,
  User,
  X
} from 'lucide-react';
import {
  Lead,
  StaffMember,
  LeadStage,
  ServiceType,
  AgencyService,
  ServiceCatalogueItem,
  CustomServiceAddon,
  StaffTeam,
  ConsultationNote,
  LeadSource,
  Project,
  Quotation,
  formatRoleLabel,
  formatTeamLabel,
  NEUTRAL_TEAM_OPTIONS
} from '@/lib/types';
import { getWhatsAppDirectUrl } from '@/lib/whatsappService';
import { useAuth } from '@/lib/AuthContext';

const LEAD_SOURCES: {
  key: LeadSource;
  label: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  border: string;
  barColor: string;
  badgeBg: string;
}[] = [
    { key: 'WORD_OF_MOUTH', label: 'Word of Mouth', icon: MessageCircle, color: 'text-amber-800', bg: 'bg-amber-50', border: 'border-amber-200', barColor: 'bg-amber-500', badgeBg: 'bg-amber-100 text-amber-800' },
    { key: 'CLIENT_REFERRAL', label: 'Client Referral', icon: Users, color: 'text-emerald-800', bg: 'bg-emerald-50', border: 'border-emerald-200', barColor: 'bg-emerald-500', badgeBg: 'bg-emerald-100 text-emerald-800' },
    { key: 'GOOGLE_SEARCH', label: 'Google Search (SEO)', icon: Search, color: 'text-blue-800', bg: 'bg-blue-50', border: 'border-blue-200', barColor: 'bg-blue-500', badgeBg: 'bg-blue-100 text-blue-800' },
    { key: 'GOOGLE_ADS', label: 'Google Ads (PPC)', icon: Target, color: 'text-indigo-800', bg: 'bg-indigo-50', border: 'border-indigo-200', barColor: 'bg-indigo-500', badgeBg: 'bg-indigo-100 text-indigo-800' },
    { key: 'WEBSITE', label: 'Agency Website / Direct', icon: Globe, color: 'text-teal-800', bg: 'bg-teal-50', border: 'border-teal-200', barColor: 'bg-teal-500', badgeBg: 'bg-teal-100 text-teal-800' },
    { key: 'SOCIAL_MEDIA_INSTAGRAM', label: 'Instagram', icon: Instagram, color: 'text-pink-800', bg: 'bg-pink-50', border: 'border-pink-200', barColor: 'bg-pink-500', badgeBg: 'bg-pink-100 text-pink-800' },
    { key: 'SOCIAL_MEDIA_LINKEDIN', label: 'LinkedIn Outreach', icon: Linkedin, color: 'text-sky-800', bg: 'bg-sky-50', border: 'border-sky-200', barColor: 'bg-sky-500', badgeBg: 'bg-sky-100 text-sky-800' },
    { key: 'SOCIAL_MEDIA_YOUTUBE', label: 'YouTube Content', icon: Youtube, color: 'text-red-800', bg: 'bg-red-50', border: 'border-red-200', barColor: 'bg-red-500', badgeBg: 'bg-red-100 text-red-800' },
    { key: 'COLD_OUTREACH', label: 'Cold Email / WhatsApp', icon: Mail, color: 'text-violet-800', bg: 'bg-violet-50', border: 'border-violet-200', barColor: 'bg-violet-500', badgeBg: 'bg-violet-100 text-violet-800' },
    { key: 'NETWORKING_EVENTS', label: 'Events / Networking', icon: Building2, color: 'text-purple-800', bg: 'bg-purple-50', border: 'border-purple-200', barColor: 'bg-purple-500', badgeBg: 'bg-purple-100 text-purple-800' },
    { key: 'OTHER', label: 'Other Channel', icon: Sparkles, color: 'text-slate-800', bg: 'bg-slate-50', border: 'border-slate-200', barColor: 'bg-slate-500', badgeBg: 'bg-slate-100 text-slate-800' }
  ];

const STAGES: { key: LeadStage; label: string; color: string }[] = [
  { key: 'NEW', label: 'New Lead', color: 'border-orange-300 bg-orange-50 text-orange-700' },
  { key: 'CONTACTED', label: 'Contacted', color: 'border-blue-300 bg-blue-50 text-blue-700' },
  { key: 'PROPOSAL_SENT', label: 'Proposal Sent', color: 'border-amber-300 bg-amber-50 text-amber-700' },
  { key: 'NEGOTIATION', label: 'Negotiation', color: 'border-purple-300 bg-purple-50 text-purple-700' },
  { key: 'WON', label: 'Won (Client)', color: 'border-emerald-300 bg-emerald-50 text-emerald-700' },
  { key: 'LOST', label: 'Closed / Lost', color: 'border-slate-300 bg-slate-50 text-slate-600' },
];

const DEFAULT_SERVICES: AgencyService[] = [];

const TEAMS: { key: StaffTeam; label: string }[] = NEUTRAL_TEAM_OPTIONS;

const BUSINESS_CATEGORIES: { id: string; label: string }[] = [
  { id: 'RETAIL_ECOMMERCE', label: 'Retail & E-Commerce' },
  { id: 'HEALTHCARE_PHARMA', label: 'Healthcare & Pharma' },
  { id: 'REAL_ESTATE_CONSTRUCTION', label: 'Real Estate & Construction' },
  { id: 'EDUCATION_EDTECH', label: 'Education & EdTech' },
  { id: 'HOSPITALITY_FOOD', label: 'Hospitality, Food & Dining' },
  { id: 'MANUFACTURING_INDUSTRIAL', label: 'Manufacturing & Industrial' },
  { id: 'TECHNOLOGY_SAAS', label: 'Technology, IT & SaaS' },
  { id: 'FINANCE_LEGAL_CONSULTING', label: 'Finance, Banking & Consulting' },
  { id: 'MARKETING_MEDIA_ENTERTAINMENT', label: 'Media, PR & Entertainment' },
  { id: 'AUTOMOBILE_LOGISTICS', label: 'Automobile & Logistics' },
  { id: 'FASHION_LIFESTYLE', label: 'Fashion, Beauty & Lifestyle' },
  { id: 'PROFESSIONAL_SERVICES', label: 'Professional & Business Services' },
  { id: 'OTHER', label: 'Other Business Domain' }
];

export default function LeadsPage() {
  const { currentUser, canViewFinancials, activeOrganization } = useAuth();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [services, setServices] = useState<AgencyService[]>([]);
  const [catalogItems, setCatalogItems] = useState<ServiceCatalogueItem[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStage, setSelectedStage] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionAlert, setActionAlert] = useState<string | null>(null);

  // Consultation Notes Modal State (Phase 2)
  const [activeConsultationLead, setActiveConsultationLead] = useState<Lead | null>(null);
  const [consultationNotes, setConsultationNotes] = useState<ConsultationNote[]>([]);
  const [newNoteText, setNewNoteText] = useState('');
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [savingNote, setSavingNote] = useState(false);

  // New Custom Add-on / Service Addition State
  const [isAddingService, setIsAddingService] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceNotes, setNewServiceNotes] = useState('');
  const [saveAddonToCatalog, setSaveAddonToCatalog] = useState(false);
  const [isSavingService, setIsSavingService] = useState(false);
  const [serviceSearch, setServiceSearch] = useState('');
  const [serviceTypeFilter, setServiceTypeFilter] = useState<'ALL' | 'SERVICE' | 'RENTAL_PRODUCT'>('ALL');

  // Rental Request Approval Modal State (Accept with custom deposit ₹0+ / Reject / Cancel)
  const [rentalActionLead, setRentalActionLead] = useState<Lead | null>(null);
  const [rentalActionDeposit, setRentalActionDeposit] = useState<string>('0');
  const [rentalActionQty, setRentalActionQty] = useState<number>(1);
  const [rentalActionBusy, setRentalActionBusy] = useState<boolean>(false);

  const handleOpenRentalApprove = (lead: Lead) => {
    setRentalActionLead(lead);
    setRentalActionDeposit(String(Math.max(0, Number(lead.rentalRequest?.securityDeposit ?? 0))));
    setRentalActionQty(Math.max(1, Number(lead.rentalRequest?.quantity ?? 1)));
  };

  const handleRentalLeadDecision = async (lead: Lead, nextStatus: 'RESERVED' | 'CANCELLED', customDeposit?: number, customQty?: number) => {
    const resId = lead.rentalReservationId;
    if (!resId) return;
    setRentalActionBusy(true);
    try {
      const origQty = Math.max(1, Number(lead.rentalRequest?.quantity ?? 1));
      const unitRent = origQty > 0 ? Number(lead.rentalRequest?.rentalAmount ?? 0) / origQty : 0;
      const finalQty = customQty !== undefined ? Math.max(1, Math.floor(customQty)) : origQty;
      const finalRent = Math.round(unitRent * finalQty);
      const r = await fetch('/api/rentals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: resId,
          status: nextStatus,
          ...(nextStatus === 'RESERVED'
            ? {
                quantity: finalQty,
                rentalAmount: finalRent,
                securityDeposit: customDeposit !== undefined ? Math.max(0, customDeposit) : Math.max(0, Number(lead.rentalRequest?.securityDeposit ?? 0))
              }
            : {})
        })
      });
      const d = await r.json();
      if (d.success) {
        setRentalActionLead(null);
        await fetchLeads();
        window.dispatchEvent(new CustomEvent('crm-data-updated'));
        setActionAlert(
          nextStatus === 'RESERVED'
            ? `✅ Rental accepted! ${finalQty} pc(s) reserved & invoice created (deposit: ₹${Math.max(0, customDeposit ?? Number(lead.rentalRequest?.securityDeposit ?? 0)).toLocaleString('en-IN')}).`
            : 'Rental request rejected/cancelled — dates & quantity are available again.'
        );
        setTimeout(() => setActionAlert(null), 4000);
      } else {
        alert(d.error || 'Could not update rental request.');
      }
    } catch (err: any) {
      alert('Error updating rental request: ' + (err.message || 'Network error'));
    } finally {
      setRentalActionBusy(false);
    }
  };

  // Custom Departments (per service provider, synced with Staff & Office)
  const [customTeams, setCustomTeams] = useState<{ key: string; label: string }[]>([]);
  const [isAddingTeam, setIsAddingTeam] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');

  useEffect(() => {
    try {
      const orgKey = activeOrganization?.id ? `nearlook_custom_teams_${activeOrganization.id}` : null;
      const savedOrg = orgKey ? localStorage.getItem(orgKey) : null;
      const savedGlobal = localStorage.getItem('nearlook_custom_teams');
      const parsed = savedOrg ? JSON.parse(savedOrg) : (savedGlobal ? JSON.parse(savedGlobal) : []);
      if (Array.isArray(parsed)) setCustomTeams(parsed);
    } catch { /* ignore */ }
  }, [activeOrganization?.id]);

  const dynamicTeams = React.useMemo(() => {
    const map = new Map<string, string>();
    customTeams.forEach(t => { if (t.key) map.set(t.key, t.label); });
    staff.forEach(s => {
      if (s.team && !map.has(s.team)) {
        map.set(s.team, formatTeamLabel(s.team));
      }
    });
    NEUTRAL_TEAM_OPTIONS.forEach(t => {
      if (!map.has(t.key)) map.set(t.key, t.label);
    });
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [customTeams, staff]);

  const teamLabelMap = React.useMemo(() => {
    const rec: Record<string, string> = {};
    dynamicTeams.forEach(t => { rec[t.key] = t.label; });
    return rec;
  }, [dynamicTeams]);

  const handleAddCustomTeam = (mode: 'create' | 'edit') => {
    const trimmed = newTeamName.trim();
    if (!trimmed) return;
    const key = trimmed.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '') || `DEPT_${Date.now()}`;
    const entry = { key, label: trimmed };
    const updated = [...customTeams.filter(t => t.key !== key), entry];
    setCustomTeams(updated);
    try {
      if (activeOrganization?.id) {
        localStorage.setItem(`nearlook_custom_teams_${activeOrganization.id}`, JSON.stringify(updated));
      }
      localStorage.setItem('nearlook_custom_teams', JSON.stringify(updated));
    } catch { /* ignore */ }
    if (mode === 'create') {
      setFormData(prev => ({ ...prev, assignedTeam: key as StaffTeam }));
    } else {
      setEditFormData(prev => ({ ...prev, assignedTeam: key as StaffTeam }));
    }
    setNewTeamName('');
    setIsAddingTeam(false);
  };

  // Client Selection Mode for Form
  const [clientSelectionMode, setClientSelectionMode] = useState<'NEW' | 'EXISTING'>('NEW');

  // Form State (Phase 2 updates: customerType, assignedTeam, dynamic assignedStaff, Lead Source & Referral, Dates & Follow-ups, Multiple Services, Business Category & Address)
  const [formData, setFormData] = useState({
    customerType: 'INDIVIDUAL' as 'INDIVIDUAL' | 'BUSINESS',
    clientId: '',
    leadName: '',
    businessName: '',
    businessCategory: 'Retail & E-Commerce',
    address: '',
    whatsappNumber: '',
    email: '',
    serviceType: '' as ServiceType,
    servicesInterested: [] as string[],
    customServiceAddons: [] as CustomServiceAddon[],
    leadStage: 'NEW' as LeadStage,
    source: 'WORD_OF_MOUTH' as LeadSource,
    referrerName: '',
    estimatedDealValue: '',
    leadGeneratedDate: new Date().toISOString().split('T')[0],
    contactedDate: '',
    nextFollowUpDate: '',
    followUpNotes: '',
    notes: '',
    assignedTeam: 'OPERATIONS' as StaffTeam,
    assignedManagerId: ''
  });

  // Duplicate Client Detection State
  const [duplicateWarning, setDuplicateWarning] = useState<{
    client: any;
    reason: string;
    field: 'phone' | 'business' | 'email';
    isLead?: boolean;
  } | null>(null);

  const checkDuplicateClient = (phone: string, busName: string, emailStr?: string) => {
    const normPhone = phone ? phone.replace(/\D/g, '').slice(-10) : '';
    const normBusName = busName ? busName.trim().toLowerCase() : '';
    const normEmail = emailStr ? emailStr.trim().toLowerCase() : '';

    if (!normPhone && !normBusName && !normEmail) return null;

    // 1. Check existing registered clients
    if (clients && clients.length > 0) {
      for (const c of clients) {
        const cPhone = (c.whatsappNumber || c.phone || '').replace(/\D/g, '').slice(-10);
        const cBusName = (c.businessName || '').trim().toLowerCase();
        const cEmail = (c.email || '').trim().toLowerCase();

        if (normPhone && normPhone.length >= 7 && cPhone && (cPhone === normPhone || cPhone.endsWith(normPhone) || normPhone.endsWith(cPhone))) {
          return { client: c, reason: `Phone Number (${c.whatsappNumber || c.phone})`, field: 'phone' as const, isLead: false };
        }
        if (normBusName && normBusName.length >= 3 && cBusName && (cBusName === normBusName || (normBusName.length >= 4 && cBusName.includes(normBusName)))) {
          return { client: c, reason: `Business Name ("${c.businessName}")`, field: 'business' as const, isLead: false };
        }
        if (normEmail && normEmail.length >= 5 && cEmail && cEmail === normEmail) {
          return { client: c, reason: `Email Address (${c.email})`, field: 'email' as const, isLead: false };
        }
      }
    }

    // 2. Check existing leads in pipeline
    if (leads && leads.length > 0) {
      for (const l of leads) {
        const lPhone = (l.whatsappNumber || '').replace(/\D/g, '').slice(-10);
        const lBusName = (l.businessName || '').trim().toLowerCase();
        const lEmail = (l.email || '').trim().toLowerCase();

        if (normPhone && normPhone.length >= 7 && lPhone && (lPhone === normPhone || lPhone.endsWith(normPhone) || normPhone.endsWith(lPhone))) {
          return { client: { id: l.id, businessName: l.businessName, contactName: l.leadName, whatsappNumber: l.whatsappNumber }, reason: `Existing Lead Phone (${l.whatsappNumber})`, field: 'phone' as const, isLead: true };
        }
        if (normBusName && normBusName.length >= 3 && lBusName && (lBusName === normBusName || (normBusName.length >= 4 && lBusName.includes(normBusName)))) {
          return { client: { id: l.id, businessName: l.businessName, contactName: l.leadName, whatsappNumber: l.whatsappNumber }, reason: `Existing Lead Business ("${l.businessName}")`, field: 'business' as const, isLead: true };
        }
        if (normEmail && normEmail.length >= 5 && lEmail && lEmail === normEmail) {
          return { client: { id: l.id, businessName: l.businessName, contactName: l.leadName, whatsappNumber: l.whatsappNumber }, reason: `Existing Lead Email (${l.email})`, field: 'email' as const, isLead: true };
        }
      }
    }

    return null;
  };

  // Edit Lead State
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [leadToConvert, setLeadToConvert] = useState<Lead | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [editFormData, setEditFormData] = useState({
    clientId: '',
    leadName: '',
    businessName: '',
    businessCategory: 'Retail & E-Commerce',
    address: '',
    whatsappNumber: '',
    email: '',
    serviceType: '' as ServiceType,
    servicesInterested: [] as string[],
    customServiceAddons: [] as CustomServiceAddon[],
    leadStage: 'NEW' as LeadStage,
    source: 'WORD_OF_MOUTH' as LeadSource,
    referrerName: '',
    estimatedDealValue: '',
    leadGeneratedDate: '',
    contactedDate: '',
    nextFollowUpDate: '',
    followUpNotes: '',
    notes: '',
    assignedTeam: 'OPERATIONS' as StaffTeam,
    assignedManagerId: ''
  });

  // Analytics Modal State (separated from page flow so it doesn't push down the leads cards)
  const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);

  // Quick Follow-Up Modal State
  const [quickFollowUpLead, setQuickFollowUpLead] = useState<Lead | null>(null);
  const [quickFollowUpDate, setQuickFollowUpDate] = useState<string>('');
  const [quickFollowUpNotes, setQuickFollowUpNotes] = useState<string>('');
  const [isSavingFollowUp, setIsSavingFollowUp] = useState<boolean>(false);

  // WhatsApp Greeting Modal State (Nearlook Mart Pvt Ltd)
  const [greetingLead, setGreetingLead] = useState<Lead | null>(null);
  const [greetingMessage, setGreetingMessage] = useState<string>('');
  const [greetingAutoMarkContacted, setGreetingAutoMarkContacted] = useState<boolean>(true);
  const [isSendingGreeting, setIsSendingGreeting] = useState<boolean>(false);

  // Lead Details Popup Modal State
  const [selectedDetailLead, setSelectedDetailLead] = useState<Lead | null>(null);

  // Days Calculation Helper
  const getDaysCount = (fromDateStr?: string, toDateStr?: string) => {
    if (!fromDateStr) return 0;
    const fromDate = new Date(fromDateStr).getTime();
    const toDate = toDateStr ? new Date(toDateStr).getTime() : Date.now();
    const diff = Math.floor((toDate - fromDate) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  };

  const resolvedCatalogOptions = React.useMemo(() => {
    const map = new Map<string, {
      id: string;
      name: string;
      itemType: 'SERVICE' | 'RENTAL_PRODUCT';
      category: string;
      sku?: string;
      price: number;
      durationLabel?: string;
    }>();

    catalogItems
      .filter(c => c.status !== 'INACTIVE')
      .forEach(c => {
        const isRental = c.itemType === 'RENTAL_PRODUCT';
        const price = isRental
          ? Number(c.rentalRate ?? c.basePrice ?? c.startingPriceAt ?? 0)
          : Number(c.startingPriceAt ?? c.basePrice ?? 0);
        const durationLabel = isRental
          ? (c.rentalBillingLabel || (c.rentalDurationValue ? `${c.rentalDurationValue} ${(c.rentalDurationUnit || 'days').toLowerCase()}` : 'rental'))
          : (c.durationMinutes ? `${c.durationMinutes} min` : undefined);
        map.set(c.id, {
          id: c.id,
          name: c.name,
          itemType: isRental ? 'RENTAL_PRODUCT' : 'SERVICE',
          category: c.category || 'Services',
          sku: c.sku,
          price,
          durationLabel
        });
      });

    services.forEach(s => {
      if (map.has(s.id)) return;
      const cleanName = s.label.replace(/\s*\((?:Starting at ₹[^)]+|Custom Services|[^)]+)\)\s*$/i, '').trim() || s.label;
      const alreadyByName = Array.from(map.values()).some(v => v.name.toLowerCase() === cleanName.toLowerCase());
      if (!alreadyByName) {
        map.set(s.id, {
          id: s.id,
          name: cleanName,
          itemType: 'SERVICE',
          category: 'Service',
          price: 0
        });
      }
    });

    return Array.from(map.values());
  }, [catalogItems, services]);

  const computeServicesSum = (serviceIds: string[] = [], addons: CustomServiceAddon[] = []) => {
    const catSum = serviceIds.reduce((sum, id) => {
      const opt = resolvedCatalogOptions.find(o => o.id === id);
      return sum + (opt?.price || 0);
    }, 0);
    const addonSum = addons.reduce((sum, a) => sum + (Number(a.price) || 0), 0);
    return catSum + addonSum;
  };

  const getServiceLabel = (serviceId: string) => {
    const catFound = resolvedCatalogOptions.find(c => c.id === serviceId);
    if (catFound) return catFound.name;
    const found = services.find(s => s.id === serviceId);
    return found ? found.label.replace(/\s*\(Custom Services\)\s*$/i, '') : serviceId.replace(/_/g, ' ');
  };

  const formatServicesList = (serviceIds: string[] = [], addons: CustomServiceAddon[] = []) => {
    const labels = [
      ...(serviceIds || []).filter(id => id && id !== 'CUSTOM_ADDON').map(id => getServiceLabel(id)),
      ...(addons || []).map(a => a.name).filter(Boolean)
    ];
    if (labels.length === 0) return 'Requested Services';
    if (labels.length === 1) return labels[0];
    return labels.slice(0, -1).join(', ') + ' & ' + labels[labels.length - 1];
  };

  const buildGreetingText = (lead: Lead) => {
    const svcList = lead.servicesInterested && lead.servicesInterested.length > 0
      ? lead.servicesInterested
      : (lead.serviceType ? [lead.serviceType] : []);
    const servicesText = formatServicesList(svcList, lead.customServiceAddons || []);
    const company = activeOrganization?.name || 'our company';
    const clientNameTarget = lead.businessName ? `${lead.businessName}` : `${lead.leadName}`;
    const specialist = lead.assignedManager?.name || 'our dedicated specialist';

    return `Dear ${lead.leadName},\n\nThank you for reaching out to *${company}* regarding *${servicesText}* for *${clientNameTarget}*! 🚀\n\nOur team has received your inquiry and will be happy to assist you further. One of our specialists (${specialist}) will connect with you shortly.\n\nIf you have any specific requirements or notes to share in the meantime, please feel free to reply directly here.\n\nWarm regards,\n*${company}*\nCustomer Support & Operations`;
  };

  const openGreetingModal = (lead: Lead) => {
    setGreetingLead(lead);
    setGreetingMessage(buildGreetingText(lead));
    setGreetingAutoMarkContacted(lead.leadStage === 'NEW');
  };

  const handleDispatchGreeting = async () => {
    if (!greetingLead) return;
    setIsSendingGreeting(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const cleanPhone = greetingLead.whatsappNumber.replace(/\D/g, '');
      const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(greetingMessage)}`;

      // 1. Dispatch & log to WhatsApp API route
      await fetch('/api/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: greetingLead.whatsappNumber,
          recipientName: `${greetingLead.leadName} (${greetingLead.businessName})`,
          recipientType: 'CLIENT',
          eventType: 'LEAD_WELCOME',
          message: greetingMessage
        })
      }).catch(() => null);

      // 2. Update Lead with greeting state & optionally transition to CONTACTED
      const patchData: Record<string, any> = {
        isGreetingSent: true,
        greetingSentAt: new Date().toISOString()
      };
      if (greetingAutoMarkContacted && greetingLead.leadStage === 'NEW') {
        patchData.leadStage = 'CONTACTED';
        patchData.contactedDate = greetingLead.contactedDate || todayStr;
      }

      const res = await fetch(`/api/leads/${greetingLead.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patchData)
      });
      const data = await res.json();
      if (data.success) {
        setLeads(prev => prev.map(l => l.id === greetingLead.id ? data.data : l));
        const companyName = activeOrganization?.name || 'Company';
        setActionAlert(`✨ ${companyName} WhatsApp Greeting dispatched to ${greetingLead.leadName}!`);
        setTimeout(() => setActionAlert(null), 4000);
        window.dispatchEvent(new CustomEvent('crm-data-updated'));
      }

      // 3. Open WhatsApp Web or Mobile
      window.open(waUrl, '_blank');
      setGreetingLead(null);
    } catch (err) {
      console.error('Error dispatching greeting:', err);
      alert('Failed to dispatch greeting');
    } finally {
      setIsSendingGreeting(false);
    }
  };

  const toggleFormService = (serviceId: string) => {
    setFormData(prev => {
      const current = prev.servicesInterested || [];
      const exists = current.includes(serviceId);
      const updated = exists
        ? current.filter(id => id !== serviceId)
        : [...current, serviceId];
      const prevSum = computeServicesSum(current, prev.customServiceAddons || []);
      const nextSum = computeServicesSum(updated, prev.customServiceAddons || []);
      const shouldSyncDeal = !prev.estimatedDealValue || Number(prev.estimatedDealValue) === prevSum;
      return {
        ...prev,
        servicesInterested: updated,
        serviceType: (updated[0] || 'GENERAL_SERVICE') as ServiceType,
        estimatedDealValue: shouldSyncDeal ? (nextSum > 0 ? String(nextSum) : '') : prev.estimatedDealValue
      };
    });
  };

  const toggleEditFormService = (serviceId: string) => {
    setEditFormData(prev => {
      const current = prev.servicesInterested || [];
      const exists = current.includes(serviceId);
      const updated = exists
        ? current.filter(id => id !== serviceId)
        : [...current, serviceId];
      const prevSum = computeServicesSum(current, prev.customServiceAddons || []);
      const nextSum = computeServicesSum(updated, prev.customServiceAddons || []);
      const shouldSyncDeal = !prev.estimatedDealValue || Number(prev.estimatedDealValue) === prevSum;
      return {
        ...prev,
        servicesInterested: updated,
        serviceType: (updated[0] || 'GENERAL_SERVICE') as ServiceType,
        estimatedDealValue: shouldSyncDeal ? (nextSum > 0 ? String(nextSum) : '') : prev.estimatedDealValue
      };
    });
  };

  const removeCustomAddon = (mode: 'create' | 'edit', addonId: string) => {
    if (mode === 'create') {
      setFormData(prev => {
        const currentAddons = prev.customServiceAddons || [];
        const updatedAddons = currentAddons.filter(a => a.id !== addonId);
        const prevSum = computeServicesSum(prev.servicesInterested || [], currentAddons);
        const nextSum = computeServicesSum(prev.servicesInterested || [], updatedAddons);
        const shouldSyncDeal = !prev.estimatedDealValue || Number(prev.estimatedDealValue) === prevSum;
        return {
          ...prev,
          customServiceAddons: updatedAddons,
          estimatedDealValue: shouldSyncDeal ? (nextSum > 0 ? String(nextSum) : '') : prev.estimatedDealValue
        };
      });
    } else {
      setEditFormData(prev => {
        const currentAddons = prev.customServiceAddons || [];
        const updatedAddons = currentAddons.filter(a => a.id !== addonId);
        const prevSum = computeServicesSum(prev.servicesInterested || [], currentAddons);
        const nextSum = computeServicesSum(prev.servicesInterested || [], updatedAddons);
        const shouldSyncDeal = !prev.estimatedDealValue || Number(prev.estimatedDealValue) === prevSum;
        return {
          ...prev,
          customServiceAddons: updatedAddons,
          estimatedDealValue: shouldSyncDeal ? (nextSum > 0 ? String(nextSum) : '') : prev.estimatedDealValue
        };
      });
    }
  };

  // Lead Acquisition Source Analytics & Filters
  const [selectedSource, setSelectedSource] = useState<string>('ALL');
  const [showSourceChart, setShowSourceChart] = useState<boolean>(true);
  const [chartMetricMode, setChartMetricMode] = useState<'COUNT' | 'VALUE'>('COUNT');

  const sourceAnalytics = React.useMemo(() => {
    const stats: Record<string, { count: number; totalValue: number; wonCount: number; wonValue: number; referrers: string[] }> = {};

    LEAD_SOURCES.forEach(s => {
      stats[s.key] = { count: 0, totalValue: 0, wonCount: 0, wonValue: 0, referrers: [] };
    });

    leads.forEach(l => {
      const srcKey = l.source || 'WORD_OF_MOUTH';
      if (!stats[srcKey]) {
        stats[srcKey] = { count: 0, totalValue: 0, wonCount: 0, wonValue: 0, referrers: [] };
      }
      stats[srcKey].count += 1;
      stats[srcKey].totalValue += (Number(l.estimatedDealValue) || 0);
      if (l.leadStage === 'WON') {
        stats[srcKey].wonCount += 1;
        stats[srcKey].wonValue += (Number(l.estimatedDealValue) || 0);
      }
      if (l.referrerName && !stats[srcKey].referrers.includes(l.referrerName)) {
        stats[srcKey].referrers.push(l.referrerName);
      }
    });

    const totalCount = leads.length;
    const totalPipeline = leads.reduce((sum, l) => sum + (Number(l.estimatedDealValue) || 0), 0);

    let topSourceByCount = { key: 'NONE', count: 0, label: 'None' };
    let topSourceByValue = { key: 'NONE', value: 0, label: 'None' };

    Object.entries(stats).forEach(([k, v]) => {
      const cfg = LEAD_SOURCES.find(s => s.key === k);
      if (v.count > topSourceByCount.count) {
        topSourceByCount = { key: k, count: v.count, label: cfg?.label || k };
      }
      if (v.totalValue > topSourceByValue.value) {
        topSourceByValue = { key: k, value: v.totalValue, label: cfg?.label || k };
      }
    });

    return {
      stats,
      totalCount,
      totalPipeline,
      topSourceByCount,
      topSourceByValue
    };
  }, [leads]);

  const fetchLeads = async () => {
    try {
      const savedOrgId = typeof window !== 'undefined' ? (localStorage.getItem('nearlook_active_org_id') || '') : '';
      const orgId = activeOrganization?.id || savedOrgId || '';
      if (!orgId) {
        setLeads([]);
        setServices([]);
        setCatalogItems([]);
        setLoading(false);
        return;
      }
      const queryParam = `?organizationId=${encodeURIComponent(orgId)}`;
      const headers: Record<string, string> = { 'x-organization-id': orgId };

      const [leadsRes, staffRes, servicesRes, catalogRes, clientsRes, projRes, quotesRes] = await Promise.all([
        fetch(`/api/leads${queryParam}`, { headers }).then(r => r.json()),
        fetch(`/api/staff${queryParam}`, { headers }).then(r => r.json()),
        fetch(`/api/services${queryParam}`, { headers }).then(r => r.json()).catch(() => ({ success: false, data: [] })),
        fetch(`/api/services/catalog${queryParam}`, { headers }).then(r => r.json()).catch(() => ({ success: false, data: [] })),
        fetch(`/api/clients${queryParam}`, { headers }).then(r => r.json()).catch(() => ({ success: false, data: [] })),
        fetch(`/api/projects${queryParam}`, { headers }).then(r => r.json()).catch(() => ({ success: false, data: [] })),
        fetch(`/api/quotations${queryParam}`, { headers }).then(r => r.json()).catch(() => ({ success: false, data: [] }))
      ]);
      if (leadsRes.success) setLeads(leadsRes.data);
      if (staffRes.success) setStaff(staffRes.data);
      if (servicesRes.success && Array.isArray(servicesRes.data)) {
        setServices(servicesRes.data.filter((s: AgencyService) => s.organizationId === orgId));
      } else {
        setServices([]);
      }
      if (catalogRes.success && Array.isArray(catalogRes.data)) {
        setCatalogItems(catalogRes.data.filter((c: ServiceCatalogueItem) => c.organizationId === orgId));
      } else {
        setCatalogItems([]);
      }
      if (clientsRes?.success && Array.isArray(clientsRes.data)) {
        setClients(clientsRes.data);
      }
      if (projRes?.success && Array.isArray(projRes.data)) {
        setProjects(projRes.data);
      }
      if (quotesRes?.success && Array.isArray(quotesRes.data)) {
        setQuotations(quotesRes.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectExistingClient = (clientId: string) => {
    const selectedClient = clients.find(c => c.id === clientId);
    if (selectedClient) {
      setFormData(prev => ({
        ...prev,
        clientId: selectedClient.id,
        businessName: selectedClient.businessName,
        leadName: selectedClient.contactName,
        whatsappNumber: selectedClient.whatsappNumber,
        email: selectedClient.email || '',
        address: selectedClient.address || selectedClient.city || ''
      }));
    } else {
      setFormData(prev => ({ ...prev, clientId: '' }));
    }
  };

  const handleSelectExistingClientForEdit = (clientId: string) => {
    const selectedClient = clients.find(c => c.id === clientId);
    if (selectedClient) {
      setEditFormData(prev => ({
        ...prev,
        clientId: selectedClient.id,
        businessName: selectedClient.businessName,
        leadName: selectedClient.contactName,
        whatsappNumber: selectedClient.whatsappNumber,
        email: selectedClient.email || '',
        address: selectedClient.address || selectedClient.city || ''
      }));
    } else {
      setEditFormData(prev => ({ ...prev, clientId: '' }));
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [activeOrganization?.id]);

  // Real-time synchronization across CRM pages & AI Copilot
  useEffect(() => {
    const handleCrmUpdate = () => {
      fetchLeads();
    };
    window.addEventListener('crm-data-updated', handleCrmUpdate);
    return () => window.removeEventListener('crm-data-updated', handleCrmUpdate);
  }, [activeOrganization?.id]);

  // Keep details modal synchronized when leads data updates
  useEffect(() => {
    if (selectedDetailLead) {
      const updated = leads.find(l => l.id === selectedDetailLead.id);
      if (updated) setSelectedDetailLead(updated);
    }
  }, [leads]);

  const handleAddNewService = async (mode: 'create' | 'edit' = 'create') => {
    const trimmed = newServiceName.trim();
    if (!trimmed) return;
    const addonPrice = Math.max(0, Number(newServicePrice) || 0);
    const addonNotes = newServiceNotes.trim();
    setIsSavingService(true);
    try {
      // Check if an exact catalogue service already exists when trying to save permanently
      const existingCatalog = resolvedCatalogOptions.find(s => s.name.toLowerCase() === trimmed.toLowerCase());
      if (existingCatalog) {
        if (mode === 'create') {
          setFormData(prev => {
            const updated = Array.from(new Set([...(prev.servicesInterested || []), existingCatalog.id]));
            const prevSum = computeServicesSum(prev.servicesInterested || [], prev.customServiceAddons || []);
            const nextSum = computeServicesSum(updated, prev.customServiceAddons || []);
            const shouldSyncDeal = !prev.estimatedDealValue || Number(prev.estimatedDealValue) === prevSum;
            return {
              ...prev,
              serviceType: updated[0] as ServiceType,
              servicesInterested: updated,
              estimatedDealValue: shouldSyncDeal && nextSum > 0 ? String(nextSum) : prev.estimatedDealValue
            };
          });
        } else {
          setEditFormData(prev => {
            const updated = Array.from(new Set([...(prev.servicesInterested || []), existingCatalog.id]));
            const prevSum = computeServicesSum(prev.servicesInterested || [], prev.customServiceAddons || []);
            const nextSum = computeServicesSum(updated, prev.customServiceAddons || []);
            const shouldSyncDeal = !prev.estimatedDealValue || Number(prev.estimatedDealValue) === prevSum;
            return {
              ...prev,
              serviceType: updated[0] as ServiceType,
              servicesInterested: updated,
              estimatedDealValue: shouldSyncDeal && nextSum > 0 ? String(nextSum) : prev.estimatedDealValue
            };
          });
        }
        setIsAddingService(false);
        setNewServiceName('');
        setNewServicePrice('');
        setNewServiceNotes('');
        setSaveAddonToCatalog(false);
        return;
      }

      const savedOrgId = typeof window !== 'undefined' ? (localStorage.getItem('nearlook_active_org_id') || '') : '';
      const orgId = activeOrganization?.id || savedOrgId || '';
      if (saveAddonToCatalog && orgId) {
        // Explicitly save to Master Service Catalogue as requested
        const res = await fetch('/api/services/catalog', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-organization-id': orgId
          },
          body: JSON.stringify({
            organizationId: orgId,
            name: trimmed,
            category: 'Custom Services',
            description: addonNotes || `Custom service: ${trimmed}`,
            pricingType: 'FIXED',
            basePrice: addonPrice,
            startingPriceAt: addonPrice,
            requiresAppointmentSlot: false,
            taxRatePercent: 18,
            status: 'ACTIVE'
          })
        });
        const data = await res.json();
        if (data.success && data.data) {
          setCatalogItems(prev => [...prev, data.data]);
          const updater = (prev: any) => {
            const updated = Array.from(new Set([...(prev.servicesInterested || []), data.data.id]));
            const prevSum = computeServicesSum(prev.servicesInterested || [], prev.customServiceAddons || []);
            const nextSum = prevSum + addonPrice;
            const shouldSyncDeal = !prev.estimatedDealValue || Number(prev.estimatedDealValue) === prevSum;
            return {
              ...prev,
              serviceType: (updated[0] || data.data.id) as ServiceType,
              servicesInterested: updated,
              estimatedDealValue: shouldSyncDeal && nextSum > 0 ? String(nextSum) : prev.estimatedDealValue
            };
          };
          if (mode === 'create') setFormData(updater);
          else setEditFormData(updater);
          setActionAlert(`✨ "${trimmed}" saved to your Service Catalogue & selected!`);
        }
      } else {
        // Default: keep Master Catalogue clean; attach as a one-off Custom Add-on on this Lead only
        const newAddon: CustomServiceAddon = {
          id: `addon-${Date.now()}`,
          name: trimmed,
          price: addonPrice,
          ...(addonNotes ? { notes: addonNotes } : {}),
          itemType: 'ADD_ON'
        };
        const updater = (prev: any) => {
          const prevAddons = prev.customServiceAddons || [];
          const nextAddons = [...prevAddons, newAddon];
          const prevSum = computeServicesSum(prev.servicesInterested || [], prevAddons);
          const nextSum = computeServicesSum(prev.servicesInterested || [], nextAddons);
          const shouldSyncDeal = !prev.estimatedDealValue || Number(prev.estimatedDealValue) === prevSum;
          return {
            ...prev,
            customServiceAddons: nextAddons,
            estimatedDealValue: shouldSyncDeal && nextSum > 0 ? String(nextSum) : prev.estimatedDealValue
          };
        };
        if (mode === 'create') setFormData(updater);
        else setEditFormData(updater);
        setActionAlert(`✨ Custom add-on "${trimmed}" attached to this enquiry!`);
      }

      setTimeout(() => setActionAlert(null), 3500);
      setIsAddingService(false);
      setNewServiceName('');
      setNewServicePrice('');
      setNewServiceNotes('');
      setSaveAddonToCatalog(false);
    } catch (e) {
      console.error('Error adding service:', e);
    } finally {
      setIsSavingService(false);
    }
  };

  const handleStageChange = async (leadId: string, newStage: LeadStage) => {
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadStage: newStage })
      });
      const data = await res.json();
      if (data.success) {
        setLeads(prev => prev.map(l => l.id === leadId ? { ...l, leadStage: newStage } : l));
        setActionAlert(`Lead status moved to ${newStage.replace('_', ' ')}!`);
        setTimeout(() => setActionAlert(null), 3500);

        // When lead is won: Ask whether to add into active Projects automatically!
        if (newStage === 'WON') {
          const targetLead = leads.find(l => l.id === leadId);
          if (targetLead) {
            setLeadToConvert(targetLead);
            setShowConvertModal(true);
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmConvertToProject = async () => {
    if (!leadToConvert) return;
    try {
      setIsConverting(true);
      let domain: 'SOFTWARE' | 'WEB' | 'AI' | 'MARKETING' = 'SOFTWARE';
      const svc = (leadToConvert.serviceInterested || leadToConvert.serviceType || '').toLowerCase();
      if (svc.includes('web') || svc.includes('shopify') || svc.includes('portal')) domain = 'WEB';
      else if (svc.includes('ai') || svc.includes('automation') || svc.includes('bot')) domain = 'AI';
      else if (svc.includes('social') || svc.includes('marketing') || svc.includes('ad')) domain = 'MARKETING';

      const totalVal = Number(leadToConvert.estimatedDealValue) || 150000;
      const budgetVal = Math.round(totalVal * 0.7);

      const projRes = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `${leadToConvert.businessName} - ${leadToConvert.serviceInterested || 'Service Delivery Scope'}`,
          clientName: leadToConvert.businessName,
          clientContact: leadToConvert.contactName,
          clientEmail: leadToConvert.email,
          clientPhone: leadToConvert.whatsappNumber,
          domain,
          techStack: '',
          totalValue: totalVal,
          budget: budgetVal,
          advanceRequired: Math.round(totalVal * 0.4),
          startDate: new Date().toISOString().split('T')[0],
          dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: 'IN_PROGRESS',
          description: `Converted from Won Lead: ${leadToConvert.businessName}. Contact: ${leadToConvert.contactName} (${leadToConvert.whatsappNumber}). Scope: ${leadToConvert.serviceInterested || 'Full Execution'}.`,
          assignedLeadName: leadToConvert.assignedStaffName || 'Operations Lead',
          milestones: [
            { id: `m1-${Date.now()}`, title: 'Phase 1: Kickoff, Preparation & Requirement Setup', amount: Math.round(totalVal * 0.3), status: 'PENDING' },
            { id: `m2-${Date.now()}`, title: 'Phase 2: Core Service Execution & Fulfillment', amount: Math.round(totalVal * 0.4), status: 'PENDING' },
            { id: `m3-${Date.now()}`, title: 'Phase 3: Quality Review & Final Handover', amount: Math.round(totalVal * 0.3), status: 'PENDING' }
          ]
        })
      });

      const projData = await projRes.json();
      if (projData.success && projData.data) {
        setShowConvertModal(false);
        window.dispatchEvent(new CustomEvent('crm-data-updated'));
        window.location.href = `/projects?viewProjectId=${projData.data.id}`;
      } else {
        alert(projData.error || 'Failed to convert project');
      }
    } catch (e) {
      console.error(e);
      alert('Error creating project from lead');
    } finally {
      setIsConverting(false);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const isB2C = formData.customerType === 'INDIVIDUAL';
      const cleanLeadName = formData.leadName.trim();
      const cleanPhone = formData.whatsappNumber.trim();
      if (!cleanLeadName) {
        alert('Please enter Customer / Contact Person Name');
        setSubmitting(false);
        return;
      }
      if (!cleanPhone) {
        alert('Please enter WhatsApp Phone Number');
        setSubmitting(false);
        return;
      }

      const finalBusinessName = isB2C
        ? (cleanLeadName || 'Individual Customer')
        : (formData.businessName.trim() || cleanLeadName || 'Company');
      const finalBusinessCategory = isB2C
        ? 'Individual / B2C'
        : (formData.businessCategory || 'Retail & E-Commerce');

      const selectedSvcs = formData.servicesInterested && formData.servicesInterested.length > 0
        ? formData.servicesInterested
        : (formData.serviceType ? [formData.serviceType] : []);
      const orgId = activeOrganization?.id || '';

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(orgId ? { 'x-organization-id': orgId } : {})
        },
        body: JSON.stringify({
          ...formData,
          leadName: cleanLeadName,
          businessName: finalBusinessName,
          businessCategory: finalBusinessCategory,
          customerType: formData.customerType,
          clientType: isB2C ? 'B2C' : 'B2B',
          organizationId: orgId,
          serviceType: (selectedSvcs[0] || (formData.customServiceAddons?.length ? 'CUSTOM_ADDON' : 'GENERAL_SERVICE')) as ServiceType,
          servicesInterested: selectedSvcs,
          customServiceAddons: formData.customServiceAddons || [],
          estimatedDealValue: formData.estimatedDealValue ? Number(formData.estimatedDealValue) : 0
        })
      });
      const data = await res.json();
      if (data.success) {
        setLeads(prev => [data.data, ...prev]);
        setIsModalOpen(false);
        setClientSelectionMode('NEW');
        setServiceSearch('');
        setServiceTypeFilter('ALL');
        setIsAddingService(false);
        setFormData({
          customerType: 'INDIVIDUAL',
          clientId: '',
          leadName: '',
          businessName: '',
          businessCategory: 'Retail & E-Commerce',
          address: '',
          whatsappNumber: '',
          email: '',
          serviceType: '' as ServiceType,
          servicesInterested: [],
          customServiceAddons: [],
          leadStage: 'NEW',
          source: 'WORD_OF_MOUTH',
          referrerName: '',
          estimatedDealValue: '',
          leadGeneratedDate: new Date().toISOString().split('T')[0],
          contactedDate: '',
          nextFollowUpDate: '',
          followUpNotes: '',
          notes: '',
          assignedTeam: dynamicTeams[0]?.key || 'OPERATIONS',
          assignedManagerId: ''
        });
        setActionAlert(
          data.data.nextFollowUpDate
            ? `Lead created! Follow-up task auto-added to Google Calendar for ${data.data.nextFollowUpDate}.`
            : '✨ New lead registered! Click "Send WhatsApp Greeting" to send the client welcome message.'
        );
        setTimeout(() => setActionAlert(null), 5000);
        window.dispatchEvent(new CustomEvent('crm-data-updated'));
      } else {
        alert(data.error || 'Failed to save lead');
      }
    } catch (e: any) {
      console.error('Error saving lead:', e);
      alert(`Error saving lead: ${e?.message || 'Network or server error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (lead: Lead) => {
    setEditingLead(lead);
    const existingSvcs = lead.servicesInterested && lead.servicesInterested.length > 0
      ? lead.servicesInterested
      : (lead.serviceType ? [lead.serviceType] : []);

    const matchedAssignedStaff = staff.find(s => s.id === lead.assignedManagerId);
    const resolvedTeam = lead.assignedTeam && lead.assignedTeam !== 'WEB_DEVELOPMENT'
      ? lead.assignedTeam
      : (matchedAssignedStaff?.team || dynamicTeams[0]?.key || 'OPERATIONS');

    setEditFormData({
      clientId: (lead as any).clientId || '',
      leadName: lead.leadName,
      businessName: lead.businessName,
      businessCategory: lead.businessCategory || 'Retail & E-Commerce',
      address: lead.address || '',
      whatsappNumber: lead.whatsappNumber,
      email: lead.email || '',
      serviceType: lead.serviceType,
      servicesInterested: existingSvcs,
      customServiceAddons: lead.customServiceAddons ? [...lead.customServiceAddons] : [],
      leadStage: lead.leadStage,
      source: lead.source || 'WORD_OF_MOUTH',
      referrerName: lead.referrerName || '',
      estimatedDealValue: lead.estimatedDealValue ? String(lead.estimatedDealValue) : '',
      leadGeneratedDate: lead.leadGeneratedDate || (lead.createdAt ? lead.createdAt.split('T')[0] : new Date().toISOString().split('T')[0]),
      contactedDate: lead.contactedDate || '',
      nextFollowUpDate: lead.nextFollowUpDate || '',
      followUpNotes: lead.followUpNotes || '',
      notes: lead.notes || '',
      assignedTeam: resolvedTeam,
      assignedManagerId: lead.assignedManagerId || ''
    });
    setServiceSearch('');
    setServiceTypeFilter('ALL');
    setIsAddingService(false);
    setIsEditModalOpen(true);
  };

  const handleUpdateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLead) return;
    setSubmitting(true);
    try {
      const selectedSvcs = editFormData.servicesInterested && editFormData.servicesInterested.length > 0
        ? editFormData.servicesInterested
        : (editFormData.serviceType && editFormData.serviceType !== 'CUSTOM_ADDON' ? [editFormData.serviceType] : []);

      const res = await fetch(`/api/leads/${editingLead.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editFormData,
          serviceType: (selectedSvcs[0] || (editFormData.customServiceAddons?.length ? 'CUSTOM_ADDON' : 'GENERAL_SERVICE')) as ServiceType,
          servicesInterested: selectedSvcs,
          customServiceAddons: editFormData.customServiceAddons || [],
          estimatedDealValue: editFormData.estimatedDealValue ? Number(editFormData.estimatedDealValue) : 0
        })
      });
      const data = await res.json();
      if (data.success) {
        setLeads(prev => prev.map(l => l.id === editingLead.id ? data.data : l));
        setIsEditModalOpen(false);
        setEditingLead(null);
        setActionAlert(
          data.data.nextFollowUpDate
            ? `Lead updated! Follow-up synced to Google Calendar for ${data.data.nextFollowUpDate}.`
            : 'Lead updated successfully!'
        );
        setTimeout(() => setActionAlert(null), 3500);
        window.dispatchEvent(new CustomEvent('crm-data-updated'));
      } else {
        alert(data.error || 'Failed to update lead');
      }
    } catch (e) {
      console.error(e);
      alert('Error updating lead');
    } finally {
      setSubmitting(false);
    }
  };

  const openQuickFollowUp = (lead: Lead) => {
    setQuickFollowUpLead(lead);
    setQuickFollowUpDate(lead.nextFollowUpDate || new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setQuickFollowUpNotes(lead.followUpNotes || '');
  };

  const handleSaveQuickFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickFollowUpLead) return;
    setIsSavingFollowUp(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const contactedDate = quickFollowUpLead.contactedDate || todayStr;
      const newStage = quickFollowUpLead.leadStage === 'NEW' ? 'CONTACTED' : quickFollowUpLead.leadStage;

      const res = await fetch(`/api/leads/${quickFollowUpLead.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nextFollowUpDate: quickFollowUpDate,
          followUpNotes: quickFollowUpNotes,
          contactedDate,
          leadStage: newStage
        })
      });
      const data = await res.json();
      if (data.success) {
        setLeads(prev => prev.map(l => l.id === quickFollowUpLead.id ? data.data : l));
        setActionAlert(`📅 Follow-up scheduled for ${quickFollowUpDate}! Auto-synced to Google Calendar checklist.`);
        setTimeout(() => setActionAlert(null), 4000);
        setQuickFollowUpLead(null);
        window.dispatchEvent(new CustomEvent('crm-data-updated'));
      } else {
        alert(data.error || 'Failed to schedule follow-up');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving follow-up');
    } finally {
      setIsSavingFollowUp(false);
    }
  };

  const handleDeleteLead = async (lead: Lead) => {
    if (!confirm(`Are you sure you want to delete lead "${lead.businessName}"? This action cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/leads/${lead.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setLeads(prev => prev.filter(l => l.id !== lead.id));
        setActionAlert(`Lead "${lead.businessName}" deleted successfully.`);
        setTimeout(() => setActionAlert(null), 3500);
      } else {
        alert(data.error || 'Failed to delete lead');
      }
    } catch (e) {
      console.error(e);
      alert('Error deleting lead');
    }
  };

  const handleSendProposalWhatsApp = async (lead: Lead) => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : (process.env.NEXT_PUBLIC_APP_URL || 'https://services.nearlook.in');
    const text = `🚀 Great news ${lead.leadName}! Your customized proposal for ${lead.businessName} (₹${lead.estimatedDealValue.toLocaleString('en-IN')}) has been compiled.\n\nReview proposal & scope here: ${baseUrl}/quotations?leadId=${lead.id}\n\nLet us know your availability for a 15-minute walkthrough!`;
    const waUrl = getWhatsAppDirectUrl(lead.whatsappNumber, text);

    try {
      await fetch('/api/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: lead.whatsappNumber,
          recipientName: `${lead.leadName} (${lead.businessName})`,
          recipientType: 'CLIENT',
          eventType: 'PROPOSAL_SENT',
          message: text
        })
      });
      handleStageChange(lead.id, 'PROPOSAL_SENT');
      setActionAlert(`Proposal triggered via WhatsApp Cloud API to ${lead.leadName}!`);
      setTimeout(() => setActionAlert(null), 3500);
      window.open(waUrl, '_blank');
    } catch (e) {
      console.error(e);
      window.open(waUrl, '_blank');
    }
  };

  // Open Consultation Notes (Phase 2 with RBAC check)
  const openConsultationNotes = async (lead: Lead) => {
    setActiveConsultationLead(lead);
    setLoadingNotes(true);
    try {
      const res = await fetch(`/api/leads/${lead.id}/consultation?staffId=${currentUser?.id || ''}&staffRole=${currentUser?.role || ''}`);
      const data = await res.json();
      if (data.success) {
        setConsultationNotes(data.notes || []);
      } else {
        setConsultationNotes([]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingNotes(false);
    }
  };

  const handleAddConsultationNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !activeConsultationLead) return;

    setSavingNote(true);
    try {
      const res = await fetch(`/api/leads/${activeConsultationLead.id}/consultation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: currentUser?.id || 'staff-1',
          authorName: currentUser?.name || 'Authorized Staff',
          authorRole: currentUser?.role || 'ADMIN',
          text: newNoteText.trim()
        })
      });
      const data = await res.json();
      if (data.success && data.note) {
        setConsultationNotes(prev => [...prev, data.note]);
        setNewNoteText('');
      } else {
        alert(data.error || 'Access denied: You are not assigned to this lead.');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSavingNote(false);
    }
  };

  // Check if current user is authorized to view/add consultation notes
  const isAuthorizedForConsultation = (lead: Lead) => {
    if (!currentUser) return false;
    if (currentUser.role === 'ADMIN' || currentUser.role === 'OWNER') return true;
    return lead.assignedManagerId === currentUser.id;
  };

  // Dynamic filter of staff based on selected team in modal
  const filteredStaffByTeam = staff.filter(s => s.team === formData.assignedTeam);

  const filteredLeads = leads.filter(l => {
    const matchesSearch =
      l.leadName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.whatsappNumber.includes(searchQuery) ||
      (l.referrerName && l.referrerName.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStage = selectedStage === 'ALL' || l.leadStage === selectedStage;
    const matchesSource = selectedSource === 'ALL' || (l.source || 'WORD_OF_MOUTH') === selectedSource;
    return matchesSearch && matchesStage && matchesSource;
  });

  const totalPipeline = leads
    .filter(l => l.leadStage !== 'LOST')
    .reduce((sum, l) => sum + l.estimatedDealValue, 0);

  const wonTotal = leads
    .filter(l => l.leadStage === 'WON')
    .reduce((sum, l) => sum + l.estimatedDealValue, 0);

  const renderServicesPicker = (mode: 'create' | 'edit') => {
    const activeData = mode === 'create' ? formData : editFormData;
    const selectedIds = activeData.servicesInterested || [];
    const customAddons = activeData.customServiceAddons || [];
    const totalCount = selectedIds.length + customAddons.length;
    const estimatedSum = computeServicesSum(selectedIds, customAddons);

    const filteredCatalog = resolvedCatalogOptions.filter(opt => {
      const matchesType = serviceTypeFilter === 'ALL' || opt.itemType === serviceTypeFilter;
      const q = serviceSearch.trim().toLowerCase();
      const matchesSearch = !q
        || opt.name.toLowerCase().includes(q)
        || opt.category.toLowerCase().includes(q)
        || (opt.sku && opt.sku.toLowerCase().includes(q));
      return matchesType && matchesSearch;
    });

    const toggleSvc = mode === 'create' ? toggleFormService : toggleEditFormService;
    const syncDealVal = () => {
      if (mode === 'create') {
        setFormData(prev => ({ ...prev, estimatedDealValue: estimatedSum > 0 ? String(estimatedSum) : '' }));
      } else {
        setEditFormData(prev => ({ ...prev, estimatedDealValue: estimatedSum > 0 ? String(estimatedSum) : '' }));
      }
    };

    return (
      <div className="p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1 min-w-0">
            <Layers className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span className="truncate">Catalogue &amp; Add-ons ({totalCount}) *</span>
          </label>

          {!isAddingService && (
            <button
              type="button"
              onClick={() => setIsAddingService(true)}
              className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-700 bg-orange-50 hover:bg-orange-100 px-2 py-1 rounded-lg border border-orange-200 transition cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus className="w-3 h-3" />
              <span>Custom Add-on</span>
            </button>
          )}
        </div>

        {/* Selected Chips Summary */}
        {totalCount > 0 && (
          <div className="flex flex-wrap items-center gap-1 p-1.5 bg-white border border-slate-200 rounded-lg">
            {selectedIds.map(id => {
              const opt = resolvedCatalogOptions.find(o => o.id === id);
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-orange-900 border border-orange-200"
                >
                  <span>{opt?.name || getServiceLabel(id)}</span>
                  {opt && opt.price > 0 && (
                    <span className="text-orange-700 font-mono">· ₹{opt.price.toLocaleString('en-IN')}</span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleSvc(id)}
                    className="text-orange-600 hover:text-rose-600 font-black ml-0.5 cursor-pointer"
                    title="Remove"
                  >
                    ×
                  </button>
                </span>
              );
            })}
            {customAddons.map(addon => (
              <span
                key={addon.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-900 border border-indigo-200"
              >
                <span>+ {addon.name}</span>
                {Number(addon.price) > 0 && (
                  <span className="text-indigo-700 font-mono">· ₹{Number(addon.price).toLocaleString('en-IN')}</span>
                )}
                <button
                  type="button"
                  onClick={() => removeCustomAddon(mode, addon.id)}
                  className="text-indigo-600 hover:text-rose-600 font-black ml-0.5 cursor-pointer"
                  title="Remove add-on"
                >
                  ×
                </button>
              </span>
            ))}
            {estimatedSum > 0 && Number(activeData.estimatedDealValue || 0) !== estimatedSum && (
              <button
                type="button"
                onClick={syncDealVal}
                className="ml-auto text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full cursor-pointer whitespace-nowrap"
              >
                Use Sum ₹{estimatedSum.toLocaleString('en-IN')}
              </button>
            )}
          </div>
        )}

        {/* Inline One-Off Custom Add-on Form */}
        {isAddingService && (
          <div className="p-2 bg-orange-50/90 border border-orange-300 rounded-lg space-y-1.5 animate-fadeIn">
            <div className="text-[10px] font-bold text-orange-900">Add Custom Service / Additional Work</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              <input
                type="text"
                autoFocus
                placeholder="e.g. Extra Saree Draping / Custom Edit"
                value={newServiceName}
                onChange={(e) => setNewServiceName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddNewService(mode);
                  } else if (e.key === 'Escape') {
                    setIsAddingService(false);
                  }
                }}
                className="sm:col-span-2 bg-white border border-orange-300 rounded-lg px-2 py-1 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <input
                type="number"
                min="0"
                placeholder="Price ₹ (Optional)"
                value={newServicePrice}
                onChange={(e) => setNewServicePrice(e.target.value)}
                className="bg-white border border-orange-300 rounded-lg px-2 py-1 text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveAddonToCatalog}
                  onChange={(e) => setSaveAddonToCatalog(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500"
                />
                <span>Also save to Catalogue for reuse</span>
              </label>
              <div className="flex items-center gap-1.5 ml-auto">
                <button
                  type="button"
                  onClick={() => { setIsAddingService(false); setNewServiceName(''); setNewServicePrice(''); setSaveAddonToCatalog(false); }}
                  className="px-2 py-1 text-slate-600 hover:text-slate-800 text-[10px] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleAddNewService(mode)}
                  disabled={!newServiceName.trim() || isSavingService}
                  className="px-2.5 py-1 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                >
                  {isSavingService ? 'Adding...' : 'Add Entry'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Search & Type Filter */}
        {resolvedCatalogOptions.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-1.5">
            <div className="relative flex-1 min-w-0">
              <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search catalogue service, rental or SKU..."
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg pl-6 pr-2 py-1 text-[11px] text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5 text-[10px] font-bold shrink-0 self-start">
              {([
                { k: 'ALL', l: 'All' },
                { k: 'SERVICE', l: 'Services' },
                { k: 'RENTAL_PRODUCT', l: 'Rentals' }
              ] as const).map(tab => (
                <button
                  key={tab.k}
                  type="button"
                  onClick={() => setServiceTypeFilter(tab.k)}
                  className={`px-2 py-0.5 rounded-md transition cursor-pointer ${serviceTypeFilter === tab.k
                    ? 'bg-orange-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  {tab.l}
                </button>
              ))}
            </div>
          </div>
        )}

        {resolvedCatalogOptions.length === 0 ? (
          <div className="p-3 bg-orange-50/50 border border-dashed border-orange-300 rounded-lg text-center space-y-1.5">
            <p className="text-[11px] font-bold text-slate-800">No Services or Rentals in Catalogue yet</p>
            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsAddingService(true)}
                className="px-2.5 py-1 bg-orange-600 text-white rounded-lg text-[11px] font-bold cursor-pointer"
              >
                + Add Custom Service
              </button>
              <Link href="/services" className="px-2.5 py-1 bg-white text-slate-700 border border-slate-200 rounded-lg text-[11px] font-bold">
                Open Catalogue ↗
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-0.5">
            {filteredCatalog.length === 0 ? (
              <p className="col-span-full text-center text-[11px] text-slate-400 py-3">
                No catalogue item matches &quot;{serviceSearch}&quot;. Use + Custom Add-on above.
              </p>
            ) : filteredCatalog.map(svc => {
              const isSelected = selectedIds.includes(svc.id);
              const isRental = svc.itemType === 'RENTAL_PRODUCT';
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => toggleSvc(svc.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-left border transition-all flex items-center justify-between gap-2 cursor-pointer ${isSelected
                    ? 'bg-orange-50 border-orange-500 text-orange-950 font-bold'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className={`text-[9px] font-black uppercase px-1 py-0.2 rounded shrink-0 ${isRental ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'}`}>
                        {isRental ? 'Rental' : 'Service'}
                      </span>
                      <span className="text-[11px] leading-tight truncate">{svc.name}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 truncate mt-0.5">
                      {svc.price > 0 ? `₹${svc.price.toLocaleString('en-IN')}` : 'Custom quote'}
                      {svc.durationLabel ? ` · ${svc.durationLabel}` : ''}
                      {svc.sku ? ` · ${svc.sku}` : ''}
                    </div>
                  </div>
                  <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${isSelected ? 'bg-orange-600 border-orange-600 text-white' : 'border-slate-300 bg-white'
                    }`}>
                    {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-3 sm:space-y-5 pb-12 animate-fadeIn">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-base sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-1.5 sm:gap-2">
            <Users className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 shrink-0" />
            <span>Leads</span>
          </h1>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setIsAnalyticsModalOpen(true)}
            className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-700 border border-slate-200 hover:border-orange-300 rounded-xl text-[11px] sm:text-xs font-bold shadow-xs transition-all min-w-0"
          >
            <BarChart3 className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span className="truncate">Origin Analytics</span>
            <span className="px-1.5 py-0.2 rounded-full bg-orange-100 text-orange-800 text-[10px] font-black shrink-0">
              {leads.length}
            </span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-[11px] sm:text-xs font-bold shadow-md shadow-orange-500/20 transition-all min-w-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Add New Lead</span>
          </button>
        </div>
      </div>

      {/* Action Alert Banner */}
      {actionAlert && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{actionAlert}</span>
        </div>
      )}

      {/* Pipeline Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
        <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm min-w-0">
          <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block truncate">Active Pipeline</span>
          <div className="mt-1 text-base sm:text-2xl font-black text-slate-900">
            {canViewFinancials ? `₹${totalPipeline.toLocaleString('en-IN')}` : '₹••••••'}
          </div>
          <span className="text-[10px] sm:text-[11px] text-orange-600 font-bold block truncate">{leads.filter(l => l.leadStage !== 'LOST').length} opportunities</span>
        </div>

        <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm min-w-0">
          <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block truncate">Won Clients</span>
          <div className="mt-1 text-base sm:text-2xl font-black text-emerald-600">
            {canViewFinancials ? `₹${wonTotal.toLocaleString('en-IN')}` : '₹••••••'}
          </div>
          <span className="text-[10px] sm:text-[11px] text-emerald-700 font-bold block truncate">Closed contracts</span>
        </div>

        <div className="col-span-2 sm:col-span-1 p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm min-w-0">
          <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block truncate">Assigned Team Routing</span>
          <div className="mt-1 text-xs sm:text-base font-bold text-slate-900 flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
            Dynamic Staff Filter
          </div>
          <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium block truncate">Automatic lead allocation by department</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-sm min-w-0 w-full">
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between w-full min-w-0">
          <div className="relative w-full sm:w-80 min-w-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by lead name, business, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* Source Filter Dropdown */}
          <select
            value={selectedSource}
            onChange={e => setSelectedSource(e.target.value)}
            className="w-full sm:w-auto bg-slate-50 text-slate-800 text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500"
          >
            <option value="ALL">All Sources ({leads.length})</option>
            {LEAD_SOURCES.map(src => {
              const count = sourceAnalytics.stats[src.key]?.count || 0;
              return (
                <option key={src.key} value={src.key}>{src.label} ({count})</option>
              );
            })}
          </select>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap w-full">
          <div className="flex items-center gap-1.5 flex-wrap w-full">
            <button
              onClick={() => setSelectedStage('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${selectedStage === 'ALL'
                ? 'bg-orange-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-orange-50 hover:text-orange-600'
                }`}
            >
              All Leads ({leads.length})
            </button>
            {STAGES.map(s => {
              const count = leads.filter(l => l.leadStage === s.key).length;
              return (
                <button
                  key={s.key}
                  onClick={() => setSelectedStage(s.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${selectedStage === s.key
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-orange-50 hover:text-orange-600'
                    }`}
                >
                  {s.label} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Leads Cards Grid - Compact 2-Column Mobile Layout */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
        {filteredLeads.map((lead) => {
          const stageObj = STAGES.find(s => s.key === lead.leadStage) || STAGES[0];
          const waChatUrl = getWhatsAppDirectUrl(lead.whatsappNumber, `Hi ${lead.leadName}, following up regarding ${lead.businessName} with Nearlook Mart Pvt Ltd.`);
          const isTodayFollowUp = lead.nextFollowUpDate === new Date().toISOString().split('T')[0];

          // Match Project if already created for this lead (exact, client, title, or typo-tolerant)
          const norm = (str?: string) => (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          const lBizNorm = norm(lead.businessName);
          const lNameNorm = norm(lead.leadName);

          const matchedProj = projects.find(p => {
            if (!p) return false;
            if ((p as any).leadId === lead.id) return true;
            if (lead.clientId && p.clientId === lead.clientId) return true;
            const pClientNorm = norm(p.clientName);
            const pTitleNorm = norm(p.title);
            if (lBizNorm && pClientNorm && (pClientNorm === lBizNorm || pClientNorm.includes(lBizNorm) || lBizNorm.includes(pClientNorm))) return true;
            if (lBizNorm && pTitleNorm && (pTitleNorm.includes(lBizNorm) || lBizNorm.includes(pTitleNorm))) return true;
            if (lNameNorm && pClientNorm && (pClientNorm === lNameNorm || pClientNorm.includes(lNameNorm) || lNameNorm.includes(pClientNorm))) return true;
            // Typo-tolerant: e.g. "kathikco" vs "karthikco"
            if (lBizNorm.length >= 5 && pClientNorm.length >= 5 && Math.abs(lBizNorm.length - pClientNorm.length) <= 2) {
              let diff = 0;
              const minLen = Math.min(lBizNorm.length, pClientNorm.length);
              for (let i = 0; i < minLen; i++) {
                if (lBizNorm[i] !== pClientNorm[i]) diff++;
              }
              if (diff <= 2) return true;
            }
            return false;
          });

          // Match Quotation if already created for this lead
          const matchedQuote = quotations.find(q => {
            if (!q) return false;
            if (q.leadId === lead.id) return true;
            const qBizNorm = norm(q.clientBusiness || (q as any).clientCompany);
            const qNameNorm = norm((q as any).clientName || (q as any).clientContact);
            if (lBizNorm && qBizNorm && (qBizNorm === lBizNorm || qBizNorm.includes(lBizNorm) || lBizNorm.includes(qBizNorm))) return true;
            if (lBizNorm && qNameNorm && (qNameNorm === lBizNorm || qNameNorm.includes(lBizNorm) || lBizNorm.includes(qNameNorm))) return true;
            if (lNameNorm && qNameNorm && (qNameNorm === lNameNorm || qNameNorm.includes(lNameNorm) || lNameNorm.includes(qNameNorm))) return true;
            // Typo-tolerant
            if (lBizNorm.length >= 5 && qBizNorm.length >= 5 && Math.abs(lBizNorm.length - qBizNorm.length) <= 2) {
              let diff = 0;
              const minLen = Math.min(lBizNorm.length, qBizNorm.length);
              for (let i = 0; i < minLen; i++) {
                if (lBizNorm[i] !== qBizNorm[i]) diff++;
              }
              if (diff <= 2) return true;
            }
            return false;
          });

          return (
            <div
              key={lead.id}
              className="bg-white border border-slate-200 hover:border-orange-400 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group overflow-hidden min-w-0"
            >
              <div className="min-w-0">
                {/* Top Row: Business Name, Stage & Deal Value */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
                      <h3 className="text-xs sm:text-base font-black text-slate-900 truncate max-w-full tracking-tight" title={lead.businessName}>
                        {lead.businessName}
                      </h3>
                      {/* Interactive Stage / Status Pop-down Selector */}
                      <select
                        value={lead.leadStage}
                        onChange={(e) => handleStageChange(lead.id, e.target.value as LeadStage)}
                        className={`text-[9px] sm:text-[10px] font-black px-1.5 sm:px-2 py-0.5 rounded-full border shrink-0 cursor-pointer focus:outline-none focus:ring-1 focus:ring-orange-400 ${stageObj.color}`}
                        title="Click to change live status directly"
                      >
                        {STAGES.map(s => (
                          <option key={s.key} value={s.key} className="bg-white text-slate-800 font-semibold">
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-500 font-medium truncate mt-0.5">
                      {lead.leadName}
                    </p>
                  </div>

                  {/* Deal Value */}
                  <div className="sm:text-right shrink-0">
                    <div className="text-xs sm:text-sm font-black text-slate-900">
                      {lead.estimatedDealValue
                        ? (canViewFinancials ? `₹${lead.estimatedDealValue.toLocaleString('en-IN')}` : 'Protected')
                        : 'TBD'}
                    </div>
                    <span className="hidden sm:inline text-[9px] uppercase font-bold text-slate-400 tracking-wider">Deal Value</span>
                  </div>
                </div>

                {/* Middle Row: Next Follow-up & Assigned Staff (hidden on compact mobile cards — visible in View popup) */}
                <div className="hidden sm:flex mt-3 pt-2.5 border-t border-slate-100 items-center justify-between gap-2 text-xs">
                  {/* Follow-up info */}
                  <div className="flex items-center gap-1.5 min-w-0">
                    <CalendarClock className={`w-3.5 h-3.5 shrink-0 ${isTodayFollowUp ? 'text-red-500 animate-pulse' : 'text-amber-500'}`} />
                    {lead.nextFollowUpDate ? (
                      <div className="flex items-center gap-1 truncate text-[11px]">
                        <span className="text-slate-500 font-medium">Follow-up:</span>
                        <span className={`font-bold ${isTodayFollowUp ? 'text-red-600' : 'text-slate-800'}`}>
                          {new Date(lead.nextFollowUpDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                        {isTodayFollowUp && (
                          <span className="px-1.5 py-0.2 bg-red-600 text-white rounded text-[8px] font-black uppercase">Today</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">No follow-up set</span>
                    )}
                    <button
                      type="button"
                      onClick={() => openQuickFollowUp(lead)}
                      className="ml-1 text-[10px] text-amber-700 hover:text-amber-900 font-bold underline cursor-pointer"
                      title="Reschedule follow-up date"
                    >
                      {lead.nextFollowUpDate ? 'Change' : '+ Set'}
                    </button>
                  </div>

                  {/* Assigned Staff */}
                  <div className="flex items-center gap-1.5 shrink-0 text-[11px]" title={`Assigned: ${lead.assignedManager?.name || 'Unassigned'}`}>
                    <div className="w-5 h-5 rounded-full bg-orange-100 text-orange-700 font-black text-[10px] flex items-center justify-center border border-orange-200">
                      {(lead.assignedManager?.name || 'U').charAt(0).toUpperCase()}
                    </div>
                    <span className="text-slate-700 font-semibold max-w-[85px] truncate">
                      {lead.assignedManager?.name?.split(' ')[0] || 'Unassigned'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Actions Row: Single View button on compact mobile, full controls on sm+ */}
              <div className="mt-2 sm:mt-3 pt-2 sm:pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5 w-full">
                {/* Primary "View" Button */}
                <button
                  type="button"
                  onClick={() => setSelectedDetailLead(lead)}
                  className="w-full sm:w-auto py-1 sm:py-1.5 px-2.5 bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-600 rounded-lg sm:rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1 border border-slate-200 hover:border-orange-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-orange-600" />
                  <span>View</span>
                </button>

                {/* Desktop/Tablet Inline Quick Controls (hidden on mobile; available inside View popup) */}
                <div className="hidden sm:flex flex-wrap items-center justify-between gap-1.5 flex-1">

                {/* Project Status & Action */}
                {matchedProj ? (
                  <Link
                    href={`/projects?viewProjectId=${matchedProj.id}`}
                    className="py-1.5 px-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[11px] font-black shadow-xs transition-all flex items-center justify-center gap-1 whitespace-nowrap shrink-0"
                    title={`Project active: ${matchedProj.title}`}
                  >
                    <span>📁 Project Created</span>
                  </Link>
                ) : lead.leadStage === 'WON' ? (
                  <Link
                    href={`/projects?createFromLead=${lead.id}`}
                    className="py-1.5 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[11px] font-black shadow-xs transition-all flex items-center justify-center gap-1 whitespace-nowrap shrink-0"
                    title="Directly Create Active Project"
                  >
                    <span>🚀 Create Project</span>
                  </Link>
                ) : null}

                {/* Quotation Status & Action (Edit if already exists, Create if new) */}
                {matchedQuote ? (
                  <Link
                    href={`/quotations?editId=${matchedQuote.id}`}
                    className="py-1.5 px-2.5 bg-amber-50 hover:bg-amber-600 text-amber-700 hover:text-white border border-amber-300 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1 whitespace-nowrap shrink-0"
                    title={`Edit Existing Quotation (${matchedQuote.quotationNumber})`}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Edit Quote</span>
                  </Link>
                ) : (
                  <Link
                    href={`/quotations?leadId=${lead.id}&leadName=${encodeURIComponent(lead.leadName)}&businessName=${encodeURIComponent(lead.businessName)}&phone=${encodeURIComponent(lead.whatsappNumber)}&dealValue=${lead.estimatedDealValue || 0}`}
                    className="p-1.5 rounded-xl bg-orange-50 hover:bg-orange-600 text-orange-600 hover:text-white border border-orange-200 transition-colors shrink-0"
                    title="Create Quotation"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                  </Link>
                )}

                <div className="flex items-center gap-1 shrink-0 ml-auto">
                  {/* Quick WhatsApp */}
                  <a
                    href={waChatUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-600 hover:text-white border border-emerald-200 transition-colors"
                    title="Direct WhatsApp Chat"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </a>

                  {/* Quick Edit */}
                  <button
                    onClick={() => openEditModal(lead)}
                    className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                    title="Edit Lead"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  {/* Quick Delete */}
                  <button
                    onClick={() => handleDeleteLead(lead)}
                    className="p-1.5 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 transition-colors"
                    title="Delete Lead"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* "View Details" Popup Modal */}
      {selectedDetailLead && (() => {
        const lead = selectedDetailLead;
        const stageObj = STAGES.find(s => s.key === lead.leadStage) || STAGES[0];
        const sourceCfg = LEAD_SOURCES.find(s => s.key === (lead.source || 'WORD_OF_MOUTH'));
        const SourceIcon = sourceCfg?.icon || Globe;
        const authorizedForNotes = isAuthorizedForConsultation(lead);
        const genDateStr = lead.leadGeneratedDate || (lead.createdAt ? lead.createdAt.split('T')[0] : '');
        const daysSinceGen = genDateStr ? getDaysCount(genDateStr) : 0;
        const waChatUrl = getWhatsAppDirectUrl(lead.whatsappNumber, `Hi ${lead.leadName}, following up regarding ${lead.businessName} with Nearlook Mart Pvt Ltd.`);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto animate-fadeIn">
            <div className="bg-white rounded-2xl sm:rounded-3xl max-w-xl w-full border border-slate-200 p-3 sm:p-5 shadow-2xl relative my-2 sm:my-6 text-slate-900 max-h-[94vh] flex flex-col">
              {/* Modal Header */}
              <div className="pb-2 sm:pb-3 border-b border-slate-100 shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-lg font-black text-slate-900 tracking-tight truncate min-w-0">
                    {lead.businessName || lead.leadName}
                  </h2>
                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <span className="text-xs sm:text-base font-black text-emerald-700 whitespace-nowrap">
                      {lead.estimatedDealValue
                        ? (canViewFinancials ? `₹${lead.estimatedDealValue.toLocaleString('en-IN')}` : 'Protected')
                        : 'TBD'}
                    </span>
                    <button
                      onClick={() => setSelectedDetailLead(null)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                      title="Close"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap mt-1">
                  <span className={`text-[9px] sm:text-[11px] font-bold px-1.5 py-0.5 rounded-md border whitespace-nowrap ${stageObj.color}`}>
                    {stageObj.label}
                  </span>
                  {lead.businessCategory && (
                    <span className="text-[9px] sm:text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 inline-flex items-center gap-1 whitespace-nowrap">
                      <Building className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                      {lead.businessCategory}
                    </span>
                  )}
                  <span className="text-[9px] text-slate-400 font-mono truncate max-w-[120px] sm:max-w-none">
                    #{lead.id}
                  </span>
                </div>
              </div>

              {/* Scrollable Body */}
              <div className="overflow-y-auto flex-1 py-2.5 sm:py-3.5 space-y-2 sm:space-y-3 pr-0.5 text-[11px] sm:text-xs">
                {/* Contact Information & Location (Compact 2-Col Brief Grid) */}
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2.5">
                  <div className="p-2 sm:p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1 min-w-0">
                    <h4 className="text-[9px] sm:text-[10px] uppercase font-black text-slate-400 tracking-wider">Contact</h4>
                    <div className="space-y-0.5 text-[10px] sm:text-xs">
                      <div className="flex items-center gap-1 min-w-0">
                        <Users className="w-3 h-3 text-orange-500 shrink-0" />
                        <strong className="text-slate-900 font-bold truncate">{lead.leadName}</strong>
                      </div>
                      <div className="flex items-center gap-1 min-w-0">
                        <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                        <a href={waChatUrl} target="_blank" rel="noreferrer" className="text-emerald-700 hover:text-emerald-900 font-bold underline truncate">
                          {lead.whatsappNumber}
                        </a>
                      </div>
                      {lead.email && (
                        <div className="flex items-center gap-1 min-w-0">
                          <Mail className="w-3 h-3 text-blue-500 shrink-0" />
                          <span className="text-slate-700 truncate">{lead.email}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-2 sm:p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1 min-w-0">
                    <h4 className="text-[9px] sm:text-[10px] uppercase font-black text-slate-400 tracking-wider">Assignment & Loc</h4>
                    <div className="space-y-0.5 text-[10px] sm:text-xs">
                      <div className="flex items-center gap-1 min-w-0">
                        <UserCheck className="w-3 h-3 text-purple-600 shrink-0" />
                        <strong className="text-slate-900 truncate">{lead.assignedManager?.name || 'Unassigned'}</strong>
                      </div>
                      <div className="flex items-center gap-1 min-w-0">
                        <Layers className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="text-slate-700 truncate">{formatTeamLabel(lead.assignedTeam, teamLabelMap)}</span>
                      </div>
                      <div className="flex items-start gap-1 min-w-0">
                        <MapPin className="w-3 h-3 text-amber-600 shrink-0 mt-0.5" />
                        <span className="text-slate-600 line-clamp-1">{lead.address || 'No address'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stage Progression & Timeline Tracker */}
                <div className="p-2 sm:p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] sm:text-xs font-bold text-slate-700">Stage:</span>
                      <select
                        value={lead.leadStage}
                        onChange={(e) => handleStageChange(lead.id, e.target.value as LeadStage)}
                        className="bg-white text-slate-900 text-[10px] sm:text-xs font-bold px-2 py-1 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        {STAGES.map(s => (
                          <option key={s.key} value={s.key}>{s.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-1 text-[10px] sm:text-xs text-slate-600 font-medium">
                      <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{genDateStr ? new Date(genDateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Recent'}</span>
                      <span>•</span>
                      <span className="text-orange-600 font-bold">{daysSinceGen === 0 ? 'Today' : `${daysSinceGen}d ago`}</span>
                    </div>
                  </div>

                  {/* Status Banner */}
                  <div>
                    {lead.leadStage === 'WON' ? (
                      <div className="px-2 py-1 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between gap-2 text-[10px] sm:text-xs">
                        <span className="font-bold text-emerald-800 flex items-center gap-1 min-w-0 truncate">
                          <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">
                            {lead.contactedDate
                              ? `Converted in ${getDaysCount(lead.contactedDate, lead.convertedDate)}d`
                              : `Converted in ${getDaysCount(genDateStr, lead.convertedDate)}d`}
                          </span>
                        </span>
                        <span className="font-black text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0">
                          Won Deal
                        </span>
                      </div>
                    ) : lead.contactedDate ? (
                      <div className="px-2 py-1 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between gap-2 text-[10px] sm:text-xs">
                        <span className="font-bold text-blue-900 flex items-center gap-1 min-w-0 truncate">
                          <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">Follow-up: {getDaysCount(lead.contactedDate)}d</span>
                        </span>
                        <span className="text-blue-700 font-semibold whitespace-nowrap shrink-0">
                          {new Date(lead.contactedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                    ) : (
                      <div className="px-2 py-1 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between gap-2 text-[10px] sm:text-xs">
                        <span className="font-bold text-amber-900 flex items-center gap-1 min-w-0 truncate">
                          <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="truncate">Pending First Contact</span>
                        </span>
                        <span className="text-amber-700 font-semibold whitespace-nowrap shrink-0">
                          {daysSinceGen === 0 ? 'New Today' : `${daysSinceGen}d queue`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Selected Services & Source Row */}
                <div className="p-2 sm:p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-[9px] sm:text-[10px] uppercase font-black text-slate-400 tracking-wider">Services & Source</h4>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                      <SourceIcon className={`w-3 h-3 ${sourceCfg?.color || 'text-slate-600'}`} />
                      {sourceCfg?.label || 'Direct'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(lead.servicesInterested && lead.servicesInterested.length > 0
                      ? lead.servicesInterested
                      : (lead.serviceType && lead.serviceType !== 'CUSTOM_ADDON' ? [lead.serviceType] : [])
                    ).map(svcId => (
                      <span
                        key={svcId}
                        className="text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 border border-orange-200 inline-flex items-center gap-1"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                        <span>{getServiceLabel(svcId)}</span>
                      </span>
                    ))}
                    {(lead.customServiceAddons || []).map(addon => (
                      <span
                        key={addon.id}
                        className="text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 inline-flex items-center gap-1"
                      >
                        <span className="text-indigo-500">+</span>
                        <span>{addon.name}</span>
                        {Number(addon.price) > 0 && <span className="font-mono text-[10px]">(₹{Number(addon.price).toLocaleString('en-IN')})</span>}
                      </span>
                    ))}
                  </div>
                  {lead.referrerName && (
                    <div className="text-[10px] text-slate-600">
                      Referrer: <span className="font-bold text-emerald-700">{lead.referrerName}</span>
                    </div>
                  )}
                </div>

                {/* Rental Booking Request Card (Accept with customizable deposit / Reject / Cancel) */}
                {lead.rentalReservationId && lead.rentalRequest && (() => {
                  const req = lead.rentalRequest;
                  const rStatus = (req.status || 'PENDING_APPROVAL').toUpperCase();
                  return (
                    <div className="p-2.5 bg-purple-50/90 border border-purple-200 rounded-xl space-y-2 text-[10px] sm:text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-purple-950 truncate">🏷️ {req.productTitle}</span>
                        <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase border shrink-0 ${
                          rStatus === 'RESERVED' || rStatus === 'PICKED_UP'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : rStatus === 'CANCELLED'
                              ? 'bg-rose-100 text-rose-700 border-rose-200'
                              : 'bg-amber-100 text-amber-900 border-amber-300'
                        }`}>
                          {rStatus === 'PENDING_APPROVAL' ? 'Pending Request' : rStatus === 'PICKED_UP' ? 'Out on Rent' : rStatus}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-[10px] text-purple-900">
                        <div>
                          <span className="text-purple-600 font-semibold block">Dates</span>
                          <strong className="font-mono">{req.pickupDate} → {req.returnDate}</strong>
                        </div>
                        <div>
                          <span className="text-purple-600 font-semibold block">Qty • Fee</span>
                          <strong className="font-mono">{req.quantity} pc{req.quantity > 1 ? 's' : ''} • ₹{Number(req.rentalAmount || 0).toLocaleString('en-IN')}</strong>
                        </div>
                      </div>
                      <div className="text-[10px] text-purple-800">
                        Refundable Deposit: <strong className="font-mono">₹{Number(req.securityDeposit || 0).toLocaleString('en-IN')}</strong>
                        <span className="text-purple-600"> (customizable on approval)</span>
                      </div>
                      {rStatus === 'PENDING_APPROVAL' && (
                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            type="button"
                            disabled={rentalActionBusy}
                            onClick={() => handleOpenRentalApprove(lead)}
                            className="flex-1 py-1 px-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-[10px] cursor-pointer"
                          >
                            Accept &amp; Reserve
                          </button>
                          <button
                            type="button"
                            disabled={rentalActionBusy}
                            onClick={() => {
                              if (window.confirm(`Reject rental request from ${lead.leadName}?`)) {
                                handleRentalLeadDecision(lead, 'CANCELLED');
                              }
                            }}
                            className="py-1 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-lg text-[10px] cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                      {rStatus === 'RESERVED' && (
                        <div className="pt-1">
                          <button
                            type="button"
                            disabled={rentalActionBusy}
                            onClick={() => {
                              if (window.confirm(`Cancel reservation for ${lead.leadName}? Dates ${req.pickupDate} → ${req.returnDate} will immediately reopen.`)) {
                                handleRentalLeadDecision(lead, 'CANCELLED');
                              }
                            }}
                            className="w-full py-1 px-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-lg text-[10px] cursor-pointer"
                          >
                            Cancel Reservation &amp; Free Dates
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Scheduled Follow-up & Google Calendar Sync */}
                <div className="p-2 sm:p-3 bg-amber-50/90 border border-amber-200 rounded-xl space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold text-amber-900 min-w-0">
                      <CalendarClock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      {lead.nextFollowUpDate ? (
                        <span className="truncate">
                          Follow-up: <strong>{new Date(lead.nextFollowUpDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
                          {lead.nextFollowUpDate === new Date().toISOString().split('T')[0] && (
                            <span className="ml-1.5 px-1.5 py-0.5 bg-red-600 text-white rounded text-[9px] font-black uppercase">Today</span>
                          )}
                        </span>
                      ) : (
                        <span className="text-slate-500 font-medium truncate">No follow-up set</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => openQuickFollowUp(lead)}
                      className="text-[10px] sm:text-xs font-bold text-amber-800 hover:text-amber-950 bg-amber-100 hover:bg-amber-200 px-2 py-0.5 rounded-lg border border-amber-300 transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {lead.nextFollowUpDate ? 'Reschedule' : 'Set Date'}
                    </button>
                  </div>
                  {lead.followUpNotes && (
                    <p className="text-[10px] sm:text-xs text-amber-800/90 italic pl-4 border-l-2 border-amber-300 line-clamp-2">
                      &quot;{lead.followUpNotes}&quot;
                    </p>
                  )}
                  {lead.nextFollowUpDate && (
                    <div className="flex items-center gap-1 text-[10px] text-emerald-700 font-semibold pl-4">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                      <span>Synced to Workflow Calendar & Tasks</span>
                    </div>
                  )}
                </div>

                {/* Confidential Consultation Notes Section */}
                <div className="p-2 sm:p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 font-bold text-[10px] sm:text-xs text-slate-800">
                      <FileText className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                      <span>Notes (Confidential)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openConsultationNotes(lead)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border flex items-center gap-1 whitespace-nowrap shrink-0 ${authorizedForNotes
                        ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                        : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                        }`}
                    >
                      {authorizedForNotes ? 'Open Notes' : 'Restricted'}
                      {!authorizedForNotes && <Lock className="w-2.5 h-2.5 text-slate-400" />}
                    </button>
                  </div>
                  {lead.notes ? (
                    <p className="text-[10px] sm:text-xs text-slate-600 bg-white p-2 rounded-lg border border-slate-200 leading-snug line-clamp-2">
                      {lead.notes}
                    </p>
                  ) : (
                    <p className="text-[10px] text-slate-400 italic">No consultation notes recorded yet.</p>
                  )}
                </div>

                {/* WhatsApp Greeting Dispatch */}
                {lead.isGreetingSent ? (
                  <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between gap-2 text-[10px] sm:text-xs">
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold min-w-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">Greeting Sent ({lead.greetingSentAt ? new Date(lead.greetingSentAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Logged'})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openGreetingModal(lead)}
                      className="text-[10px] font-bold text-emerald-700 hover:text-emerald-950 underline cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Resend
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openGreetingModal(lead)}
                    className="w-full py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[11px] font-bold shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-200" />
                    <span>Send WhatsApp Greeting</span>
                  </button>
                )}
              </div>

              {/* Modal Footer Controls (Compact Mobile Action Bar) */}
              <div className="pt-2 sm:pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      const l = lead;
                      setSelectedDetailLead(null);
                      openEditModal(l);
                    }}
                    className="py-1 px-2 sm:py-1.5 sm:px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] sm:text-xs font-bold transition-colors flex items-center gap-1 whitespace-nowrap"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      const l = lead;
                      setSelectedDetailLead(null);
                      handleDeleteLead(l);
                    }}
                    className="py-1 px-2 sm:py-1.5 sm:px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-[10px] sm:text-xs font-bold transition-colors flex items-center gap-1 whitespace-nowrap"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>

                <div className="flex items-center gap-1 flex-wrap justify-end">
                  <a
                    href={waChatUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="py-1 px-2 sm:py-1.5 sm:px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[10px] sm:text-xs font-bold border border-emerald-200 transition-colors flex items-center gap-1 whitespace-nowrap"
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </a>

                  {lead.leadStage === 'WON' ? (
                    <Link
                      href={`/projects?createFromLead=${lead.id}`}
                      className="py-1 px-2 sm:py-1.5 sm:px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] sm:text-xs font-bold shadow-sm transition-all flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>Create Project →</span>
                    </Link>
                  ) : (
                    <Link
                      href={`/quotations?leadId=${lead.id}&leadName=${encodeURIComponent(lead.leadName)}&businessName=${encodeURIComponent(lead.businessName)}&phone=${encodeURIComponent(lead.whatsappNumber)}&dealValue=${lead.estimatedDealValue || 0}`}
                      className="py-1 px-2 sm:py-1.5 sm:px-3 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-[10px] sm:text-xs font-bold shadow-sm transition-all flex items-center gap-1 whitespace-nowrap"
                    >
                      <FileSpreadsheet className="w-3 h-3" />
                      <span>Quote</span>
                    </Link>
                  )}

                  <button
                    onClick={() => setSelectedDetailLead(null)}
                    className="py-1 px-2 sm:py-1.5 sm:px-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-[10px] sm:text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Consultation Notes Modal / Drawer (Phase 2 with RBAC shield) */}
      {activeConsultationLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-1.5 sm:p-4 overflow-hidden animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl relative text-slate-900 flex flex-col max-h-[94vh] overflow-hidden">
            {/* Fixed Header */}
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 bg-white shrink-0">
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5 truncate">
                  <FileText className="w-4 h-4 text-orange-600 shrink-0" />
                  Consultation Notes
                </h2>
                <p className="text-[11px] text-slate-500 truncate max-w-xs">
                  Client: <strong className="text-slate-900">{activeConsultationLead.businessName}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveConsultationLead(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 text-sm font-bold transition-colors cursor-pointer shrink-0"
                title="Close"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto flex-1 p-3 sm:p-4 space-y-3">
              {/* RBAC Privacy Shield Check */}
              {!isAuthorizedForConsultation(activeConsultationLead) ? (
                <div className="my-4 p-5 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-2">
                  <ShieldAlert className="w-8 h-8 text-amber-600 mx-auto" />
                  <h3 className="font-bold text-amber-900 text-sm">Confidential Access Restricted</h3>
                  <p className="text-xs text-amber-800 leading-relaxed max-w-sm mx-auto">
                    Under Phase 2 RBAC policies, consultation notes are shielded. Only the assigned specialist (
                    <strong>{activeConsultationLead.assignedManager?.name || 'Assigned Lead'}</strong>) and Admin/Owner may view or record client consultation notes.
                  </p>
                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-slate-500">
                      Logged in as: {currentUser?.name} ({currentUser?.role})
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Notes History */}
                  <div className="space-y-3">
                    {loadingNotes ? (
                      <div className="text-center py-6 text-xs text-slate-400">Loading private notes...</div>
                    ) : consultationNotes.length === 0 ? (
                      <div className="text-center py-6 text-xs text-slate-400 bg-slate-50 rounded-xl border border-slate-100">
                        No consultation notes recorded yet for this client.
                      </div>
                    ) : (
                      consultationNotes.map((note) => (
                        <div key={note.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className="text-orange-700">{note.authorName} ({note.authorRole})</span>
                            <span className="text-slate-400">
                              {new Date(note.createdAt).toLocaleDateString()} {new Date(note.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">{note.text}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add New Note Form */}
                  <form onSubmit={handleAddConsultationNote} className="space-y-2 pt-2 border-t border-slate-100">
                    <label className="text-xs font-bold text-slate-700 block">
                      Record New Consultation Note:
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Enter discussion points, client budget alignment, technical needs..."
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={savingNote || !newNoteText.trim()}
                        className="px-4 py-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-orange-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        {savingNote ? 'Saving...' : 'Add Note to Lead File'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Fixed Footer */}
            <div className="flex items-center justify-end px-6 py-3.5 border-t border-slate-200 bg-slate-50 shrink-0">
              <button
                type="button"
                onClick={() => setActiveConsultationLead(null)}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Lead Modal in White/Orange (Phase 2) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-1.5 sm:p-4 overflow-hidden animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl relative max-h-[94vh] flex flex-col text-slate-900 overflow-hidden">
            {/* Slim Modal Header */}
            <div className="flex items-center justify-between px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 shrink-0 bg-white">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                    Capture New Lead
                  </h2>
                  <p className="text-[11px] text-slate-500 hidden sm:block truncate">
                    Contact details, services requested &amp; assignment
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Compact Scrollable Form Body */}
            <form id="create-lead-form" onSubmit={handleCreateLead} className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 text-xs">
              {/* SECTION 1: Customer & Account Details */}
              <div className="p-2.5 sm:p-3.5 bg-orange-50/40 border border-orange-200/80 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between border-b border-orange-200/60 pb-1.5">
                  <h3 className="text-[11px] font-bold text-orange-950 uppercase tracking-wider flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-orange-600" />
                    <span>Customer &amp; Account</span>
                  </h3>
                </div>

                {/* Compact B2C / B2B Toggle */}
                <div className="grid grid-cols-2 p-0.5 bg-white border border-orange-200 rounded-xl gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        customerType: 'INDIVIDUAL',
                        businessName: prev.businessName || prev.leadName || 'Individual Customer'
                      }));
                    }}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap truncate ${formData.customerType !== 'BUSINESS'
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                  >
                    <User className="w-3 h-3 shrink-0" />
                    <span>Individual (B2C)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, customerType: 'BUSINESS' }))}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap truncate ${formData.customerType === 'BUSINESS'
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                  >
                    <Building className="w-3 h-3 shrink-0" />
                    <span>Business (B2B)</span>
                  </button>
                </div>

                {/* Compact New vs Existing Client Toggle */}
                <div className="grid grid-cols-2 p-0.5 bg-white border border-orange-200 rounded-xl gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setClientSelectionMode('NEW');
                      setFormData(prev => ({ ...prev, clientId: '' }));
                      setDuplicateWarning(null);
                    }}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all text-center whitespace-nowrap truncate cursor-pointer ${clientSelectionMode === 'NEW'
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                  >
                    + New Client
                  </button>
                  <button
                    type="button"
                    onClick={() => setClientSelectionMode('EXISTING')}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 whitespace-nowrap truncate cursor-pointer ${clientSelectionMode === 'EXISTING'
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                  >
                    <Building2 className="w-3 h-3 shrink-0" />
                    <span>Existing ({clients.length})</span>
                  </button>
                </div>

                {/* Existing Client Picker */}
                {clientSelectionMode === 'EXISTING' && (
                  <div className="p-2.5 bg-white border border-orange-300 rounded-xl space-y-1 animate-fadeIn">
                    <label className="text-[11px] font-bold text-orange-950 flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-orange-600" />
                      <span>Select Existing Client</span>
                    </label>
                    <select
                      value={formData.clientId}
                      onChange={(e) => handleSelectExistingClient(e.target.value)}
                      className="w-full bg-orange-50/60 border border-orange-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="">-- Choose an Existing Client --</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.businessName} ({c.contactName} • {c.whatsappNumber})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Live Duplicate Client Warning Banner */}
                {duplicateWarning && clientSelectionMode === 'NEW' && (
                  <div className="p-2.5 bg-amber-50 border border-amber-300 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 animate-fadeIn text-amber-950">
                    <div className="text-[11px] min-w-0">
                      <strong className="font-bold">⚠️ Exists ({duplicateWarning.reason}): </strong>
                      <span>{duplicateWarning.client.businessName} ({duplicateWarning.client.whatsappNumber})</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setClientSelectionMode('EXISTING');
                          handleSelectExistingClient(duplicateWarning.client.id);
                          setDuplicateWarning(null);
                        }}
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                      >
                        Link Existing
                      </button>
                      <button
                        type="button"
                        onClick={() => setDuplicateWarning(null)}
                        className="p-1 text-amber-700 hover:bg-amber-200/60 rounded cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {formData.customerType === 'INDIVIDUAL' ? (
                    <>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                          Customer Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Ananya Sharma"
                          value={formData.leadName}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData(prev => ({
                              ...prev,
                              leadName: val,
                              businessName: val || 'Individual Client'
                            }));
                          }}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                          Address / Location
                        </label>
                        <input
                          type="text"
                          placeholder="Area / City (Optional)"
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                          Contact Person <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Contact person name"
                          value={formData.leadName}
                          onChange={(e) => setFormData({ ...formData, leadName: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                          Business Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Company / Studio name"
                          value={formData.businessName}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData({ ...formData, businessName: val });
                            if (clientSelectionMode === 'NEW') {
                              setDuplicateWarning(checkDuplicateClient(formData.whatsappNumber, val, formData.email));
                            }
                          }}
                          onBlur={() => {
                            if (clientSelectionMode === 'NEW') {
                              setDuplicateWarning(checkDuplicateClient(formData.whatsappNumber, formData.businessName, formData.email));
                            }
                          }}
                          className={`w-full bg-white border rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 ${duplicateWarning && duplicateWarning.field === 'business' ? 'border-amber-400' : 'border-slate-200'}`}
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                          Category <span className="text-rose-500">*</span>
                        </label>
                        <select
                          value={formData.businessCategory}
                          onChange={(e) => setFormData({ ...formData, businessCategory: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          {BUSINESS_CATEGORIES.map(cat => (
                            <option key={cat.id} value={cat.label}>{cat.label}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                          Business Address
                        </label>
                        <input
                          type="text"
                          placeholder="Area / City"
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                      WhatsApp <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765..."
                      value={formData.whatsappNumber}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({ ...formData, whatsappNumber: val });
                        if (clientSelectionMode === 'NEW') {
                          setDuplicateWarning(checkDuplicateClient(val, formData.businessName, formData.email));
                        }
                      }}
                      onBlur={() => {
                        if (clientSelectionMode === 'NEW') {
                          setDuplicateWarning(checkDuplicateClient(formData.whatsappNumber, formData.businessName, formData.email));
                        }
                      }}
                      className={`w-full bg-white border rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 ${duplicateWarning && duplicateWarning.field === 'phone' ? 'border-amber-400' : 'border-slate-200'}`}
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="name@mail.com"
                      value={formData.email}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({ ...formData, email: val });
                        if (clientSelectionMode === 'NEW') {
                          setDuplicateWarning(checkDuplicateClient(formData.whatsappNumber, formData.businessName, val));
                        }
                      }}
                      onBlur={() => {
                        if (clientSelectionMode === 'NEW') {
                          setDuplicateWarning(checkDuplicateClient(formData.whatsappNumber, formData.businessName, formData.email));
                        }
                      }}
                      className={`w-full bg-white border rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 ${duplicateWarning && duplicateWarning.field === 'email' ? 'border-amber-400' : 'border-slate-200'}`}
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: Services & Rentals from Catalogue + Custom Add-ons */}
              {renderServicesPicker('create')}

              {/* Deal Value & Lead Status (2-col compact row) */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Deal Value (₹)</label>
                  <input
                    type="number"
                    placeholder="Optional"
                    value={formData.estimatedDealValue}
                    onChange={(e) => setFormData({ ...formData, estimatedDealValue: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Lead Status</label>
                  <select
                    value={formData.leadStage}
                    onChange={(e) => setFormData({ ...formData, leadStage: e.target.value as LeadStage })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {STAGES.map(s => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Lead Dates (2-col compact row) */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Lead Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.leadGeneratedDate}
                    onChange={(e) => setFormData({ ...formData, leadGeneratedDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Contacted Date</label>
                  <input
                    type="date"
                    value={formData.contactedDate}
                    onChange={(e) => setFormData({ ...formData, contactedDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {/* Compact Follow-up Row */}
              <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1.5">
                <label className="text-[11px] font-bold text-amber-900 flex items-center gap-1">
                  <CalendarClock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Follow-up &amp; Calendar Sync</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    aria-label="Next Follow-up Date"
                    value={formData.nextFollowUpDate}
                    onChange={(e) => setFormData({ ...formData, nextFollowUpDate: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <input
                    type="text"
                    aria-label="Follow-up Notes"
                    placeholder="Callback reason..."
                    value={formData.followUpNotes}
                    onChange={(e) => setFormData({ ...formData, followUpNotes: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {/* Assigned Team & Staff (2-col compact row) */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <label className="text-[11px] font-bold text-slate-700">Department *</label>
                    <button
                      type="button"
                      onClick={() => setIsAddingTeam(!isAddingTeam)}
                      className="text-[10px] font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
                    >
                      {isAddingTeam ? 'Cancel' : '+ Add'}
                    </button>
                  </div>
                  {isAddingTeam ? (
                    <div className="flex gap-1">
                      <input
                        type="text"
                        value={newTeamName}
                        onChange={(e) => setNewTeamName(e.target.value)}
                        placeholder="Dept name"
                        className="flex-1 min-w-0 bg-white border border-orange-300 rounded-lg px-2 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddCustomTeam('create')}
                        className="px-2 py-1 bg-orange-600 text-white rounded-lg text-[10px] font-bold shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  ) : (
                    <select
                      value={formData.assignedTeam}
                      onChange={(e) => setFormData({
                        ...formData,
                        assignedTeam: e.target.value as StaffTeam,
                        assignedManagerId: ''
                      })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-semibold"
                    >
                      {dynamicTeams.map(t => (
                        <option key={t.key} value={t.key}>{t.label}</option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Assigned Staff *</label>
                  <select
                    value={formData.assignedManagerId}
                    onChange={(e) => {
                      const mgrId = e.target.value;
                      const picked = staff.find(s => s.id === mgrId);
                      setFormData(prev => ({
                        ...prev,
                        assignedManagerId: mgrId,
                        assignedTeam: (picked?.team || prev.assignedTeam) as StaffTeam
                      }));
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Select Staff</option>
                    {(filteredStaffByTeam.length > 0 ? filteredStaffByTeam : staff).map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({formatRoleLabel(s.role)})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Lead Source & Scope Notes */}
              <div className="space-y-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Acquisition Channel *</label>
                  <select
                    value={formData.source}
                    onChange={(e) => setFormData({ ...formData, source: e.target.value as LeadSource })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {LEAD_SOURCES.map(src => (
                      <option key={src.key} value={src.key}>{src.label}</option>
                    ))}
                  </select>
                </div>

                {(formData.source === 'CLIENT_REFERRAL' || formData.source === 'WORD_OF_MOUTH') && (
                  <div>
                    <label className="text-[11px] font-bold text-emerald-800 block mb-0.5">
                      {formData.source === 'CLIENT_REFERRAL' ? 'Referrer Name *' : 'Recommended By (Optional)'}
                    </label>
                    <input
                      type="text"
                      required={formData.source === 'CLIENT_REFERRAL'}
                      placeholder="Referrer / person name"
                      value={formData.referrerName}
                      onChange={(e) => setFormData({ ...formData, referrerName: e.target.value })}
                      className="w-full bg-white border border-emerald-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Scope &amp; Requirements</label>
                  <textarea
                    rows={2}
                    placeholder="Client requirements or notes..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            </form>

            {/* Slim Single-Line Footer */}
            <div className="flex items-center justify-end gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-200 shrink-0 bg-slate-50">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="create-lead-form"
                disabled={submitting}
                className="px-4 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold shadow-sm transition disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {submitting ? 'Saving...' : 'Save Lead'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Lead Modal */}
      {isEditModalOpen && editingLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-1.5 sm:p-4 overflow-hidden animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl relative max-h-[94vh] flex flex-col text-slate-900 overflow-hidden">
            {/* Slim Modal Header */}
            <div className="flex items-center justify-between px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 shrink-0 bg-white">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0">
                  <Pencil className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                    Edit Lead Details
                  </h2>
                  <p className="text-[11px] text-slate-500 hidden sm:block truncate">
                    Update deal details, client info &amp; specialist
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setIsEditModalOpen(false); setEditingLead(null); }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Compact Scrollable Form Body */}
            <form id="edit-lead-form" onSubmit={handleUpdateLead} className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 text-xs">
              <div className="p-2.5 sm:p-3.5 bg-orange-50/40 border border-orange-200/80 rounded-xl space-y-2.5">
                <div className="grid grid-cols-2 p-0.5 bg-white border border-orange-200 rounded-xl gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setClientSelectionMode('NEW');
                      setFormData(prev => ({ ...prev, clientId: '' }));
                      setDuplicateWarning(null);
                    }}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all text-center whitespace-nowrap truncate cursor-pointer ${clientSelectionMode === 'NEW'
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                  >
                    + New Client
                  </button>
                  <button
                    type="button"
                    onClick={() => setClientSelectionMode('EXISTING')}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 whitespace-nowrap truncate cursor-pointer ${clientSelectionMode === 'EXISTING'
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                  >
                    <Building2 className="w-3 h-3 shrink-0" />
                    <span>Existing ({clients.length})</span>
                  </button>
                </div>

                {clientSelectionMode === 'EXISTING' && (
                  <div className="p-2 bg-white border border-orange-300 rounded-xl space-y-1 animate-fadeIn">
                    <select
                      value={editFormData.clientId}
                      onChange={(e) => handleSelectExistingClientForEdit(e.target.value)}
                      className="w-full bg-orange-50/60 border border-orange-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="">-- Choose Existing Client --</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.businessName} ({c.contactName} • {c.whatsappNumber})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                      Contact Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editFormData.leadName}
                      onChange={(e) => setEditFormData({ ...editFormData, leadName: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                      Business Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editFormData.businessName}
                      onChange={(e) => setEditFormData({ ...editFormData, businessName: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Category *</label>
                    <select
                      value={editFormData.businessCategory}
                      onChange={(e) => setEditFormData({ ...editFormData, businessCategory: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      {BUSINESS_CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.label}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Address</label>
                    <input
                      type="text"
                      placeholder="Area / City"
                      value={editFormData.address}
                      onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">WhatsApp *</label>
                    <input
                      type="text"
                      required
                      value={editFormData.whatsappNumber}
                      onChange={(e) => setEditFormData({ ...editFormData, whatsappNumber: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Email</label>
                    <input
                      type="email"
                      value={editFormData.email}
                      onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Lead Stage</label>
                  <select
                    value={editFormData.leadStage}
                    onChange={(e) => setEditFormData({ ...editFormData, leadStage: e.target.value as LeadStage })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {STAGES.map(s => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Deal Value (₹)</label>
                  <input
                    type="number"
                    placeholder="Optional"
                    value={editFormData.estimatedDealValue}
                    onChange={(e) => setEditFormData({ ...editFormData, estimatedDealValue: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Lead Date</label>
                  <input
                    type="date"
                    value={editFormData.leadGeneratedDate}
                    onChange={(e) => setEditFormData({ ...editFormData, leadGeneratedDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Contacted Date</label>
                  <input
                    type="date"
                    value={editFormData.contactedDate}
                    onChange={(e) => setEditFormData({ ...editFormData, contactedDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1.5">
                <label className="text-[11px] font-bold text-amber-900 flex items-center gap-1">
                  <CalendarClock className="w-3.5 h-3.5 text-amber-600" />
                  <span>Follow-up &amp; Calendar Sync</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    aria-label="Next Follow-up Date"
                    value={editFormData.nextFollowUpDate}
                    onChange={(e) => setEditFormData({ ...editFormData, nextFollowUpDate: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <input
                    type="text"
                    aria-label="Follow-up Notes"
                    placeholder="Callback notes..."
                    value={editFormData.followUpNotes}
                    onChange={(e) => setEditFormData({ ...editFormData, followUpNotes: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {renderServicesPicker('edit')}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Department</label>
                  <select
                    value={editFormData.assignedTeam}
                    onChange={(e) => setEditFormData({ ...editFormData, assignedTeam: e.target.value as StaffTeam })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {dynamicTeams.map(t => (
                      <option key={t.key} value={t.key}>{t.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Assigned Staff</label>
                  <select
                    value={editFormData.assignedManagerId}
                    onChange={(e) => {
                      const mgrId = e.target.value;
                      const picked = staff.find(s => s.id === mgrId);
                      setEditFormData(prev => ({
                        ...prev,
                        assignedManagerId: mgrId,
                        assignedTeam: (picked?.team || prev.assignedTeam) as StaffTeam
                      }));
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">-- Select --</option>
                    {staff.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({formatRoleLabel(s.role)})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Acquisition Channel *</label>
                <select
                  value={editFormData.source}
                  onChange={(e) => setEditFormData({ ...editFormData, source: e.target.value as LeadSource })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {LEAD_SOURCES.map(src => (
                    <option key={src.key} value={src.key}>{src.label}</option>
                  ))}
                </select>
              </div>

              {(editFormData.source === 'CLIENT_REFERRAL' || editFormData.source === 'WORD_OF_MOUTH') && (
                <div>
                  <label className="text-[11px] font-bold text-emerald-800 block mb-0.5">
                    {editFormData.source === 'CLIENT_REFERRAL' ? 'Referrer Name *' : 'Recommended By (Optional)'}
                  </label>
                  <input
                    type="text"
                    required={editFormData.source === 'CLIENT_REFERRAL'}
                    placeholder="Referrer / person name"
                    value={editFormData.referrerName}
                    onChange={(e) => setEditFormData({ ...editFormData, referrerName: e.target.value })}
                    className="w-full bg-white border border-emerald-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Lead Notes &amp; Requirements</label>
                <textarea
                  rows={2}
                  value={editFormData.notes}
                  onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </form>

            {/* Slim Single-Line Footer */}
            <div className="flex items-center justify-end gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-200 shrink-0 bg-slate-50">
              <button
                type="button"
                onClick={() => { setIsEditModalOpen(false); setEditingLead(null); }}
                className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="edit-lead-form"
                disabled={submitting}
                className="px-4 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold shadow-sm transition disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {submitting ? 'Updating...' : 'Update Lead'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONVERT WON LEAD TO PROJECT MODAL */}
      {showConvertModal && leadToConvert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-2 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 p-4 shadow-2xl">
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 truncate">Convert Won Deal to Order?</h3>
                <p className="text-[11px] text-slate-500 truncate">{leadToConvert.businessName} • ₹{leadToConvert.estimatedDealValue.toLocaleString('en-IN')}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Create an active order/project for <strong className="text-slate-900">{leadToConvert.businessName}</strong> (<span className="font-mono font-bold">₹{leadToConvert.estimatedDealValue.toLocaleString('en-IN')}</span>)?
            </p>

            <div className="flex items-center justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => {
                  setShowConvertModal(false);
                  setLeadToConvert(null);
                }}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={handleConfirmConvertToProject}
                disabled={isConverting}
                className="px-3.5 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm cursor-pointer whitespace-nowrap"
              >
                {isConverting ? 'Creating...' : 'Create Order →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Greeting Modal */}
      {greetingLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-1.5 sm:p-4 overflow-hidden animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl relative text-slate-900 flex flex-col max-h-[94vh] overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 bg-white shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200 shrink-0">
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">Send WhatsApp Greeting</h3>
                  <p className="text-[11px] text-slate-500 hidden sm:block truncate">{greetingLead.businessName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGreetingLead(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-3 sm:p-4 space-y-3 text-xs">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Contact</span>
                  <strong className="text-slate-900 truncate block">{greetingLead.leadName}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">WhatsApp</span>
                  <strong className="text-emerald-700 font-mono truncate block">{greetingLead.whatsappNumber}</strong>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-700">Greeting Message</label>
                  <button
                    type="button"
                    onClick={() => setGreetingMessage(buildGreetingText(greetingLead))}
                    className="text-[10px] text-orange-600 hover:text-orange-700 font-bold underline cursor-pointer"
                  >
                    Reset Default
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={greetingMessage}
                  onChange={(e) => setGreetingMessage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <label className="flex items-center gap-2 p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl cursor-pointer text-[11px]">
                <input
                  type="checkbox"
                  checked={greetingAutoMarkContacted}
                  onChange={(e) => setGreetingAutoMarkContacted(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <span className="font-bold text-emerald-950">Mark Lead Status as &quot;Contacted&quot;</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-200 bg-slate-50 shrink-0">
              <button
                type="button"
                onClick={() => setGreetingLead(null)}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDispatchGreeting}
                disabled={isSendingGreeting || !greetingMessage.trim()}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSendingGreeting ? 'Sending...' : 'Send WhatsApp'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Follow-up Modal */}
      {quickFollowUpLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-1.5 sm:p-4 overflow-hidden animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl relative text-slate-900 flex flex-col max-h-[94vh] overflow-hidden">
            <form onSubmit={handleSaveQuickFollowUp} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="flex items-center justify-between px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 bg-white shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200 shrink-0">
                    <CalendarClock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">Schedule Follow-up</h3>
                    <p className="text-[11px] text-slate-500 truncate hidden sm:block">{quickFollowUpLead.businessName} • {quickFollowUpLead.leadName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickFollowUpLead(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>

              <div className="overflow-y-auto flex-1 p-3 sm:p-4 space-y-2.5 text-xs">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Follow-up Due Date *</label>
                  <input
                    type="date"
                    required
                    value={quickFollowUpDate}
                    onChange={(e) => setQuickFollowUpDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Callback Notes</label>
                  <textarea
                    rows={3}
                    placeholder="Callback details..."
                    value={quickFollowUpNotes}
                    onChange={(e) => setQuickFollowUpNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-200 bg-slate-50 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuickFollowUpLead(null)}
                  className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingFollowUp || !quickFollowUpDate}
                  className="px-4 py-1.5 text-xs font-bold bg-orange-600 hover:bg-orange-500 text-white rounded-xl shadow-sm disabled:opacity-50 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{isSavingFollowUp ? 'Saving...' : 'Save Follow-up'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lead Acquisition Sources & Origin Analytics Modal */}
      {isAnalyticsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-1.5 sm:p-4 overflow-hidden animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-5xl w-full border border-slate-200 shadow-2xl relative text-slate-900 flex flex-col max-h-[94vh] overflow-hidden">
            {/* Fixed Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 bg-white shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center border border-orange-100 shrink-0">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                    Lead Sources & Origin Analytics
                  </h2>
                  <p className="hidden sm:block text-[11px] text-slate-500">
                    Channel attribution by count and pipeline value.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {/* View Mode Toggle: Leads Count vs Pipeline Value */}
                <div className="bg-slate-100 p-0.5 rounded-lg flex items-center border border-slate-200 text-[11px] font-bold">
                  <button
                    onClick={() => setChartMetricMode('COUNT')}
                    className={`px-2 py-1 rounded-md transition-all whitespace-nowrap ${chartMetricMode === 'COUNT' ? 'bg-white text-orange-600 shadow-xs font-black' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    By Count
                  </button>
                  <button
                    onClick={() => setChartMetricMode('VALUE')}
                    className={`px-2 py-1 rounded-md transition-all whitespace-nowrap ${chartMetricMode === 'VALUE' ? 'bg-white text-orange-600 shadow-xs font-black' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    By Value
                  </button>
                </div>

                <button
                  onClick={() => setIsAnalyticsModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer shrink-0"
                  title="Close Analytics"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto flex-1 p-6 space-y-5">

              {/* Key KPI Highlights */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Top Origin Channel</span>
                  <strong className="text-sm font-black text-slate-900 truncate block mt-0.5">
                    {sourceAnalytics.topSourceByCount.count > 0 ? sourceAnalytics.topSourceByCount.label : 'No leads recorded'}
                  </strong>
                  <span className="text-[11px] text-orange-600 font-bold">
                    {sourceAnalytics.topSourceByCount.count > 0 ? `${sourceAnalytics.topSourceByCount.count} Leads (${Math.round((sourceAnalytics.topSourceByCount.count / (sourceAnalytics.totalCount || 1)) * 100)}%)` : 'Start capturing leads'}
                  </span>
                </div>

                <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-200">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Highest Value Source</span>
                  <strong className="text-sm font-black text-emerald-950 truncate block mt-0.5">
                    {sourceAnalytics.topSourceByValue.value > 0 ? sourceAnalytics.topSourceByValue.label : 'No revenue yet'}
                  </strong>
                  <span className="text-[11px] text-emerald-700 font-bold">
                    {sourceAnalytics.topSourceByValue.value > 0 ? `₹${sourceAnalytics.topSourceByValue.value.toLocaleString('en-IN')}` : '₹0'}
                  </span>
                </div>

                <div className="p-3.5 bg-blue-50/50 rounded-2xl border border-blue-200">
                  <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">Client Referral Network</span>
                  <strong className="text-sm font-black text-blue-950 truncate block mt-0.5">
                    {sourceAnalytics.stats['CLIENT_REFERRAL']?.count || 0} Referred Leads
                  </strong>
                  <span className="text-[11px] text-blue-700 font-bold">
                    ₹{(sourceAnalytics.stats['CLIENT_REFERRAL']?.totalValue || 0).toLocaleString('en-IN')} pipeline
                  </span>
                </div>

                <div className="p-3.5 bg-amber-50/50 rounded-2xl border border-amber-200">
                  <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">Word of Mouth</span>
                  <strong className="text-sm font-black text-amber-950 truncate block mt-0.5">
                    {sourceAnalytics.stats['WORD_OF_MOUTH']?.count || 0} Inbound Leads
                  </strong>
                  <span className="text-[11px] text-amber-700 font-bold">
                    ₹{(sourceAnalytics.stats['WORD_OF_MOUTH']?.totalValue || 0).toLocaleString('en-IN')} pipeline
                  </span>
                </div>
              </div>

              {/* Proportional Stacked Multi-Color Distribution Bar */}
              {sourceAnalytics.totalCount > 0 ? (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                    <span>Channel Share ({sourceAnalytics.totalCount} Leads • ₹{sourceAnalytics.totalPipeline.toLocaleString('en-IN')} Pipeline)</span>
                    <span>{selectedSource !== 'ALL' ? `Filtered by: ${LEAD_SOURCES.find(s => s.key === selectedSource)?.label}` : 'Click any channel card below to filter'}</span>
                  </div>
                  <div className="h-4 w-full bg-slate-200 rounded-full overflow-hidden flex shadow-inner">
                    {LEAD_SOURCES.map(source => {
                      const count = sourceAnalytics.stats[source.key]?.count || 0;
                      const value = sourceAnalytics.stats[source.key]?.totalValue || 0;
                      if (chartMetricMode === 'COUNT' ? count === 0 : value === 0) return null;

                      const sharePercent = chartMetricMode === 'COUNT'
                        ? (count / sourceAnalytics.totalCount) * 100
                        : sourceAnalytics.totalPipeline > 0 ? (value / sourceAnalytics.totalPipeline) * 100 : 0;

                      return (
                        <div
                          key={source.key}
                          onClick={() => setSelectedSource(selectedSource === source.key ? 'ALL' : source.key)}
                          style={{ width: `${Math.max(2, sharePercent)}%` }}
                          className={`${source.barColor} h-full transition-all duration-300 cursor-pointer hover:opacity-80 relative group`}
                          title={`${source.label}: ${count} leads (₹${value.toLocaleString('en-IN')}) - ${sharePercent.toFixed(1)}%`}
                        />
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center border border-dashed border-slate-200 rounded-2xl">
                  <PieChart className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <h4 className="text-xs font-bold text-slate-700">No Lead Source Data Available</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Click &quot;Add New Lead&quot; to log your first lead with acquisition channel attribution.
                  </p>
                </div>
              )}

              {/* Interactive Grid of Acquisition Channels */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pt-2">
                {LEAD_SOURCES.map(source => {
                  const stat = sourceAnalytics.stats[source.key] || { count: 0, totalValue: 0, wonCount: 0, wonValue: 0, referrers: [] };
                  const IconComponent = source.icon;
                  const isSelected = selectedSource === source.key;
                  const countPercent = sourceAnalytics.totalCount > 0 ? Math.round((stat.count / sourceAnalytics.totalCount) * 100) : 0;
                  const winRate = stat.count > 0 ? Math.round((stat.wonCount / stat.count) * 100) : 0;

                  return (
                    <div
                      key={source.key}
                      onClick={() => setSelectedSource(selectedSource === source.key ? 'ALL' : source.key)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative ${isSelected
                        ? 'bg-orange-50/50 border-orange-500 shadow-md ring-2 ring-orange-500/20'
                        : stat.count > 0
                          ? `${source.bg} ${source.border} hover:shadow-md`
                          : 'bg-white border-slate-200 opacity-60 hover:opacity-100 hover:border-slate-300'
                        }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-xl ${source.bg} ${source.color} flex items-center justify-center border ${source.border}`}>
                            <IconComponent className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-black text-slate-900 leading-tight">{source.label}</h4>
                            <span className="text-[10px] text-slate-500 font-semibold">{stat.count} Leads ({countPercent}%)</span>
                          </div>
                        </div>

                        {isSelected && (
                          <span className="px-1.5 py-0.5 bg-orange-600 text-white rounded text-[9px] font-black uppercase">
                            Filtered
                          </span>
                        )}
                      </div>

                      {/* Value & Win Rate */}
                      <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-semibold">Pipeline</span>
                          <strong className="text-slate-900 text-xs font-black">
                            {canViewFinancials ? `₹${stat.totalValue.toLocaleString('en-IN')}` : 'Protected'}
                          </strong>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block font-semibold">Won Deals</span>
                          <span className="text-emerald-700 font-black text-[11px]">
                            {stat.wonCount} ({winRate}%)
                          </span>
                        </div>
                      </div>

                      {/* Progress Bar for this channel */}
                      <div className="w-full bg-slate-200/60 rounded-full h-1.5 mt-2.5 overflow-hidden">
                        <div
                          className={`${source.barColor} h-full rounded-full transition-all duration-500`}
                          style={{ width: `${countPercent}%` }}
                        />
                      </div>

                      {/* Referrer Names Pill preview if Client Referral */}
                      {stat.referrers.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-slate-200/60 text-[10px] text-emerald-800 font-bold truncate">
                          Referred by: {stat.referrers.join(', ')}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Fixed Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-200 bg-slate-50 shrink-0">
              <div className="text-[11px] text-slate-500 font-medium">
                {selectedSource !== 'ALL' ? (
                  <span>Filter: <strong className="text-orange-600 font-bold">{LEAD_SOURCES.find(s => s.key === selectedSource)?.label}</strong></span>
                ) : (
                  <span>{sourceAnalytics.totalCount} total leads</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {selectedSource !== 'ALL' && (
                  <button
                    onClick={() => setSelectedSource('ALL')}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 rounded-lg text-slate-700 border border-slate-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  onClick={() => setIsAnalyticsModalOpen(false)}
                  className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-sm whitespace-nowrap"
                >
                  Apply & View
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Accept Rental Request Modal (Customize Deposit ₹0+ & Quantity) */}
      {rentalActionLead && rentalActionLead.rentalRequest && (() => {
        const req = rentalActionLead.rentalRequest;
        const origQty = Math.max(1, Number(req.quantity) || 1);
        const unitRent = origQty > 0 ? Number(req.rentalAmount || 0) / origQty : 0;
        const finalRent = Math.round(unitRent * rentalActionQty);
        const finalDep = rentalActionDeposit === '' ? 0 : Math.max(0, Number(rentalActionDeposit) || 0);
        const defaultDep = Math.max(0, Number(req.securityDeposit || 0));
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <h3 className="font-black text-sm text-slate-900">Accept Rental Request</h3>
                  <p className="text-[11px] text-slate-500">{req.productTitle} • {rentalActionLead.leadName}</p>
                </div>
                <button type="button" onClick={() => setRentalActionLead(null)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] space-y-1">
                <div className="flex justify-between"><span className="text-slate-500">Customer:</span><strong>{rentalActionLead.leadName} ({rentalActionLead.whatsappNumber})</strong></div>
                <div className="flex justify-between"><span className="text-slate-500">Dates:</span><strong className="font-mono text-indigo-700">{req.pickupDate} → {req.returnDate}</strong></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={rentalActionQty}
                    onChange={(e) => setRentalActionQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Refundable Deposit (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={rentalActionDeposit}
                    onChange={(e) => setRentalActionDeposit(e.target.value)}
                    placeholder="0 (Waived)"
                    className="w-full p-2 bg-amber-50/60 border border-amber-200 rounded-xl font-mono font-bold text-amber-950"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => setRentalActionDeposit('0')} className="px-2 py-1 text-[10px] font-bold bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 cursor-pointer">
                  Waive (₹0)
                </button>
                {defaultDep > 0 && (
                  <>
                    <button type="button" onClick={() => setRentalActionDeposit(String(Math.round(defaultDep / 2)))} className="px-2 py-1 text-[10px] font-bold bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg text-amber-900 cursor-pointer">
                      50% (₹{Math.round(defaultDep / 2).toLocaleString('en-IN')})
                    </button>
                    <button type="button" onClick={() => setRentalActionDeposit(String(defaultDep))} className="px-2 py-1 text-[10px] font-bold bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg text-purple-900 cursor-pointer">
                      Default (₹{defaultDep.toLocaleString('en-IN')})
                    </button>
                  </>
                )}
              </div>
              <div className="p-2.5 bg-indigo-50 border border-indigo-200 rounded-xl text-[11px] space-y-1">
                <div className="flex justify-between"><span>Rental Fee (Revenue):</span><strong className="font-mono">₹{finalRent.toLocaleString('en-IN')}</strong></div>
                <div className="flex justify-between text-purple-800"><span>Refundable Deposit (Liability):</span><strong className="font-mono">₹{finalDep.toLocaleString('en-IN')}</strong></div>
                <div className="flex justify-between pt-1 border-t border-indigo-200 font-black"><span>Total Cash Due at Pickup:</span><span className="font-mono">₹{(finalRent + finalDep).toLocaleString('en-IN')}</span></div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setRentalActionLead(null)} className="px-3 py-1.5 bg-slate-100 rounded-lg font-semibold text-slate-700 cursor-pointer">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={rentalActionBusy}
                  onClick={() => handleRentalLeadDecision(rentalActionLead, 'RESERVED', finalDep, rentalActionQty)}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg font-bold cursor-pointer"
                >
                  {rentalActionBusy ? 'Reserving...' : 'Accept & Reserve'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
