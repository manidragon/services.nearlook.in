'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Key,
  Lock,
  Clock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Building,
  ShoppingBag,
  Briefcase,
  Phone,
  Mail,
  Shield,
  Layers,
  Check,
  Rocket,
  Calendar,
  ChevronRight,
  ChevronLeft,
  MapPin,
  Tag
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { StaffMember, CustomerUser, Organization } from '@/lib/types';
import { DEMO_PROFILES } from '@/lib/auth';
import { MARKETPLACE_CATEGORIES, MARKETPLACE_ZONES } from '@/lib/marketplaceCategories';

export default function LoginPage() {
  const router = useRouter();
  const { login, loginCustomer, isAuthenticated, userType, activeOrganization } = useAuth();

  const [activeTab, setActiveTab] = useState<'PROVIDER' | 'REGISTER_TRIAL' | 'BUYER'>('PROVIDER');
  
  // Two-Tier Login Fields
  const [companyCodeOrEmail, setCompanyCodeOrEmail] = useState('');
  const [userIdOrEmail, setUserIdOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Buyer Fields
  const [buyerIdentifier, setBuyerIdentifier] = useState('+919087654321');
  const [buyerOtp, setBuyerOtp] = useState('123456');
  const [showBuyerPassword, setShowBuyerPassword] = useState(false);

  // Self-Service 14-Day Trial Registration State
  const [trialStep, setTrialStep] = useState<1 | 2>(1);
  const [trialBusinessName, setTrialBusinessName] = useState('');
  const [trialBusinessEmail, setTrialBusinessEmail] = useState('');
  const [trialBusinessPhone, setTrialBusinessPhone] = useState('');
  const [trialCity, setTrialCity] = useState('Theni');
  const [trialCategory, setTrialCategory] = useState('SALON_SPA');
  const [trialSubcategory, setTrialSubcategory] = useState('haircut_men');
  const [trialOwnerName, setTrialOwnerName] = useState('');
  const [trialOwnerLoginId, setTrialOwnerLoginId] = useState('');
  const [trialPassword, setTrialPassword] = useState('');
  const [trialConfirmPassword, setTrialConfirmPassword] = useState('');
  const [showTrialPassword, setShowTrialPassword] = useState(false);
  const [showTrialConfirmPassword, setShowTrialConfirmPassword] = useState(false);
  const [generatedCompanyCode, setGeneratedCompanyCode] = useState('');
  const [trialSubmittedData, setTrialSubmittedData] = useState<{
    companyCode: string;
    businessName: string;
    category: string;
    ownerName: string;
    email: string;
  } | null>(null);

  // General State
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [staffList, setStaffList] = useState<StaffMember[]>(DEMO_PROFILES);
  const [customers, setCustomers] = useState<CustomerUser[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);

  useEffect(() => {
    document.title = 'Nearlook Multi-Tenant Cloud | Service Provider & Customer Portal';

    // If already authenticated, redirect to appropriate portal
    if (isAuthenticated) {
      if (userType === 'BUYER') {
        router.push('/marketplace');
      } else if (userType === 'SUPER_ADMIN') {
        router.push('/admin');
      } else {
        router.push('/');
      }
    }
  }, [isAuthenticated, userType, router]);

  useEffect(() => {
    // Generate preview company code for trial
    setGeneratedCompanyCode(`SP-${Math.floor(1000 + Math.random() * 9000)}`);

    // Fetch active staff
    fetch('/api/staff?scope=all')
      .then(r => r.json())
      .then(d => {
        if (d.success && Array.isArray(d.data) && d.data.length > 0) {
          setStaffList(d.data);
        }
      })
      .catch(() => { });

    // Fetch organizations
    fetch('/api/organizations')
      .then(r => r.json())
      .then(d => {
        if (d.success && Array.isArray(d.data)) {
          setOrganizations(d.data);
        }
      })
      .catch(() => { });

    // Fetch demo customer users
    fetch('/api/customers')
      .then(r => r.json())
      .then(d => {
        if (d.success && Array.isArray(d.data)) {
          setCustomers(d.data);
        }
      })
      .catch(() => { });
  }, []);

  // Real-time matched workspace for Tier 1
  const matchedOrganization = useMemo(() => {
    if (!companyCodeOrEmail.trim()) return null;
    const clean = companyCodeOrEmail.trim().toLowerCase();
    return organizations.find(o => 
      (o.companyCode && o.companyCode.toLowerCase() === clean) ||
      (o.email && o.email.toLowerCase() === clean) ||
      (o.id && o.id.toLowerCase() === clean) ||
      (o.name && o.name.toLowerCase() === clean)
    ) || null;
  }, [companyCodeOrEmail, organizations]);

  // Available subcategories based on chosen trial category
  const selectedCategoryObj = useMemo(() => {
    return MARKETPLACE_CATEGORIES.find(c => c.id === trialCategory) || MARKETPLACE_CATEGORIES[0];
  }, [trialCategory]);

  const availableSubcategories = useMemo(() => {
    return selectedCategoryObj.subcategories || [];
  }, [selectedCategoryObj]);

  // Real-time password strength criteria
  const passwordCriteria = useMemo(() => {
    return {
      minLength: trialPassword.length >= 8,
      hasUpper: /[A-Z]/.test(trialPassword),
      hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(trialPassword),
      matches: Boolean(trialPassword && trialPassword === trialConfirmPassword)
    };
  }, [trialPassword, trialConfirmPassword]);

  const isPasswordValid = passwordCriteria.minLength && passwordCriteria.hasUpper && passwordCriteria.hasSpecial && passwordCriteria.matches;

  // Handle Two-Tier Provider Login
  const handleProviderLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const cleanCode = companyCodeOrEmail.trim();
    const cleanUser = userIdOrEmail.trim();
    const cleanPass = password.trim();

    if (!cleanCode) {
      setError('Tier 1: Please enter your Workspace ID / Company Code (e.g. SP-XXXX) or Registered Business Email.');
      setLoading(false);
      return;
    }

    if (!cleanUser || !cleanPass) {
      setError('Tier 2: Please enter your Staff User ID and Security Password.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'authenticate',
          companyCode: cleanCode,
          identifier: cleanUser,
          password: cleanPass
        })
      });
      const data = await res.json();
      if (data.success && data.staff) {
        login(data.staff);
        if (data.organization?.id) {
          if (typeof document !== 'undefined') {
            document.cookie = `nearlook_org_id=${data.organization.id}; path=/; max-age=2592000; SameSite=Lax`;
          }
          localStorage.setItem('nearlook_active_org_id', data.organization.id);
        }
        if (data.staff.role === 'FIELD_STAFF') {
          router.push('/portal');
        } else {
          router.push('/');
        }
      } else {
        setError(data.error || 'Authentication failed. Please verify your Workspace Code and User ID.');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication service unreachable.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Self-Service 14-Day Free Trial Registration
  const handleRegisterTrial = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (trialStep === 1) {
      if (!trialBusinessName.trim()) {
        setError('Please enter your Business Name.');
        return;
      }
      if (!trialBusinessEmail.trim()) {
        setError('Please enter your Registered Business Email.');
        return;
      }
      setTrialStep(2);
      return;
    }

    // Step 2 Submission
    if (!trialOwnerName.trim()) {
      setError('Please enter Owner Full Name.');
      return;
    }
    if (!trialOwnerLoginId.trim()) {
      setError('Please choose an Owner User ID or Email.');
      return;
    }
    if (!passwordCriteria.minLength) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (!passwordCriteria.hasUpper) {
      setError('Password must contain at least one uppercase letter (A-Z).');
      return;
    }
    if (!passwordCriteria.hasSpecial) {
      setError('Password must contain at least one special character (!@#$%^&*...).');
      return;
    }
    if (!passwordCriteria.matches) {
      setError('Confirm password does not match.');
      return;
    }

    setLoading(true);
    try {
      const selectedSub = availableSubcategories.find(s => s.id === trialSubcategory);
      const res = await fetch('/api/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'self-register-trial',
          name: trialBusinessName.trim(),
          email: trialBusinessEmail.trim(),
          phone: trialBusinessPhone.trim() || '+91 9999999999',
          city: trialCity,
          category: selectedCategoryObj.id,
          categoryName: selectedCategoryObj.name,
          subcategory: selectedSub?.id || '',
          subcategoryName: selectedSub?.name || '',
          ownerName: trialOwnerName.trim(),
          loginId: trialOwnerLoginId.trim(),
          password: trialPassword.trim(),
          companyCode: generatedCompanyCode
        })
      });

      const data = await res.json();
      if (data.success && data.data) {
        const { organization, companyCode } = data.data;
        const finalCode = companyCode || organization?.companyCode || generatedCompanyCode;
        setTrialSubmittedData({
          companyCode: finalCode,
          businessName: organization?.name || trialBusinessName.trim(),
          category: organization?.categoryName || selectedCategoryObj.name,
          ownerName: trialOwnerName.trim(),
          email: trialBusinessEmail.trim()
        });
        setSuccessMsg(null);
      } else {
        setError(data.error || 'Failed to submit free trial workspace registration.');
      }
    } catch (err: any) {
      setError(err.message || 'Trial registration server error.');
    } finally {
      setLoading(false);
    }
  };

  // Buyer / Customer Login handler
  const handleBuyerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          identifier: buyerIdentifier,
          password: buyerOtp
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        loginCustomer(data.data);
        router.push('/marketplace');
      } else {
        setError(data.error || 'Failed to authenticate customer account.');
      }
    } catch (err: any) {
      setError(err.message || 'Customer login service unavailable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-600 shadow-xl shadow-orange-500/20 text-white font-black text-2xl tracking-tighter">
            NL
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Nearlook Multi-Tenant Cloud
          </h2>
          <p className="text-xs text-slate-400">
            Multi-Tenant CRM & Local Service Provider Portal
          </p>
        </div>

        {/* Top 3-Way Tab Switcher */}
        <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-slate-900/90 border border-slate-800 rounded-2xl backdrop-blur-xl">
          <button
            type="button"
            onClick={() => { setActiveTab('PROVIDER'); setError(null); }}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'PROVIDER'
                ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Provider Login</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('REGISTER_TRIAL'); setError(null); setTrialStep(1); }}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'REGISTER_TRIAL'
                ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
          >
            <Rocket className="w-3.5 h-3.5 text-amber-300" />
            <span>14-Day Trial</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('BUYER'); setError(null); }}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'BUYER'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Customer</span>
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
          {error && (
            <div className="p-3.5 bg-rose-950/60 border border-rose-800/70 rounded-xl text-xs text-rose-300 flex items-start gap-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 bg-emerald-950/60 border border-emerald-800/70 rounded-xl text-xs text-emerald-300 flex items-start gap-2.5 animate-fadeIn font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 1: TWO-TIER MULTI-TENANT SERVICE PROVIDER LOGIN */}
          {/* ========================================================================= */}
          {activeTab === 'PROVIDER' && (
            <form onSubmit={handleProviderLogin} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-orange-500" />
                  <span className="font-bold text-sm text-slate-200">Two-Tier Business Access</span>
                </div>
                <span className="text-[10px] font-mono font-bold bg-orange-500/10 text-orange-400 px-2 py-0.5 rounded border border-orange-500/20">
                  Owner / Admin / Staff
                </span>
              </div>

              {/* TIER 1: WORKSPACE ID / COMPANY CODE */}
              <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-orange-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5" />
                    <span>Tier 1: Company Workspace Code</span>
                  </label>
                  <span className="text-[10px] text-slate-500">Permanent Tenant Key</span>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={companyCodeOrEmail}
                    onChange={(e) => setCompanyCodeOrEmail(e.target.value)}
                    placeholder="Enter your Company Workspace Code (e.g. SP-XXXX)"
                    className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 font-mono tracking-wide"
                    required
                  />
                </div>

                {/* Live Workspace Resolution Preview */}
                {matchedOrganization ? (
                  <div className="p-2 bg-emerald-950/40 border border-emerald-800/50 rounded-xl flex items-center justify-between text-xs text-emerald-300 animate-fadeIn">
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                      <span className="font-bold truncate">{matchedOrganization.name}</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-emerald-900/60 px-2 py-0.5 rounded text-emerald-200 border border-emerald-700/40 shrink-0">
                      Code: {matchedOrganization.companyCode || matchedOrganization.id}
                    </span>
                  </div>
                ) : companyCodeOrEmail.trim().length >= 3 ? (
                  <p className="text-[10px] text-amber-400/90 flex items-center gap-1.5 animate-fadeIn">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Workspace not found. Check code or enter registered email.</span>
                  </p>
                ) : null}
              </div>

              {/* TIER 2: ROLE CREDENTIALS (USER ID & PASSWORD) */}
              <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-orange-500" />
                    <span>Tier 2: Role Credentials</span>
                  </label>
                  <span className="text-[10px] text-slate-500">Owner, Admin, or Staff ID</span>
                </div>

                <div className="space-y-1">
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={userIdOrEmail}
                      onChange={(e) => setUserIdOrEmail(e.target.value)}
                      placeholder="Enter your User ID or Email"
                      className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Security Password"
                      className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-10 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold rounded-xl text-xs shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
              >
                <span>{loading ? 'Verifying Workspace & Role...' : 'Sign In to Workspace CRM'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Free Trial Callout */}
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => { setActiveTab('REGISTER_TRIAL'); setError(null); }}
                  className="text-xs text-orange-400 hover:text-orange-300 font-bold inline-flex items-center gap-1.5 transition"
                >
                  <Rocket className="w-3.5 h-3.5 text-amber-300" />
                  <span>New Service Provider? Start 14-Day Free Trial &rarr;</span>
                </button>
              </div>
            </form>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: SELF-SERVICE 14-DAY FREE TRIAL REGISTRATION WIZARD */}
          {/* ========================================================================= */}
          {activeTab === 'REGISTER_TRIAL' && (
            <form onSubmit={handleRegisterTrial} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <Rocket className="w-4 h-4 text-blue-400" />
                  <span className="font-bold text-sm text-slate-200">Start 14-Day Free Trial</span>
                </div>
                <span className="text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 px-2.5 py-0.5 rounded-full border border-blue-500/20">
                  Step {trialStep} of 2
                </span>
              </div>

              {/* STEP 1: BUSINESS PROFILE & SERVICE CATEGORY */}
              {trialStep === 1 && (
                <div className="space-y-3 animate-fadeIn">
                  <div className="p-3 bg-blue-950/30 border border-blue-900/50 rounded-xl text-[11px] text-blue-300">
                    ✨ Zero credit card required. Instant CRM workspace provisioning with pre-built service suggestions for your exact category.
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-300">Business / Company Name *</label>
                    <input
                      type="text"
                      value={trialBusinessName}
                      onChange={(e) => setTrialBusinessName(e.target.value)}
                      placeholder="e.g. Royal Glow Unisex Salon & Spa"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-medium"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-300">Registered Business Email *</label>
                      <input
                        type="email"
                        value={trialBusinessEmail}
                        onChange={(e) => setTrialBusinessEmail(e.target.value)}
                        placeholder="owner@business.com"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-medium"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-300">Business WhatsApp / Phone</label>
                      <input
                        type="text"
                        value={trialBusinessPhone}
                        onChange={(e) => setTrialBusinessPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                      />
                    </div>
                  </div>

                  {/* MASTER CATEGORY SELECTOR */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-300 flex items-center justify-between">
                      <span>Service Category *</span>
                      <span className="text-[10px] text-blue-400">Controls service suggestions</span>
                    </label>
                    <select
                      value={trialCategory}
                      onChange={(e) => {
                        setTrialCategory(e.target.value);
                        const cat = MARKETPLACE_CATEGORIES.find(c => c.id === e.target.value);
                        if (cat?.subcategories?.[0]) {
                          setTrialSubcategory(cat.subcategories[0].id);
                        }
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-medium"
                    >
                      {MARKETPLACE_CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.icon} {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* DYNAMIC SUBCATEGORY SELECTOR */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-300">Primary Sub-Category *</label>
                    <select
                      value={trialSubcategory}
                      onChange={(e) => setTrialSubcategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-medium"
                    >
                      {availableSubcategories.map(sub => (
                        <option key={sub.id} value={sub.id}>
                          {sub.icon || '📌'} {sub.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* OPERATING CITY / ZONE */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-300">Operating City / Marketplace Zone</label>
                    <select
                      value={trialCity}
                      onChange={(e) => setTrialCity(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-medium"
                    >
                      {MARKETPLACE_ZONES.filter(z => z.id !== 'ALL').map(zone => (
                        <option key={zone.id} value={zone.id}>
                          {zone.icon} {zone.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Continue to Step 2: Owner Credentials</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 2: OWNER ACCOUNT & WORKSPACE CODE CONFIRMATION */}
              {trialStep === 2 && !trialSubmittedData && (
                <div className="space-y-3 animate-fadeIn">
                  {/* GENERATED COMPANY CODE PREVIEW BANNER */}
                  <div className="p-3.5 bg-gradient-to-r from-blue-950/80 to-indigo-950/80 border border-blue-800/60 rounded-2xl flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-blue-300 font-bold uppercase tracking-wider block">Generated Workspace Code</span>
                      <strong className="text-base text-white font-mono tracking-widest">{generatedCompanyCode}</strong>
                    </div>
                    <span className="px-2.5 py-1 bg-blue-500/20 text-blue-300 font-bold rounded-lg border border-blue-400/30 text-[11px]">
                      14-Day Free Trial
                    </span>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-300">Owner Full Name *</label>
                    <input
                      type="text"
                      value={trialOwnerName}
                      onChange={(e) => setTrialOwnerName(e.target.value)}
                      placeholder="e.g. Ramesh Sundaram"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-medium"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-300 flex items-center justify-between">
                      <span>Owner / Admin User ID or Email *</span>
                      <span className="text-[10px] text-slate-500">Allows lowercase & email format</span>
                    </label>
                    <input
                      type="text"
                      value={trialOwnerLoginId}
                      onChange={(e) => setTrialOwnerLoginId(e.target.value)}
                      placeholder="e.g. kishore@nearlook.com or kishore"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono font-medium"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-300">Security Password *</label>
                      <div className="relative">
                        <input
                          type={showTrialPassword ? 'text' : 'password'}
                          value={trialPassword}
                          onChange={(e) => setTrialPassword(e.target.value)}
                          placeholder="Min 8 chars, 1 upper, 1 special"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-9 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowTrialPassword(!showTrialPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                        >
                          {showTrialPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-300">Confirm Password *</label>
                      <div className="relative">
                        <input
                          type={showTrialConfirmPassword ? 'text' : 'password'}
                          value={trialConfirmPassword}
                          onChange={(e) => setTrialConfirmPassword(e.target.value)}
                          placeholder="Repeat password"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-9 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowTrialConfirmPassword(!showTrialConfirmPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                        >
                          {showTrialConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Password Strength Live Checklist */}
                  <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-xl space-y-1.5 text-[11px]">
                    <div className="font-semibold text-slate-400 text-[10px] uppercase tracking-wider">Password Requirements:</div>
                    <div className="grid grid-cols-2 gap-1 text-[11px]">
                      <div className={`flex items-center gap-1.5 ${passwordCriteria.minLength ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        {passwordCriteria.minLength ? <Check className="w-3 h-3 text-emerald-400" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-600 ml-1 mr-0.5"></span>}
                        <span>At least 8 characters</span>
                      </div>
                      <div className={`flex items-center gap-1.5 ${passwordCriteria.hasUpper ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        {passwordCriteria.hasUpper ? <Check className="w-3 h-3 text-emerald-400" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-600 ml-1 mr-0.5"></span>}
                        <span>1+ Uppercase (A-Z)</span>
                      </div>
                      <div className={`flex items-center gap-1.5 ${passwordCriteria.hasSpecial ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        {passwordCriteria.hasSpecial ? <Check className="w-3 h-3 text-emerald-400" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-600 ml-1 mr-0.5"></span>}
                        <span>1+ Special char (!@#...)</span>
                      </div>
                      <div className={`flex items-center gap-1.5 ${passwordCriteria.matches ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        {passwordCriteria.matches ? <Check className="w-3 h-3 text-emerald-400" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-600 ml-1 mr-0.5"></span>}
                        <span>Passwords match</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setTrialStep(1)}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs flex items-center gap-1 transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !isPasswordValid}
                      className="flex-1 py-2.5 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold rounded-xl text-xs shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>{loading ? 'Submitting Application...' : 'Submit Trial Application 🚀'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* POST-REGISTRATION APPROVAL GATE SCREEN */}
              {trialSubmittedData && (
                <div className="space-y-4 animate-fadeIn p-4 bg-gradient-to-b from-blue-950/40 to-slate-950 border border-blue-800/60 rounded-2xl text-center">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <Clock className="w-6 h-6 animate-pulse" />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-300 px-3 py-1 rounded-full border border-amber-500/30 inline-block">
                      PENDING SUPER ADMIN APPROVAL
                    </span>
                    <h3 className="text-base font-bold text-white">Application Received!</h3>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      Your trial workspace has been provisioned and is awaiting Super Admin verification.
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-xl text-left space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                      <span className="text-[11px] text-slate-400">Company Workspace Code:</span>
                      <span className="text-xs font-mono font-bold text-amber-400">{trialSubmittedData.companyCode}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Business Name:</span>
                      <span className="font-bold text-white">{trialSubmittedData.businessName}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Service Category:</span>
                      <span className="text-blue-300">{trialSubmittedData.category}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-blue-950/30 border border-blue-900/40 rounded-xl text-[11px] text-blue-200 text-left space-y-1">
                    <p className="font-bold flex items-center gap-1.5 text-blue-300">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                      <span>Approval Workflow & 14-Day Timer:</span>
                    </p>
                    <p className="text-slate-300">
                      Your 14-day free trial clock starts <strong>only when Super Admin approves your registration</strong>. Once approved, log in with your Workspace Code <strong className="text-white font-mono">({trialSubmittedData.companyCode})</strong> and your chosen Owner credentials.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setCompanyCodeOrEmail(trialSubmittedData.companyCode);
                      setTrialSubmittedData(null);
                      setTrialStep(1);
                      setActiveTab('PROVIDER');
                    }}
                    className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition"
                  >
                    Go to Provider Login &rarr;
                  </button>
                </div>
              )}

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => { setActiveTab('PROVIDER'); setError(null); }}
                  className="text-xs text-slate-400 hover:text-slate-200 transition"
                >
                  Already have a Workspace Code? Sign In &rarr;
                </button>
              </div>
            </form>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: CUSTOMER / BUYER LOGIN */}
          {/* ========================================================================= */}
          {activeTab === 'BUYER' && (
            <form onSubmit={handleBuyerLogin} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-emerald-500" />
                  <span className="font-bold text-sm text-slate-200">Customer & Client Marketplace</span>
                </div>
                <span className="text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
                  Buyer Account
                </span>
              </div>

              <div className="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-xl text-xs text-emerald-300">
                Book services, track orders, view quotations, and manage appointments across all verified local service providers.
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">Registered Mobile or Email</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={buyerIdentifier}
                    onChange={(e) => setBuyerIdentifier(e.target.value)}
                    placeholder="+91 90876 54321 or priya.sharma@example.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-300">OTP / Password</label>
                  <span className="text-[10px] text-emerald-400 font-mono">Demo OTP: 123456</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showBuyerPassword ? 'text' : 'password'}
                    value={buyerOtp}
                    onChange={(e) => setBuyerOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP or Password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-10 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowBuyerPassword(!showBuyerPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showBuyerPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl text-xs shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
              >
                <span>{loading ? 'Entering Marketplace...' : 'Sign In to Service Marketplace'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Fast 1-Click Customer Selection */}
              <div className="pt-3 border-t border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1 font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Quick Demo Customers</span>
                  </span>
                  <span className="text-[10px] text-slate-500">1-click login</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {customers.slice(0, 4).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        loginCustomer(c);
                        router.push('/marketplace');
                      }}
                      className="text-left p-2.5 bg-slate-950/60 hover:bg-slate-800 border border-slate-800/80 hover:border-emerald-500/50 rounded-xl transition-all group cursor-pointer"
                    >
                      <div className="font-bold text-slate-200 group-hover:text-emerald-400 truncate">{c.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">{c.phone}</div>
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Global SuperAdmin Access Link (Separated & Isolated) */}
        <div className="text-center pt-2">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-2 text-xs text-slate-500 hover:text-slate-300 transition-colors p-2 rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-800"
          >
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
            <span>Platform Root SuperAdmin Console &rarr;</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
