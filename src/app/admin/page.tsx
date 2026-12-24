'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Building,
  Users,
  ShoppingBag,
  TrendingUp,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ExternalLink,
  LogOut,
  Globe,
  DollarSign,
  Activity,
  Layers,
  Settings,
  Sparkles,
  Briefcase,
  Key,
  Copy,
  Check,
  Eye,
  EyeOff,
  XCircle,
  Tag,
  CheckSquare,
  FileText,
  Calendar,
  CalendarDays,
  RotateCcw,
  PauseCircle,
  PlayCircle,
  ShieldAlert,
  Zap
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { Organization, CustomerUser, BusinessType, StaffMember, MasterCategory, MasterSubcategory } from '@/lib/types';

const BUSINESS_TYPE_OPTIONS: { value: BusinessType; label: string }[] = [
  { value: 'IT_SOFTWARE', label: 'IT, Software & Digital Agency' },
  { value: 'SALON_SPA', label: 'Salon, Spa & Wellness' },
  { value: 'HEALTHCARE_CLINIC', label: 'Healthcare, Clinic & Doctors' },
  { value: 'HOME_SERVICES_ELECTRICAL_PLUMBING', label: 'Electrical, Plumbing & Home Care' },
  { value: 'APPLIANCE_REPAIR', label: 'Appliance Repair & AMC' },
  { value: 'AUTOMOTIVE', label: 'Automotive & Garage Services' },
  { value: 'TRAVEL_TOURISM', label: 'Travel, Tours & Transport' },
  { value: 'CLEANING_FACILITY', label: 'Facility Management & Cleaning' },
  { value: 'CONSULTING_PROFESSIONAL', label: 'Professional Consulting & Legal' },
  { value: 'GENERAL_SERVICES', label: 'General Service Provider' },
];

export default function SuperAdminConsolePage() {
  const router = useRouter();
  const { currentSuperAdmin, logout, switchOrganization, activeOrganization } = useAuth();

  const [activeTab, setActiveTab] = useState<'tenants' | 'trials' | 'taxonomy' | 'customers'>('tenants');
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [pendingTrials, setPendingTrials] = useState<any[]>([]);
  const [customers, setCustomers] = useState<CustomerUser[]>([]);
  const [categories, setCategories] = useState<MasterCategory[]>([]);
  const [subcategories, setSubcategories] = useState<MasterSubcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Modal states
  const [showAddOrgModal, setShowAddOrgModal] = useState(false);
  const [viewDetailsOrg, setViewDetailsOrg] = useState<any | null>(null);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showAddSubcategoryModal, setShowAddSubcategoryModal] = useState(false);
  const [selectedCategoryForSub, setSelectedCategoryForSub] = useState<string>('');

  // Password visibility in details modal
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  // Form State for onboarding new business
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgType, setNewOrgType] = useState<BusinessType>('SALON_SPA');
  const [newOrgCity, setNewOrgCity] = useState('');
  const [newOrgEmail, setNewOrgEmail] = useState('');
  const [newOrgPhone, setNewOrgPhone] = useState('');
  const [newOrgCurrency, setNewOrgCurrency] = useState('INR');
  const [newOrgTaxId, setNewOrgTaxId] = useState('');
  const [newOwnerName, setNewOwnerName] = useState('');
  const [newOwnerLoginId, setNewOwnerLoginId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // New Category Form
  const [newCatId, setNewCatId] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('🏢');
  const [newCatDesc, setNewCatDesc] = useState('');

  // New Subcategory Form
  const [newSubId, setNewSubId] = useState('');
  const [newSubName, setNewSubName] = useState('');
  const [newSubIcon, setNewSubIcon] = useState('📌');

  // Success Card / Modal state
  const [createdTenantData, setCreatedTenantData] = useState<{
    organization: Organization;
    owner: StaffMember;
    plainPassword?: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Plan & Validity Management Modal State
  const [managePlanOrg, setManagePlanOrg] = useState<any | null>(null);
  const [extensionDays, setExtensionDays] = useState<number>(14);
  const [customExpiryDate, setCustomExpiryDate] = useState<string>('');
  const [suspendReason, setSuspendReason] = useState<string>('');
  const [isProcessingPlan, setIsProcessingPlan] = useState<boolean>(false);

  // Load organizations, pending trials, customers, and categories
  const loadData = async () => {
    try {
      setLoading(true);
      const [adminRes, custRes] = await Promise.all([
        fetch('/api/admin'),
        fetch('/api/customers')
      ]);
      const adminData = await adminRes.json();
      const custData = await custRes.json();

      if (adminData.success && adminData.data) {
        setOrganizations(adminData.data.organizations || []);
        setPendingTrials(adminData.data.pendingTrials || []);
        setCategories(adminData.data.categories || []);
        setSubcategories(adminData.data.subcategories || []);
      }
      if (custRes.ok && custData.success && Array.isArray(custData.data)) {
        setCustomers(custData.data);
      }
    } catch (e) {
      console.error('Failed to load SuperAdmin data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgName.trim()) return;

    try {
      setFormSubmitting(true);
      const generatedLoginId = newOwnerLoginId.trim() || 
        `STF-${newOrgName.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)}-01`;
      const generatedPassword = newPassword.trim() || `${newOrgName.replace(/\s+/g, '')}#2026!`;

      const res = await fetch('/api/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-tenant-with-owner',
          name: newOrgName.trim(),
          businessType: newOrgType,
          city: newOrgCity.trim() || 'Bengaluru',
          email: newOrgEmail.trim() || `contact@${newOrgName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
          phone: newOrgPhone.trim() || '+91 98765 00000',
          currency: newOrgCurrency,
          currencySymbol: newOrgCurrency === 'USD' ? '$' : newOrgCurrency === 'EUR' ? '€' : '₹',
          taxId: newOrgTaxId.trim() || '29TEST00000Z1Z1',
          ownerName: newOwnerName.trim() || `${newOrgName} Admin`,
          loginId: generatedLoginId,
          password: generatedPassword
        })
      });

      const data = await res.json();
      if (data.success && data.data) {
        setCreatedTenantData({
          organization: data.data.organization,
          owner: data.data.owner,
          plainPassword: generatedPassword
        });
        setShowAddOrgModal(false);
        setNewOrgName('');
        setNewOrgCity('');
        setNewOrgEmail('');
        setNewOrgPhone('');
        setNewOrgTaxId('');
        setNewOwnerName('');
        setNewOwnerLoginId('');
        setNewPassword('');
        await loadData();
      } else {
        alert(data.error || 'Failed to deploy tenant organization.');
      }
    } catch (err: any) {
      console.error('Failed to create organization:', err);
      alert(err.message || 'Error creating organization');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleApproveTrial = async (orgId: string) => {
    try {
      setIsProcessingPlan(true);
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve-trial', orgId })
      });
      const data = await res.json();
      if (data.success) {
        setActionSuccess(`🎉 14-Day Free Trial approved and activated! Login access unlocked for this workspace.`);
        setTimeout(() => setActionSuccess(null), 5000);
        await loadData();
        if (viewDetailsOrg && viewDetailsOrg.id === orgId) {
          setViewDetailsOrg((prev: any) => ({ ...prev, ...data.data }));
        }
        if (managePlanOrg && managePlanOrg.id === orgId) {
          setManagePlanOrg((prev: any) => ({ ...prev, ...data.data }));
        }
      } else {
        alert(data.error || 'Failed to approve trial');
      }
    } catch (e: any) {
      alert(e.message || 'Server error approving trial');
    } finally {
      setIsProcessingPlan(false);
    }
  };

  const handleRejectTrial = async (orgId: string) => {
    const reason = prompt('Enter rejection reason (optional):', 'Application details could not be verified.');
    if (reason === null) return;

    try {
      setIsProcessingPlan(true);
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reject-trial', orgId, reason })
      });
      const data = await res.json();
      if (data.success) {
        setActionSuccess(`Application declined.`);
        setTimeout(() => setActionSuccess(null), 4000);
        await loadData();
        if (viewDetailsOrg && viewDetailsOrg.id === orgId) {
          setViewDetailsOrg((prev: any) => ({ ...prev, ...data.data }));
        }
        if (managePlanOrg && managePlanOrg.id === orgId) {
          setManagePlanOrg(null);
        }
      } else {
        alert(data.error || 'Failed to reject trial');
      }
    } catch (e: any) {
      alert(e.message || 'Server error rejecting trial');
    } finally {
      setIsProcessingPlan(false);
    }
  };

  const handleExtendTrial = async (orgId: string, days?: number, customExpiry?: string) => {
    try {
      setIsProcessingPlan(true);
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'extend-trial', orgId, days, customExpiryDate: customExpiry })
      });
      const data = await res.json();
      if (data.success) {
        setActionSuccess(data.message || `✨ Trial validity extended successfully!`);
        setTimeout(() => setActionSuccess(null), 5000);
        await loadData();
        if (viewDetailsOrg && viewDetailsOrg.id === orgId) {
          setViewDetailsOrg((prev: any) => ({ ...prev, ...data.data }));
        }
        if (managePlanOrg && managePlanOrg.id === orgId) {
          setManagePlanOrg((prev: any) => ({ ...prev, ...data.data }));
        }
      } else {
        alert(data.error || 'Failed to extend trial');
      }
    } catch (e: any) {
      alert(e.message || 'Server error extending trial');
    } finally {
      setIsProcessingPlan(false);
    }
  };

  const handleGrantAnnual = async (orgId: string) => {
    if (!confirm('Activate 1-Year Full Access (365 Days) for this service provider? This will unlock full annual access starting today.')) return;
    try {
      setIsProcessingPlan(true);
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'grant-annual', orgId })
      });
      const data = await res.json();
      if (data.success) {
        setActionSuccess(`🌟 1-Year Annual Access activated! Valid for 365 days.`);
        setTimeout(() => setActionSuccess(null), 5000);
        await loadData();
        if (viewDetailsOrg && viewDetailsOrg.id === orgId) {
          setViewDetailsOrg((prev: any) => ({ ...prev, ...data.data }));
        }
        if (managePlanOrg && managePlanOrg.id === orgId) {
          setManagePlanOrg((prev: any) => ({ ...prev, ...data.data }));
        }
      } else {
        alert(data.error || 'Failed to grant annual access');
      }
    } catch (e: any) {
      alert(e.message || 'Server error granting annual access');
    } finally {
      setIsProcessingPlan(false);
    }
  };

  const handleSuspendTenant = async (orgId: string, reason?: string) => {
    if (!confirm('Suspend this workspace? Login access will be paused immediately.')) return;
    try {
      setIsProcessingPlan(true);
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'suspend-tenant', orgId, reason })
      });
      const data = await res.json();
      if (data.success) {
        setActionSuccess(`Workspace suspended.`);
        setTimeout(() => setActionSuccess(null), 4000);
        await loadData();
        if (viewDetailsOrg && viewDetailsOrg.id === orgId) {
          setViewDetailsOrg((prev: any) => ({ ...prev, ...data.data }));
        }
        if (managePlanOrg && managePlanOrg.id === orgId) {
          setManagePlanOrg((prev: any) => ({ ...prev, ...data.data }));
        }
      } else {
        alert(data.error || 'Failed to suspend workspace');
      }
    } catch (e: any) {
      alert(e.message || 'Server error suspending workspace');
    } finally {
      setIsProcessingPlan(false);
    }
  };

  const handleReactivateTenant = async (orgId: string) => {
    try {
      setIsProcessingPlan(true);
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reactivate-tenant', orgId })
      });
      const data = await res.json();
      if (data.success) {
        setActionSuccess(`Workspace access restored.`);
        setTimeout(() => setActionSuccess(null), 4000);
        await loadData();
        if (viewDetailsOrg && viewDetailsOrg.id === orgId) {
          setViewDetailsOrg((prev: any) => ({ ...prev, ...data.data }));
        }
        if (managePlanOrg && managePlanOrg.id === orgId) {
          setManagePlanOrg((prev: any) => ({ ...prev, ...data.data }));
        }
      } else {
        alert(data.error || 'Failed to reactivate workspace');
      }
    } catch (e: any) {
      alert(e.message || 'Server error reactivating workspace');
    } finally {
      setIsProcessingPlan(false);
    }
  };

  const getPlanBadge = (org: any) => {
    const expiryStr = org.access_end_date || org.trialEndsAt;
    const startStr = org.access_start_date || org.trialStartsAt || org.createdAt;
    
    let daysLeft: number | null = null;
    let isExpired = false;

    if (expiryStr) {
      const msLeft = new Date(expiryStr).getTime() - Date.now();
      daysLeft = Math.ceil(msLeft / (1000 * 60 * 60 * 24));
      isExpired = daysLeft <= 0;
    }

    const startDateFormatted = startStr ? new Date(startStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A';
    const expiryDateFormatted = expiryStr ? new Date(expiryStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No Expiry Set';

    if (org.status === 'PENDING_APPROVAL') {
      return {
        label: 'PENDING APPROVAL',
        sublabel: 'Awaiting Super Admin',
        badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30 font-bold',
        pillClass: 'bg-amber-950/60 text-amber-300 border-amber-800/60',
        countdownText: '14 Days on Approval',
        startDateFormatted,
        expiryDateFormatted: 'Starts on Approval',
        daysLeft: null,
        isExpired: false,
        statusType: 'PENDING'
      };
    }

    if (org.status === 'REJECTED') {
      return {
        label: 'APPLICATION REJECTED',
        sublabel: org.rejectionReason || 'Declined',
        badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30 font-bold',
        pillClass: 'bg-rose-950/60 text-rose-300 border-rose-800/60',
        countdownText: 'Application Rejected',
        startDateFormatted,
        expiryDateFormatted: 'N/A',
        daysLeft: null,
        isExpired: false,
        statusType: 'REJECTED'
      };
    }

    if (org.status === 'SUSPENDED') {
      return {
        label: 'ACCESS SUSPENDED',
        sublabel: 'Login Access Paused',
        badgeClass: 'bg-slate-700/50 text-slate-300 border-slate-600/50 font-bold',
        pillClass: 'bg-slate-900 text-slate-400 border-slate-700',
        countdownText: 'Account Suspended',
        startDateFormatted,
        expiryDateFormatted,
        daysLeft,
        isExpired,
        statusType: 'SUSPENDED'
      };
    }

    if (isExpired && org.status !== 'ACTIVE_ANNUAL') {
      return {
        label: 'TRIAL EXPIRED',
        sublabel: `Expired ${Math.abs(daysLeft || 0)}d ago`,
        badgeClass: 'bg-red-500/15 text-red-400 border-red-500/30 font-bold',
        pillClass: 'bg-red-950/60 text-red-300 border-red-800/60',
        countdownText: `Expired (${expiryDateFormatted})`,
        startDateFormatted,
        expiryDateFormatted,
        daysLeft,
        isExpired: true,
        statusType: 'EXPIRED'
      };
    }

    if (org.status === 'ACTIVE_ANNUAL' || org.subscriptionPlan === 'ANNUAL') {
      return {
        label: 'ANNUAL ACCESS (365D)',
        sublabel: `${daysLeft !== null ? daysLeft : 365} Days Remaining`,
        badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 font-bold',
        pillClass: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60',
        countdownText: `${daysLeft} Days Left`,
        startDateFormatted,
        expiryDateFormatted,
        daysLeft,
        isExpired: false,
        statusType: 'ANNUAL'
      };
    }

    // Trial Active or Extended
    const isExtended = org.trialExtended || (org.trialStartsAt && org.trialEndsAt && (new Date(org.trialEndsAt).getTime() - new Date(org.trialStartsAt).getTime() > 15 * 24 * 60 * 60 * 1000));
    return {
      label: isExtended ? 'EXTENDED TRIAL' : '14-DAY TRIAL',
      sublabel: daysLeft !== null && daysLeft > 0 ? `${daysLeft} Days Remaining` : 'Expiring Today',
      badgeClass: isExtended ? 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30 font-bold' : 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30 font-bold',
      pillClass: isExtended ? 'bg-indigo-950/60 text-indigo-300 border-indigo-800/60' : 'bg-cyan-950/60 text-cyan-300 border-cyan-800/60',
      countdownText: daysLeft !== null && daysLeft > 0 ? `${daysLeft} Days Left` : 'Expiring Today',
      startDateFormatted,
      expiryDateFormatted,
      daysLeft,
      isExpired: false,
      statusType: isExtended ? 'EXTENDED_TRIAL' : 'TRIAL'
    };
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatId.trim() || !newCatName.trim()) return;

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-category',
          id: newCatId.trim().toUpperCase().replace(/\s+/g, '_'),
          name: newCatName.trim(),
          icon: newCatIcon.trim() || '🏢',
          description: newCatDesc.trim()
        })
      });
      const data = await res.json();
      if (data.success) {
        setShowAddCategoryModal(false);
        setNewCatId('');
        setNewCatName('');
        setNewCatIcon('🏢');
        setNewCatDesc('');
        await loadData();
      } else {
        alert(data.error || 'Failed to create category');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to create category');
    }
  };

  const handleCreateSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategoryForSub || !newSubId.trim() || !newSubName.trim()) return;

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-subcategory',
          categoryId: selectedCategoryForSub,
          id: newSubId.trim().toLowerCase().replace(/\s+/g, '_'),
          name: newSubName.trim(),
          icon: newSubIcon.trim() || '📌'
        })
      });
      const data = await res.json();
      if (data.success) {
        setShowAddSubcategoryModal(false);
        setNewSubId('');
        setNewSubName('');
        setNewSubIcon('📌');
        await loadData();
      } else {
        alert(data.error || 'Failed to create subcategory');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to create subcategory');
    }
  };

  const handleActivateTenant = async (orgId: string) => {
    await switchOrganization(orgId);
    router.push('/');
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  const uniqueOrgs = Array.from(new Map(organizations.map(o => [o.id, o])).values());

  const filteredOrgs = uniqueOrgs.filter(o => 
    o.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (o.companyCode && o.companyCode.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (o.businessType && o.businessType.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (o.city && o.city.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top SuperAdmin Navigation Header */}
      <header className="border-b border-indigo-950/80 bg-slate-900/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-600/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-base tracking-tight text-white">SuperAdmin Global Console</span>
                <span className="text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/30">
                  ROOT
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Multi-Tenant Service Operations Cloud & Master Taxonomy</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors"
            >
              <Briefcase className="w-3.5 h-3.5 text-orange-400" />
              <span>Provider CRM</span>
            </Link>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 rounded-lg border border-emerald-800/60 transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
              <span>Live Marketplace</span>
            </Link>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-rose-950/50 hover:bg-rose-900 text-rose-300 rounded-lg border border-rose-800/60 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-6">
        {actionSuccess && (
          <div className="p-4 bg-emerald-950/60 border border-emerald-800/70 rounded-2xl text-xs text-emerald-300 flex items-center gap-2.5 animate-fadeIn font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
              <span>Active Organizations</span>
              <Building className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-black text-white">{organizations.filter(o => o.status === 'ACTIVE').length}</div>
            <p className="text-[11px] text-emerald-400 font-medium">100% Tenant Isolation</p>
          </div>

          <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
              <span>Pending Trial Requests</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400">{pendingTrials.length}</div>
            <p className="text-[11px] text-slate-400">Awaiting Super Admin Review</p>
          </div>

          <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
              <span>Master Categories</span>
              <Tag className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-black text-white">{categories.length}</div>
            <p className="text-[11px] text-blue-400 font-medium">{subcategories.length} Sub-Categories</p>
          </div>

          <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
              <span>Registered Customers</span>
              <Users className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-white">{customers.length}</div>
            <p className="text-[11px] text-slate-400">Buyers across all regions</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('tenants')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'tenants'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Building className="w-4 h-4" />
            <span>Organizations & Tenants ({organizations.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('trials')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all relative ${
              activeTab === 'trials'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-300" />
            <span>Pending Trials</span>
            {pendingTrials.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-amber-400 text-slate-950">
                {pendingTrials.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('taxonomy')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'taxonomy'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>Categories & Sub-Categories ({categories.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('customers')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'customers'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Registered Customers ({customers.length})</span>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: ORGANIZATIONS & TENANTS */}
        {/* ========================================================================= */}
        {activeTab === 'tenants' && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Building className="w-5 h-5 text-indigo-400" />
                  <span>Service Provider Tenant Workspaces</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Manage white-label tenants, inspect isolated staff profiles, and view credentials.
                </p>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search business, code, city..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddOrgModal(true)}
                  className="py-2 px-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-1.5 shrink-0 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Onboard Business</span>
                </button>
              </div>
            </div>

            {/* Tenants Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/70 text-slate-400 font-semibold border-b border-slate-800 text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Workspace & Provider</th>
                    <th className="py-3 px-4">Category & Domain</th>
                    <th className="py-3 px-4">Owner Credentials</th>
                    <th className="py-3 px-4">Plan & Validity Status</th>
                    <th className="py-3 px-4">Users</th>
                    <th className="py-3 px-4 text-right">Action Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredOrgs.map((org) => {
                    const isActive = activeOrganization?.id === org.id;
                    const code = org.companyCode || org.id;
                    const plan = getPlanBadge(org);
                    const isPending = org.status === 'PENDING_APPROVAL';

                    return (
                      <tr key={org.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-white text-sm">{org.name}</span>
                            {isActive && (
                              <span className="text-[9px] bg-indigo-500/15 text-indigo-300 font-mono px-1.5 py-0.5 rounded border border-indigo-500/30 font-semibold">
                                CURRENT SESSION
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-[10px] font-mono bg-slate-950 px-2 py-0.5 rounded text-amber-400 border border-slate-800 font-bold">
                              {code}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(code, `code-${org.id}`)}
                              className="text-slate-500 hover:text-slate-300 transition"
                              title="Copy Workspace Code"
                            >
                              {copiedKey === `code-${org.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                            <span>{org.email}</span>
                            <span>•</span>
                            <span>{org.city || 'Theni'}, {org.country || 'India'}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                            {org.categoryName || (org.businessType ? org.businessType.replace(/_/g, ' ') : 'General')}
                          </span>
                          {org.subcategoryName && (
                            <div className="text-[10px] text-slate-400 mt-0.5">{org.subcategoryName}</div>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-200">
                            {org.ownerName || 'Provider Admin'}
                          </div>
                          <div className="text-[11px] font-mono text-amber-400 font-bold">
                            {org.ownerLoginId || 'STF-101'}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${plan.badgeClass}`}>
                                <span>{plan.label}</span>
                              </span>
                              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${plan.pillClass}`}>
                                {plan.countdownText}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              Start: <span className="text-slate-300">{plan.startDateFormatted}</span> • Expiry: <span className={plan.isExpired ? 'text-red-400 font-bold' : 'text-slate-300'}>{plan.expiryDateFormatted}</span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="text-xs font-bold text-white font-mono">{org.totalUsers || 1} Users</span>
                          <div className="text-[10px] text-slate-400">
                            {org.userBreakdown?.owners || 1} Owner • {org.userBreakdown?.staff || 0} Staff
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5 flex-wrap">
                            {isPending && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleApproveTrial(org.id)}
                                  disabled={isProcessingPlan}
                                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold shadow-md shadow-emerald-600/20 transition inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                  title="Approve 14-Day Free Trial"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Approve Trial (14 Days)</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRejectTrial(org.id)}
                                  disabled={isProcessingPlan}
                                  className="px-2.5 py-1.5 bg-rose-950/70 hover:bg-rose-900 text-rose-300 border border-rose-800/60 rounded-lg text-[11px] font-bold transition inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                  title="Reject Application"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>Reject</span>
                                </button>
                              </>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setManagePlanOrg(org);
                                setExtensionDays(14);
                                setCustomExpiryDate('');
                                setSuspendReason('');
                              }}
                              className="px-2.5 py-1.5 bg-indigo-950/70 hover:bg-indigo-900 text-indigo-300 border border-indigo-800/60 rounded-lg text-[11px] font-bold transition inline-flex items-center gap-1 cursor-pointer"
                              title="Extend Trial or Grant 1-Year Access"
                            >
                              <Calendar className="w-3 h-3 text-indigo-400" />
                              <span>Manage Plan</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setViewDetailsOrg(org)}
                              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-bold transition inline-flex items-center gap-1 cursor-pointer"
                              title="View Full Profile & Credentials"
                            >
                              <Eye className="w-3 h-3 text-slate-400" />
                              <span>Details</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleActivateTenant(org.id)}
                              className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[11px] font-bold shadow-sm transition inline-flex items-center gap-1 cursor-pointer"
                              title="Launch Tenant CRM Workspace"
                            >
                              <span>Launch</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: PENDING TRIAL APPROVALS */}
        {/* ========================================================================= */}
        {activeTab === 'trials' && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <span>Self-Service 14-Day Free Trial Applications</span>
              </h2>
              <p className="text-xs text-slate-400">
                Review submitted business applications. When approved, the 14-day trial clock begins and the tenant can log in.
              </p>
            </div>

            {pendingTrials.length === 0 ? (
              <div className="p-12 text-center border border-dashed border-slate-800 rounded-2xl space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h3 className="text-base font-bold text-white">No Pending Applications</h3>
                <p className="text-xs text-slate-400">All submitted 14-Day Free Trial registrations have been approved or processed.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950/70 text-slate-400 font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Workspace Code & Business</th>
                      <th className="py-3 px-4">Owner Profile</th>
                      <th className="py-3 px-4">Category & Sub-Category</th>
                      <th className="py-3 px-4">Contact Info</th>
                      <th className="py-3 px-4">Submitted At</th>
                      <th className="py-3 px-4 text-right">Verification Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {pendingTrials.map((org) => {
                      const code = org.companyCode || org.id;
                      return (
                        <tr key={org.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{org.name}</div>
                            <div className="text-[11px] font-mono text-amber-400 font-bold mt-0.5">Code: {code}</div>
                            <div className="text-[10px] text-slate-500">{org.city}, {org.country}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-200">{org.ownerName}</div>
                            <div className="text-[11px] font-mono text-indigo-400 font-bold">{org.ownerLoginId}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-300 border border-blue-500/20">
                              {org.categoryName || org.category || 'General'}
                            </span>
                            {org.subcategoryName && (
                              <div className="text-[10px] text-slate-400 mt-0.5">{org.subcategoryName}</div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px]">
                            <div>{org.email}</div>
                            <div className="text-slate-400">{org.phone}</div>
                          </td>
                          <td className="py-3.5 px-4 text-[11px] text-slate-400">
                            {new Date(org.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => setViewDetailsOrg(org)}
                              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-bold transition inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3 h-3 text-slate-400" />
                              <span>Details</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRejectTrial(org.id)}
                              disabled={isProcessingPlan}
                              className="px-3 py-1.5 bg-rose-950/60 hover:bg-rose-900 text-rose-300 rounded-lg text-[11px] font-bold border border-rose-800/60 transition inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApproveTrial(org.id)}
                              disabled={isProcessingPlan}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold shadow-md shadow-emerald-600/20 transition inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve Trial (14 Days)</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: CATEGORIES & SUBCATEGORIES TAXONOMY */}
        {/* ========================================================================= */}
        {activeTab === 'taxonomy' && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Tag className="w-5 h-5 text-blue-400" />
                  <span>Master Service Categories & Sub-Categories Taxonomy</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Shared global taxonomy synchronized across 14-Day Trial Onboarding, Organization Settings, and Marketplace.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAddCategoryModal(true)}
                className="py-2 px-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/20 flex items-center gap-1.5 shrink-0 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Master Category</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map((cat) => {
                const subs = subcategories.filter(s => s.categoryId === cat.id);
                return (
                  <div key={cat.id} className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{cat.icon || '🏢'}</span>
                        <div>
                          <strong className="text-white text-sm block">{cat.name}</strong>
                          <span className="text-[10px] font-mono text-slate-400 font-bold">{cat.id}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategoryForSub(cat.id);
                          setShowAddSubcategoryModal(true);
                        }}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-blue-300 rounded-lg text-[10px] font-bold flex items-center gap-1 transition"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Sub</span>
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[10px] uppercase font-bold text-slate-500">Sub-Categories ({subs.length})</div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {subs.map(sub => (
                          <span
                            key={sub.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300"
                          >
                            <span>{sub.icon || '📌'}</span>
                            <span>{sub.name}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: REGISTERED CUSTOMERS */}
        {/* ========================================================================= */}
        {activeTab === 'customers' && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-400" />
                  <span>Global Service Buyer & Customer Accounts</span>
                </h2>
                <p className="text-xs text-slate-400">End users accessing service bookings & marketplace checkout</p>
              </div>
              <Link
                href="/marketplace"
                className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
              >
                <span>Explore Marketplace View</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {customers.map((c) => (
                <div key={c.id} className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{c.name}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                      {c.tier || 'VERIFIED'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 space-y-0.5 font-mono">
                    <div>{c.email}</div>
                    <div>{c.phone}</div>
                    <div>{c.city}, {c.country}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ========================================================================= */}
      {/* MODAL 1: VIEW DETAILS & CREDENTIALS MODAL (PHASE 8 REQUIREMENT) */}
      {/* ========================================================================= */}
      {viewDetailsOrg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-3.5 sm:p-5 space-y-3 shadow-2xl max-h-[94vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 bg-indigo-600/20 text-indigo-400 rounded-lg shrink-0">
                  <Building className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-white truncate">{viewDetailsOrg.name}</h3>
                  <p className="text-[11px] text-slate-400 truncate">Code: <strong className="text-amber-400 font-mono">{viewDetailsOrg.companyCode || viewDetailsOrg.id}</strong></p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewDetailsOrg(null)}
                className="text-slate-400 hover:text-white text-sm p-1 shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Quick Action Approval Banner for Pending Trials */}
            {viewDetailsOrg.status === 'PENDING_APPROVAL' && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/40 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-amber-200">Pending 14-Day Free Trial Approval</h4>
                    <p className="text-[11px] text-amber-300/70">Review tenant application and grant instant 14-day trial access.</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={async () => {
                      await handleApproveTrial(viewDetailsOrg.id);
                      setViewDetailsOrg(null);
                    }}
                    disabled={isProcessingPlan}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve Trial (14 Days)</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await handleRejectTrial(viewDetailsOrg.id);
                      setViewDetailsOrg(null);
                    }}
                    disabled={isProcessingPlan}
                    className="px-3 py-1.5 bg-red-600/30 hover:bg-red-600/50 text-red-300 border border-red-500/40 rounded-lg text-xs font-bold transition disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            )}

            {/* Profile Overview Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px]">CATEGORY</span>
                <span className="font-semibold text-slate-200">{viewDetailsOrg.categoryName || viewDetailsOrg.businessType}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">CITY / LOCATION</span>
                <span className="font-semibold text-slate-200">{viewDetailsOrg.city}, {viewDetailsOrg.country}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">STATUS</span>
                <span className="font-bold text-emerald-400">{viewDetailsOrg.status}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">OFFICIAL EMAIL</span>
                <span className="font-mono text-slate-300">{viewDetailsOrg.email}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">OFFICIAL PHONE</span>
                <span className="font-mono text-slate-300">{viewDetailsOrg.phone}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">TAX ID (GSTIN)</span>
                <span className="font-mono text-slate-300">{viewDetailsOrg.taxId || 'N/A'}</span>
              </div>
            </div>

            {/* Plan Validity & Lifecycle Overview */}
            {(() => {
              const badge = getPlanBadge(viewDetailsOrg);
              return (
                <div className="p-3.5 bg-slate-950/90 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-400" />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Subscription & Validity Status</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setManagePlanOrg(viewDetailsOrg);
                        setViewDetailsOrg(null);
                      }}
                      className="px-2.5 py-1 bg-indigo-600/30 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/40 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Manage Plan / Validity</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800/80">
                      <span className="text-[10px] text-slate-500 block">CURRENT PLAN</span>
                      <span className="font-bold text-white">{viewDetailsOrg.subscriptionPlan || 'TRIAL'}</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800/80">
                      <span className="text-[10px] text-slate-500 block">ACCESS START</span>
                      <span className="font-mono text-slate-300">{badge.startDateFormatted}</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800/80">
                      <span className="text-[10px] text-slate-500 block">ACCESS EXPIRY</span>
                      <span className="font-mono text-slate-300">{badge.expiryDateFormatted}</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800/80">
                      <span className="text-[10px] text-slate-500 block">TIME REMAINING</span>
                      <span className={`font-bold ${badge.badgeClass.split(' ')[0]}`}>{badge.countdownText}</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* User Accounts & Passwords Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-amber-400" />
                  <span>Tenant User Accounts & Credentials</span>
                </h4>
                <span className="text-[10px] text-slate-500 font-mono">{viewDetailsOrg.users?.length || 1} Accounts</span>
              </div>

              <div className="overflow-x-auto border border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 text-[10px] font-bold uppercase border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Full Name</th>
                      <th className="py-2.5 px-3">Role</th>
                      <th className="py-2.5 px-3">Login ID</th>
                      <th className="py-2.5 px-3">Password</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                    {(viewDetailsOrg.users && viewDetailsOrg.users.length > 0 ? viewDetailsOrg.users : [
                      {
                        id: 'owner',
                        name: viewDetailsOrg.ownerName || 'Owner',
                        role: 'OWNER',
                        userId: viewDetailsOrg.ownerLoginId || 'STF-101',
                        password: `${viewDetailsOrg.name?.replace(/\s+/g, '')}#2026!`
                      }
                    ]).map((user: any) => {
                      const isVisible = visiblePasswords[user.id];
                      return (
                        <tr key={user.id} className="hover:bg-slate-800/30">
                          <td className="py-2.5 px-3 font-semibold text-white">{user.name}</td>
                          <td className="py-2.5 px-3">
                            <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-900">
                              {user.role}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-amber-400 font-bold">{user.userId}</td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-slate-200">
                                {isVisible ? user.password : '••••••••••••'}
                              </span>
                              <button
                                type="button"
                                onClick={() => togglePasswordVisibility(user.id)}
                                className="text-slate-400 hover:text-white"
                              >
                                {isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setViewDetailsOrg(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  handleActivateTenant(viewDetailsOrg.id);
                  setViewDetailsOrg(null);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>Launch Workspace CRM</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1.5: MANAGE PLAN / VALIDITY LIFECYCLE MODAL */}
      {/* ========================================================================= */}
      {managePlanOrg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-3.5 sm:p-5 space-y-3 shadow-2xl max-h-[94vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 bg-amber-500/20 text-amber-400 rounded-lg shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-white truncate">{managePlanOrg.name}</h3>
                  <p className="text-[11px] text-slate-400 truncate">
                    <strong className="text-amber-400 font-mono">{managePlanOrg.companyCode || managePlanOrg.id}</strong> • {managePlanOrg.categoryName || managePlanOrg.businessType}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setManagePlanOrg(null)}
                className="text-slate-400 hover:text-white text-sm p-1 shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Current Plan & Validity Stats */}
            {(() => {
              const badge = getPlanBadge(managePlanOrg);
              return (
                <div className="p-4 bg-slate-950/90 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Live Access & Subscription Overview</span>
                    <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${badge.badgeClass}`}>
                      {badge.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 block">START DATE</span>
                      <span className="font-mono text-slate-200 font-bold">{badge.startDateFormatted}</span>
                    </div>
                    <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 block">EXPIRY DATE</span>
                      <span className="font-mono text-slate-200 font-bold">{badge.expiryDateFormatted}</span>
                    </div>
                    <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 block">REMAINING</span>
                      <span className={`font-bold ${badge.badgeClass.split(' ')[0]}`}>{badge.countdownText}</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Section 1: Quick Approval (if pending) */}
            {managePlanOrg.status === 'PENDING_APPROVAL' && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-amber-200">Pending Registration Approval</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  This tenant is waiting for registration approval. Approving grants 14 days of free trial access starting from today.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={async () => {
                      await handleApproveTrial(managePlanOrg.id);
                      setManagePlanOrg(null);
                    }}
                    disabled={isProcessingPlan}
                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve 14-Day Free Trial</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await handleRejectTrial(managePlanOrg.id);
                      setManagePlanOrg(null);
                    }}
                    disabled={isProcessingPlan}
                    className="px-4 py-2 bg-red-600/30 hover:bg-red-600/50 text-red-300 border border-red-500/40 rounded-xl text-xs font-bold transition disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            )}

            {/* Section 2: Extend Trial Period */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-slate-200">Extend Trial Period</span>
                </div>
                <span className="text-[10px] text-slate-400">Adds days to current expiry</span>
              </div>

              {/* Quick Presets */}
              <div className="grid grid-cols-3 gap-2">
                {[7, 14, 30].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={async () => {
                      await handleExtendTrial(managePlanOrg.id, days);
                      setManagePlanOrg(null);
                    }}
                    disabled={isProcessingPlan}
                    className="py-2 bg-slate-800 hover:bg-amber-600/20 text-slate-300 hover:text-amber-300 border border-slate-700 hover:border-amber-500/50 rounded-xl text-xs font-bold transition disabled:opacity-50"
                  >
                    +{days} Days
                  </button>
                ))}
              </div>

              {/* Custom Extension Input */}
              <div className="pt-2 border-t border-slate-800/80 space-y-2">
                <span className="text-[10px] text-slate-400 font-semibold block">Or Specify Custom Extension:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Custom Days:</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="e.g. 21"
                      value={extensionDays || ''}
                      onChange={(e) => {
                        setExtensionDays(e.target.value ? parseInt(e.target.value) : 0);
                        setCustomExpiryDate('');
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Or Specific Expiry Date:</label>
                    <input
                      type="date"
                      value={customExpiryDate}
                      onChange={(e) => {
                        setCustomExpiryDate(e.target.value);
                        setExtensionDays(0);
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const days = extensionDays > 0 ? extensionDays : undefined;
                    const date = customExpiryDate || undefined;
                    if (!days && !date) {
                      alert('Please specify custom days or select a new expiry date.');
                      return;
                    }
                    await handleExtendTrial(managePlanOrg.id, days, date);
                    setManagePlanOrg(null);
                  }}
                  disabled={isProcessingPlan || (!extensionDays && !customExpiryDate)}
                  className="w-full py-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-slate-950 font-bold rounded-lg text-xs transition"
                >
                  Apply Custom Extension
                </button>
              </div>
            </div>

            {/* Section 3: Grant 1-Year Access (Annual Plan) */}
            <div className="p-4 bg-gradient-to-r from-indigo-950/40 to-purple-950/40 border border-indigo-500/30 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-bold text-indigo-200">Grant 1-Year Access (Annual Subscription)</span>
                </div>
                <span className="text-[10px] text-indigo-300 font-mono">365 Days</span>
              </div>
              <p className="text-[11px] text-slate-300">
                Immediately upgrades this tenant to full annual access for 365 days from today, setting plan to <strong className="text-indigo-300">ACTIVE_ANNUAL</strong>.
              </p>
              <button
                type="button"
                onClick={async () => {
                  if (confirm(`Grant full 1-Year Annual Access (365 days) to ${managePlanOrg.name}?`)) {
                    await handleGrantAnnual(managePlanOrg.id);
                    setManagePlanOrg(null);
                  }
                }}
                disabled={isProcessingPlan}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/30"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Activate 1-Year Access (365 Days)</span>
              </button>
            </div>

            {/* Section 4: Suspend / Restore Account Access */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2.5">
              <span className="text-xs font-bold text-slate-300 block">Workspace Access Control</span>
              {managePlanOrg.status === 'SUSPENDED' || managePlanOrg.status === 'REJECTED' ? (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] text-amber-300/80">Account is currently suspended/inactive.</p>
                  <button
                    type="button"
                    onClick={async () => {
                      await handleReactivateTenant(managePlanOrg.id);
                      setManagePlanOrg(null);
                    }}
                    disabled={isProcessingPlan}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition disabled:opacity-50"
                  >
                    Restore / Reactivate Workspace
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Reason for suspension (optional)"
                      value={suspendReason}
                      onChange={(e) => setSuspendReason(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (confirm(`Are you sure you want to suspend workspace access for ${managePlanOrg.name}?`)) {
                          await handleSuspendTenant(managePlanOrg.id, suspendReason);
                          setManagePlanOrg(null);
                        }
                      }}
                      disabled={isProcessingPlan}
                      className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 rounded-lg text-xs font-bold transition disabled:opacity-50"
                    >
                      Suspend Access
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setManagePlanOrg(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: ONBOARD NEW BUSINESS MODAL */}
      {/* ========================================================================= */}
      {showAddOrgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-3.5 sm:p-5 space-y-3 shadow-2xl max-h-[94vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Onboard Service Business</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddOrgModal(false)}
                className="text-slate-400 hover:text-white text-sm p-1 shrink-0"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateOrganization} className="space-y-2.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Business / Company Name *</label>
                <input
                  type="text"
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  placeholder="e.g. Zen Herbal Spa or Dr. Rao Dental Clinic"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Business Industry Domain *</label>
                <select
                  value={newOrgType}
                  onChange={(e) => setNewOrgType(e.target.value as BusinessType)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  {BUSINESS_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">City *</label>
                  <input
                    type="text"
                    value={newOrgCity}
                    onChange={(e) => setNewOrgCity(e.target.value)}
                    placeholder="e.g. Bengaluru"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Currency</label>
                  <select
                    value={newOrgCurrency}
                    onChange={(e) => setNewOrgCurrency(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="INR">₹ INR (India)</option>
                    <option value="USD">$ USD (Global)</option>
                    <option value="EUR">€ EUR (Europe)</option>
                    <option value="GBP">£ GBP (UK)</option>
                    <option value="AED">AED (UAE)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Official Email</label>
                  <input
                    type="email"
                    value={newOrgEmail}
                    onChange={(e) => setNewOrgEmail(e.target.value)}
                    placeholder="contact@business.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Official Phone</label>
                  <input
                    type="text"
                    value={newOrgPhone}
                    onChange={(e) => setNewOrgPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Statutory Tax ID (GSTIN / VAT / EIN)</label>
                <input
                  type="text"
                  value={newOrgTaxId}
                  onChange={(e) => setNewOrgTaxId(e.target.value)}
                  placeholder="e.g. 29ABCDE1234F1Z5"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              {/* Owner / Staff Initial Credentials */}
              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-indigo-900/40 space-y-3">
                <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs">
                  <Key className="w-3.5 h-3.5" />
                  <span>Primary Provider Owner & Staff Credentials</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-300">Owner Full Name *</label>
                    <input
                      type="text"
                      value={newOwnerName}
                      onChange={(e) => setNewOwnerName(e.target.value)}
                      placeholder="e.g. Kavitha Ramesh"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-300">Owner Login ID *</label>
                    <input
                      type="text"
                      value={newOwnerLoginId}
                      onChange={(e) => setNewOwnerLoginId(e.target.value)}
                      placeholder="e.g. kishore or STF-BLISS-01"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-amber-400 font-mono font-bold placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Master Password *</label>
                  <input
                    type="text"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="e.g. Bliss#2026!"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                  <p className="text-[10px] text-slate-400">
                    The newly onboarded provider will log in using this ID and Password with zero data leakage.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddOrgModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-1.5"
                >
                  <span>{formSubmitting ? 'Onboarding...' : 'Deploy Tenant Organization'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: ADD CATEGORY MODAL */}
      {/* ========================================================================= */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-3.5 sm:p-4 space-y-2.5 shadow-2xl max-h-[94vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Add Master Category</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddCategoryModal(false)}
                className="text-slate-400 hover:text-white p-1 shrink-0"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-2.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Category Unique ID *</label>
                <input
                  type="text"
                  value={newCatId}
                  onChange={(e) => setNewCatId(e.target.value)}
                  placeholder="e.g. SOLAR_ENERGY"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono uppercase focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Category Display Name *</label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Solar Energy & Green Tech"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Emoji / Icon</label>
                <input
                  type="text"
                  value={newCatIcon}
                  onChange={(e) => setNewCatIcon(e.target.value)}
                  placeholder="e.g. ☀️"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Short Description</label>
                <input
                  type="text"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Solar rooftop and battery installations"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddCategoryModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: ADD SUBCATEGORY MODAL */}
      {/* ========================================================================= */}
      {showAddSubcategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-3.5 sm:p-4 space-y-2.5 shadow-2xl max-h-[94vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-bold text-sm sm:text-base text-white flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Add Sub-Category</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddSubcategoryModal(false)}
                className="text-slate-400 hover:text-white p-1 shrink-0"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubcategory} className="space-y-2.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Parent Category</label>
                <input
                  type="text"
                  value={selectedCategoryForSub}
                  disabled
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-400 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Subcategory Unique ID *</label>
                <input
                  type="text"
                  value={newSubId}
                  onChange={(e) => setNewSubId(e.target.value)}
                  placeholder="e.g. rooftop_solar"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Subcategory Name *</label>
                <input
                  type="text"
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  placeholder="e.g. Rooftop Solar Panel Installation"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Emoji / Icon</label>
                <input
                  type="text"
                  value={newSubIcon}
                  onChange={(e) => setNewSubIcon(e.target.value)}
                  placeholder="e.g. ⚡"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddSubcategoryModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl"
                >
                  Save Subcategory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Success Confirmation Modal */}
      {createdTenantData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl max-w-lg w-full p-3.5 sm:p-5 space-y-3 shadow-2xl max-h-[94vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-white truncate">Workspace Initialized</h3>
                  <p className="text-[11px] text-emerald-400 truncate">Isolated Clean Slate Workspace</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreatedTenantData(null)}
                className="text-slate-400 hover:text-white text-sm p-1 shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Business / Brand:</span>
                <span className="font-bold text-white text-sm">{createdTenantData.organization.name}</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Workspace Code:</span>
                <span className="font-mono font-bold text-amber-400 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-900">
                  {createdTenantData.organization.companyCode || createdTenantData.organization.id}
                </span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Owner Name:</span>
                <span className="text-slate-200 font-semibold">{createdTenantData.owner.name}</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-400">Staff Login ID:</span>
                <span className="font-mono font-bold text-indigo-400 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-900/60">
                  {createdTenantData.owner.userId}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Password:</span>
                <span className="font-mono text-emerald-400 font-bold bg-slate-900 px-2 py-0.5 rounded">
                  {createdTenantData.plainPassword}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const baseUrl = typeof window !== 'undefined' ? window.location.origin : (process.env.NEXT_PUBLIC_APP_URL || 'https://services.nearlook.in');
                  const text = `Tenant: ${createdTenantData.organization.name}\nWorkspace Code: ${createdTenantData.organization.companyCode || createdTenantData.organization.id}\nOwner: ${createdTenantData.owner.name}\nLogin ID: ${createdTenantData.owner.userId}\nPassword: ${createdTenantData.plainPassword}\nPortal: ${baseUrl}/login`;
                  navigator.clipboard.writeText(text);
                  setCopiedKey('new-created');
                  setTimeout(() => setCopiedKey(null), 3000);
                }}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                {copiedKey === 'new-created' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedKey === 'new-created' ? 'Copied!' : 'Copy Credentials'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleActivateTenant(createdTenantData.organization.id)}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-1.5 cursor-pointer"
              >
                <span>Launch CRM Workspace</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
