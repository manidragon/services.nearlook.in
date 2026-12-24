'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building,
  Save,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
  Phone,
  Mail,
  MapPin,
  Landmark,
  Sparkles,
  RefreshCw,
  Eye,
  Sliders,
  Shield,
  Layers,
  HelpCircle,
  Copy,
  Check,
  Printer,
  Download,
  Upload,
  Trash2,
  Image as ImageIcon,
  Link2
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { Organization, BusinessType } from '@/lib/types';
import UniversalDocumentHeader from '@/components/documents/UniversalDocumentHeader';
import UniversalDocumentFooter from '@/components/documents/UniversalDocumentFooter';

const BUSINESS_TYPES: { value: BusinessType; label: string; icon: string }[] = [
  { value: 'IT_SOFTWARE', label: 'IT, Software & Digital Agency', icon: '💻' },
  { value: 'SALON_SPA', label: 'Salon, Spa & Wellness Center', icon: '💇' },
  { value: 'HEALTHCARE_CLINIC', label: 'Healthcare, Clinic & Doctor Consultation', icon: '🩺' },
  { value: 'HOME_SERVICES_ELECTRICAL_PLUMBING', label: 'Electrical, Plumbing & Handyman', icon: '⚡' },
  { value: 'APPLIANCE_REPAIR', label: 'Appliance Repair & Maintenance AMC', icon: '🔧' },
  { value: 'AUTOMOTIVE', label: 'Automotive Garage & Vehicle Care', icon: '🚗' },
  { value: 'TRAVEL_TOURISM', label: 'Travel Agency & Tour Operators', icon: '✈️' },
  { value: 'CLEANING_FACILITY', label: 'Cleaning & Facility Management', icon: '🧹' },
  { value: 'CONSULTING_PROFESSIONAL', label: 'Professional Consulting & Legal', icon: '⚖️' },
  { value: 'GENERAL_SERVICES', label: 'Universal Service Business Provider', icon: '🏢' },
];

const CURRENCY_OPTIONS = [
  { code: 'INR', symbol: '₹', label: 'Indian Rupee (₹ INR)' },
  { code: 'USD', symbol: '$', label: 'US Dollar ($ USD)' },
  { code: 'EUR', symbol: '€', label: 'Euro (€ EUR)' },
  { code: 'GBP', symbol: '£', label: 'British Pound (£ GBP)' },
  { code: 'AED', symbol: 'AED', label: 'UAE Dirham (AED)' }
];

export default function OrganizationSettingsPage() {
  const { activeOrganization, refreshOrganization, switchOrganization, isOwnerOrAdmin, currentSuperAdmin } = useAuth();

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState<string>('org-nearlook-01');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'DETAILS' | 'PREVIEW'>('DETAILS');

  // Form Fields
  const [name, setName] = useState('');
  const [businessType, setBusinessType] = useState<BusinessType>('IT_SOFTWARE');
  const [category, setCategory] = useState('SALON_SPA');
  const [subcategory, setSubcategory] = useState('');
  const [masterCategories, setMasterCategories] = useState<any[]>([]);
  const [copiedCode, setCopiedCode] = useState(false);
  const [tagline, setTagline] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [showLogoUrlInput, setShowLogoUrlInput] = useState(false);
  const [logoPreviewError, setLogoPreviewError] = useState(false);
  const [logoStatusMsg, setLogoStatusMsg] = useState<string | null>(null);
  const [taxId, setTaxId] = useState('');
  const [taxLabel, setTaxLabel] = useState('GSTIN');
  const [currency, setCurrency] = useState('INR');
  const [currencySymbol, setCurrencySymbol] = useState('₹');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('India');
  const [postalCode, setPostalCode] = useState('');
  const [googleMapUrl, setGoogleMapUrl] = useState('');

  // Bank & Settlement Details
  const [bankAccountName, setBankAccountName] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankIfscCode, setBankIfscCode] = useState('');
  const [bankUpiId, setBankUpiId] = useState('');

  // Document Prefixes & Terms
  const [invoicePrefix, setInvoicePrefix] = useState('INV');
  const [quotationPrefix, setQuotationPrefix] = useState('QTN');
  const [receiptPrefix, setReceiptPrefix] = useState('RCP');
  const [termsAndConditions, setTermsAndConditions] = useState('');
  const [lateFeeTerms, setLateFeeTerms] = useState('');

  // Payslip Template Customization
  const [payslipHeaderTitle, setPayslipHeaderTitle] = useState('CONFIDENTIAL MONTHLY SALARY SLIP');
  const [payslipCompanyNameOverride, setPayslipCompanyNameOverride] = useState('');
  const [payslipCompanyAddressOverride, setPayslipCompanyAddressOverride] = useState('');
  const [earning1Label, setEarning1Label] = useState('Basic Salary (50%)');
  const [earning2Label, setEarning2Label] = useState('House Rent Allowance (HRA 30%)');
  const [earning3Label, setEarning3Label] = useState('Special Allowance & Performance Perks (20%)');
  const [deduction1Label, setDeduction1Label] = useState('Unapproved Absences / Leave Deductions');
  const [deduction2Label, setDeduction2Label] = useState('Half-Days & Late Clock-ins');
  const [deduction3Label, setDeduction3Label] = useState('Professional Tax (PT)');
  const [payslipFooterNotes, setPayslipFooterNotes] = useState('This is a computer-generated official monthly salary slip. Authorized and verified.');

  // Load all organizations
  const loadOrganizations = async () => {
    try {
      setLoading(true);
      const [res, catRes] = await Promise.all([
        fetch('/api/organizations'),
        fetch('/api/categories')
      ]);
      const data = await res.json();
      const catData = await catRes.json();
      if (catData.success && catData.data) {
        setMasterCategories(catData.data.categories || []);
      }
      if (data.success && Array.isArray(data.data)) {
        setOrganizations(data.data);
        const currentActive = activeOrganization?.id || data.activeOrganization?.id || selectedOrgId;
        setSelectedOrgId(currentActive);
        populateFields(data.data.find((o: Organization) => o.id === currentActive) || data.data[0]);
      }
    } catch (e: any) {
      setError(e.message || 'Failed to load organization settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, [activeOrganization?.id]);

  const populateFields = (org: Organization) => {
    if (!org) return;
    setName(org.name || '');
    setBusinessType(org.businessType || 'IT_SOFTWARE');
    setCategory(org.category || (org.businessType as string) || 'SALON_SPA');
    setSubcategory(org.subcategory || '');
    setTagline(org.tagline || '');
    setLogoUrl(org.logoUrl || '');
    setTaxId(org.taxId || '');
    setTaxLabel(org.taxLabel || 'GSTIN');
    setCurrency(org.currency || 'INR');
    setCurrencySymbol(org.currencySymbol || '₹');
    setPhone(org.phone || '');
    setEmail(org.email || '');
    setWebsite(org.website || '');
    setAddress(org.address || '');
    setCity(org.city || '');
    setState(org.state || '');
    setCountry(org.country || 'India');
    setPostalCode(org.postalCode || '');
    setGoogleMapUrl(org.googleMapUrl || '');

    setBankAccountName(org.bankDetails?.accountName || '');
    setBankAccountNumber(org.bankDetails?.accountNumber || '');
    setBankName(org.bankDetails?.bankName || '');
    setBankIfscCode(org.bankDetails?.ifscCode || '');
    setBankUpiId(org.bankDetails?.upiId || '');

    setInvoicePrefix(org.invoicePrefix || 'INV');
    setQuotationPrefix(org.quotationPrefix || 'QTN');
    setReceiptPrefix(org.receiptPrefix || 'RCP');
    setTermsAndConditions(org.termsAndConditions || '');
    setLateFeeTerms(org.lateFeeTerms || '');

    if (org.payslipSettings) {
      setPayslipHeaderTitle(org.payslipSettings.headerTitle || 'CONFIDENTIAL MONTHLY SALARY SLIP');
      setPayslipCompanyNameOverride(org.payslipSettings.companyNameOverride || '');
      setPayslipCompanyAddressOverride(org.payslipSettings.companyAddressOverride || '');
      setEarning1Label(org.payslipSettings.earning1Label || 'Basic Salary (50%)');
      setEarning2Label(org.payslipSettings.earning2Label || 'House Rent Allowance (HRA 30%)');
      setEarning3Label(org.payslipSettings.earning3Label || 'Special Allowance & Performance Perks (20%)');
      setDeduction1Label(org.payslipSettings.deduction1Label || 'Unapproved Absences / Leave Deductions');
      setDeduction2Label(org.payslipSettings.deduction2Label || 'Half-Days & Late Clock-ins');
      setDeduction3Label(org.payslipSettings.deduction3Label || 'Professional Tax (PT)');
      setPayslipFooterNotes(org.payslipSettings.footerNotes || 'This is a computer-generated official monthly salary slip. Authorized and verified.');
    }
  };

  const handleSelectOrgChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newId = e.target.value;
    setSelectedOrgId(newId);
    await switchOrganization(newId);
    const found = organizations.find(o => o.id === newId);
    if (found) {
      populateFields(found);
    }
  };

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value;
    setCurrency(code);
    const matched = CURRENCY_OPTIONS.find(c => c.code === code);
    if (matched) {
      setCurrencySymbol(matched.symbol);
    }
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP, or SVG).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Logo file must be under 5 MB.');
      return;
    }
    setError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) return;

      // Preserve SVG directly; resize raster images up to 512px to keep storage light & crisp
      if (file.type === 'image/svg+xml') {
        setLogoUrl(rawDataUrl);
        setLogoPreviewError(false);
        setLogoStatusMsg('Logo loaded — click Save below to apply across all invoices & quotations.');
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxDim = 512;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const outMime = file.type === 'image/png' || file.type === 'image/webp' ? 'image/png' : 'image/jpeg';
          const compressed = canvas.toDataURL(outMime, 0.9);
          setLogoUrl(compressed);
        } else {
          setLogoUrl(rawDataUrl);
        }
        setLogoPreviewError(false);
        setLogoStatusMsg('Logo ready — click Save below to apply across all invoices & quotations.');
      };
      img.onerror = () => {
        setLogoUrl(rawDataUrl);
        setLogoPreviewError(false);
        setLogoStatusMsg('Logo ready — click Save below to apply across all invoices & quotations.');
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaveSuccess(false);
    setSaving(true);

    try {
      const selectedCatObj = masterCategories.find(c => c.id === category);
      const selectedSubObj = selectedCatObj?.subcategories?.find((s: any) => s.id === subcategory);

      const payload: Partial<Organization> = {
        name,
        businessType: category as any,
        category,
        categoryName: selectedCatObj?.name || category,
        subcategory,
        subcategoryName: selectedSubObj?.name || subcategory,
        tagline,
        logoUrl,
        taxId,
        taxLabel,
        currency,
        currencySymbol,
        phone,
        email,
        website,
        address,
        city,
        state,
        country,
        postalCode,
        googleMapUrl: googleMapUrl.trim(),
        bankDetails: {
          accountName: bankAccountName,
          accountNumber: bankAccountNumber,
          bankName,
          ifscCode: bankIfscCode,
          upiId: bankUpiId
        },
        invoicePrefix,
        quotationPrefix,
        receiptPrefix,
        termsAndConditions,
        lateFeeTerms,
        payslipSettings: {
          headerTitle: payslipHeaderTitle,
          companyNameOverride: payslipCompanyNameOverride,
          companyAddressOverride: payslipCompanyAddressOverride,
          earning1Label,
          earning2Label,
          earning3Label,
          deduction1Label,
          deduction2Label,
          deduction3Label,
          footerNotes: payslipFooterNotes
        }
      };

      const res = await fetch('/api/organizations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedOrgId,
          ...payload
        })
      });

      const data = await res.json();
      if (data.success && data.data) {
        setSaveSuccess(true);
        setLogoStatusMsg(null);
        await refreshOrganization();
        // Dispatch window event so header & sidebar catch updates
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('crm-data-updated'));
        }
        setTimeout(() => setSaveSuccess(false), 4000);
      } else {
        setError(data.error || 'Failed to save organization settings.');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with server.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-4 bg-white p-3 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-200 shadow-sm min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 sm:p-2 bg-orange-100 text-orange-700 rounded-xl shrink-0">
            <Building className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <h1 className="text-base sm:text-xl font-black text-slate-900 tracking-tight truncate">
            Business Settings
          </h1>
        </div>

        {/* Multi-Tenant Switcher / Org Badge */}
        {currentSuperAdmin ? (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="text-[11px] sm:text-xs font-semibold text-slate-600 shrink-0">Org:</div>
            <select
              value={selectedOrgId}
              onChange={handleSelectOrgChange}
              className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 min-w-0 flex-1 sm:flex-initial"
            >
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name} ({org.businessType.replace(/_/g, ' ')})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <span className="text-[10px] sm:text-xs bg-slate-100 text-slate-800 font-bold px-2.5 py-1 rounded-lg border border-slate-200 truncate max-w-full">
            {activeOrganization?.name || 'My Organization'}
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('DETAILS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'DETAILS'
            ? 'bg-orange-500 text-white shadow-sm'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Profile & Legal Configurations</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('PREVIEW')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'PREVIEW'
            ? 'bg-orange-500 text-white shadow-sm'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
        >
          <Eye className="w-4 h-4" />
          <span>Live Quotation & Invoice Preview</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-xs text-emerald-800 flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">
            Organization profile updated successfully! All new Invoices, Quotations, and Receipts will reflect your white-label branding.
          </span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl text-xs text-rose-800 flex items-center gap-2.5 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: ORGANIZATION CONFIGURATION FORM */}
      {/* ========================================================================= */}
      {activeTab === 'DETAILS' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          {/* Section 0: Business Logo & Document Branding */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-orange-600" />
                <span>Business Logo</span>
              </h2>
              <span className="text-[10px] font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                Used on Invoices &amp; Quotations
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {/* Live Logo Preview Box */}
              <div className="w-24 h-20 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0 px-2">
                {logoUrl && !logoPreviewError ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={logoUrl}
                    alt={name || 'Business Logo'}
                    className="max-h-16 max-w-full object-contain"
                    onError={() => setLogoPreviewError(true)}
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-900 to-indigo-900 text-white flex items-center justify-center font-black text-base">
                    {(name || 'CO').slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>

              {/* Upload / Remove / Optional URL Controls */}
              <div className="flex-1 min-w-0 space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl cursor-pointer transition shadow-xs">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{logoUrl ? 'Change Logo' : 'Upload Logo'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleLogoFileUpload}
                      className="sr-only"
                    />
                  </label>

                  {logoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setLogoUrl('');
                        setLogoPreviewError(false);
                        setLogoStatusMsg('Logo removed — click Save below to switch back to company initials.');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl cursor-pointer transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowLogoUrlInput(prev => !prev)}
                    className="inline-flex items-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer transition"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>{showLogoUrlInput ? 'Hide URL' : 'Use Image URL'}</span>
                  </button>
                </div>

                <p className="text-[11px] text-slate-500">
                  PNG, JPG, WebP, or SVG (max 5 MB). Automatically shown on all Tax Invoices, Quotations, Payment Receipts, and Live Previews. If no logo is uploaded, your company initials appear instead.
                </p>

                {logoStatusMsg && (
                  <p className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 inline-block">
                    {logoStatusMsg}
                  </p>
                )}

                {showLogoUrlInput && (
                  <input
                    type="text"
                    value={logoUrl}
                    onChange={(e) => {
                      setLogoUrl(e.target.value);
                      setLogoPreviewError(false);
                      setLogoStatusMsg('Logo URL updated — click Save below to apply.');
                    }}
                    placeholder="https://example.com/your-logo.png"
                    className="w-full max-w-md bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono text-[11px]"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Section 1: Business Identity & Category */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building className="w-4 h-4 text-orange-600" />
                <span>Business Identity & Industry Classification</span>
              </h2>
              <span className="text-[10px] text-slate-400 font-mono">Tenant ID: {selectedOrgId}</span>
            </div>

            {/* Company Workspace Code Banner */}
            {activeOrganization?.companyCode && (
              <div className="p-3.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-amber-800 font-bold uppercase tracking-wider block">Company Workspace Code</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <strong className="text-base font-mono text-amber-950 font-black">{activeOrganization.companyCode}</strong>
                    <span className="text-[10px] bg-amber-200 text-amber-900 font-mono px-2 py-0.5 rounded font-bold">TENANT KEY</span>
                  </div>
                  <p className="text-[11px] text-amber-700 mt-0.5">Permanent workspace ID used by Staff & Admins for login</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(activeOrganization.companyCode || '');
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Company / Enterprise Legal Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nearlook Mart Pvt Ltd or Aura Luxury Spa"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              {/* Master Category Selector */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Service Category *</label>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    const foundCat = masterCategories.find(c => c.id === e.target.value);
                    if (foundCat?.subcategories?.[0]) {
                      setSubcategory(foundCat.subcategories[0].id);
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {masterCategories.length > 0 ? (
                    masterCategories.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.icon || '🏢'} {opt.name}
                      </option>
                    ))
                  ) : (
                    BUSINESS_TYPES.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.icon} {opt.label}
                      </option>
                    ))
                  )}
                </select>
              </div>

              {/* Primary Sub-Category Selector */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Primary Sub-Category *</label>
                <select
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {(masterCategories.find(c => c.id === category)?.subcategories || []).map((sub: any) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.icon || '📌'} {sub.name}
                    </option>
                  ))}
                  {(!masterCategories.find(c => c.id === category)?.subcategories?.length) && (
                    <option value="">General Service Operations</option>
                  )}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Company Tagline / Subtitle</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. Certified Doctors & Diagnostic Consultations"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Statutory Tax, Currency & Legal Structure */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                <span>Statutory Tax (GST / VAT) & Currency Engine</span>
              </h2>
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Reverse Tax Extraction Ready
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Tax Nomenclature Label</label>
                <input
                  type="text"
                  value={taxLabel}
                  onChange={(e) => setTaxLabel(e.target.value)}
                  placeholder="GSTIN, VAT ID, Tax Reg"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Statutory Tax Registration Number</label>
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  placeholder="e.g. 29ABCDE1234F1Z5"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Default Currency & Symbol</label>
                <select
                  value={currency}
                  onChange={handleCurrencyChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {CURRENCY_OPTIONS.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Official Contact & Address */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <MapPin className="w-4 h-4 text-blue-600" />
              <span>Official Commercial Address & Contact Details</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Official Phone / WhatsApp</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43201"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Billing Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="billing@company.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Website URL</label>
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://company.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-semibold text-slate-700">Street Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="42 MG Road, Indiranagar"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">City *</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Karnataka"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="India"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Postal / PIN Code</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="560038"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="font-semibold text-slate-700">Google Maps Location Link (For Customer Direction Button)</label>
                  {googleMapUrl.trim() && (
                    <a
                      href={googleMapUrl.trim()}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-bold text-blue-600 hover:underline"
                    >
                      Test Map Link ↗
                    </a>
                  )}
                </div>
                <input
                  type="url"
                  value={googleMapUrl}
                  onChange={(e) => setGoogleMapUrl(e.target.value)}
                  placeholder="https://maps.app.goo.gl/... or https://www.google.com/maps/place/..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <p className="text-[10px] text-slate-400">
                  Paste your Google Maps share link so customers can tap &quot;Direction&quot; on your storefront profile to navigate directly to your location.
                </p>
              </div>
            </div>
          </div>

          {/* Section 4: Bank Account & Settlement Details */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Landmark className="w-4 h-4 text-purple-600" />
              <span>Commercial Bank Account & UPI Settlement Credentials</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Beneficiary / Account Name</label>
                <input
                  type="text"
                  value={bankAccountName}
                  onChange={(e) => setBankAccountName(e.target.value)}
                  placeholder="Nearlook Mart Pvt Ltd"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Bank Name</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="HDFC Bank"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Account Number</label>
                <input
                  type="text"
                  value={bankAccountNumber}
                  onChange={(e) => setBankAccountNumber(e.target.value)}
                  placeholder="92102001928374"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">IFSC / SWIFT / Routing Code</label>
                <input
                  type="text"
                  value={bankIfscCode}
                  onChange={(e) => setBankIfscCode(e.target.value)}
                  placeholder="HDFC0001234"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="font-semibold text-slate-700">UPI ID / VPA (Instant QR Dispatch)</label>
                <input
                  type="text"
                  value={bankUpiId}
                  onChange={(e) => setBankUpiId(e.target.value)}
                  placeholder="nearlook@hdfcbank"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 5: Document Prefixes & Terms */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <FileText className="w-4 h-4 text-orange-600" />
              <span>Document Auto-Sequencing & Standard Terms</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Master Invoice Prefix</label>
                <input
                  type="text"
                  value={invoicePrefix}
                  onChange={(e) => setInvoicePrefix(e.target.value)}
                  placeholder="INV"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Quotation Prefix</label>
                <input
                  type="text"
                  value={quotationPrefix}
                  onChange={(e) => setQuotationPrefix(e.target.value)}
                  placeholder="QTN"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Payment Receipt Prefix</label>
                <input
                  type="text"
                  value={receiptPrefix}
                  onChange={(e) => setReceiptPrefix(e.target.value)}
                  placeholder="RCP"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                />
              </div>

              <div className="sm:col-span-3 space-y-1">
                <label className="font-semibold text-slate-700">Standard Payment Terms & Conditions</label>
                <textarea
                  rows={3}
                  value={termsAndConditions}
                  onChange={(e) => setTermsAndConditions(e.target.value)}
                  placeholder="1. Standard 50% advance before kickoff.&#10;2. Invoices due within 7 days of milestone delivery."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="sm:col-span-3 space-y-1">
                <label className="font-semibold text-slate-700">Late Fee & Overdue Interest Policy</label>
                <input
                  type="text"
                  value={lateFeeTerms}
                  onChange={(e) => setLateFeeTerms(e.target.value)}
                  placeholder="2% weekly overdue finance charge applicable on delayed milestones."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Section 6: Official Monthly Salary Slip & Payslip Customization */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>Official Monthly Salary Slip & Print/PDF Export Settings</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Salary Slip Header Title</label>
                <input
                  type="text"
                  value={payslipHeaderTitle}
                  onChange={(e) => setPayslipHeaderTitle(e.target.value)}
                  placeholder="CONFIDENTIAL MONTHLY SALARY SLIP"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Company Name on Payslip (Override)</label>
                <input
                  type="text"
                  value={payslipCompanyNameOverride}
                  onChange={(e) => setPayslipCompanyNameOverride(e.target.value)}
                  placeholder="Leave empty to use main business name"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-semibold text-slate-700">Company Address on Payslip (Override)</label>
                <input
                  type="text"
                  value={payslipCompanyAddressOverride}
                  onChange={(e) => setPayslipCompanyAddressOverride(e.target.value)}
                  placeholder="Leave empty to use main registered business address"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Earning Component 1 Label</label>
                <input
                  type="text"
                  value={earning1Label}
                  onChange={(e) => setEarning1Label(e.target.value)}
                  placeholder="Basic Salary (50%)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Earning Component 2 Label</label>
                <input
                  type="text"
                  value={earning2Label}
                  onChange={(e) => setEarning2Label(e.target.value)}
                  placeholder="House Rent Allowance (HRA 30%)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Earning Component 3 Label</label>
                <input
                  type="text"
                  value={earning3Label}
                  onChange={(e) => setEarning3Label(e.target.value)}
                  placeholder="Special Allowance & Performance Perks (20%)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Deduction 1 Label</label>
                <input
                  type="text"
                  value={deduction1Label}
                  onChange={(e) => setDeduction1Label(e.target.value)}
                  placeholder="Unapproved Absences / Leave Deductions"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-semibold text-slate-700">Payslip Footer Notes & Legal Verification</label>
                <input
                  type="text"
                  value={payslipFooterNotes}
                  onChange={(e) => setPayslipFooterNotes(e.target.value)}
                  placeholder="This is a computer-generated official monthly salary slip. Authorized and verified."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="py-3 px-8 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-orange-500/20 flex items-center gap-2 transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving Configurations...' : 'Save Organization Profile'}</span>
            </button>
          </div>
        </form>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: LIVE DOCUMENT PREVIEW (WHITE-LABEL PREVIEW) */}
      {/* ========================================================================= */}
      {activeTab === 'PREVIEW' && (() => {
        const previewOrg: Organization = {
          id: selectedOrgId,
          name: name || 'Your Company Legal Name',
          slug: 'preview',
          businessType,
          tagline: tagline || 'Universal Business & Professional Services',
          logoUrl,
          taxId,
          taxLabel: taxLabel || 'GSTIN',
          currency,
          currencySymbol,
          phone,
          email,
          website,
          address,
          city,
          state,
          country,
          postalCode,
          bankDetails: {
            accountName: bankAccountName || name || 'Company Corporate Account',
            accountNumber: bankAccountNumber,
            bankName,
            ifscCode: bankIfscCode,
            upiId: bankUpiId
          },
          invoicePrefix: invoicePrefix || 'INV',
          quotationPrefix: quotationPrefix || 'QTN',
          receiptPrefix: receiptPrefix || 'RCP',
          termsAndConditions,
          lateFeeTerms,
          status: 'ACTIVE',
          subscriptionPlan: 'GROWTH',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        return (
          <div id="printable-document" className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 max-w-4xl mx-auto printable-document">
            {/* Dynamic Multi-Tenant Provider Header */}
            <UniversalDocumentHeader
              org={previewOrg}
              documentTitle="TAX INVOICE"
              documentNumber={`${invoicePrefix || 'INV'}-001-26`}
              documentDate={new Date().toLocaleDateString()}
              dueDate={new Date(Date.now() + 7 * 86400000).toLocaleDateString()}
              statusLabel="PAID IN FULL"
              statusType="success"
            />

            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Billed To (Sample Client)</span>
                <strong className="text-slate-900 text-sm block mt-0.5">Acme Global Corporation</strong>
                <span className="text-slate-500 block text-[11px]">+91 98765 43210 • billing@acme.com</span>
                <span className="text-slate-500 block text-[11px]">MG Road, Bengaluru, Karnataka</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Service Contract Type</span>
                <strong className="text-slate-900 text-sm block mt-0.5">Universal SOW Milestone Deliverables</strong>
                <span className="text-slate-500 block text-[11px]">Domain: {businessType.replace(/_/g, ' ')}</span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-4">Scope Description</th>
                    <th className="py-2.5 px-4 text-center">Qty</th>
                    <th className="py-2.5 px-4 text-right">Rate ({currencySymbol})</th>
                    <th className="py-2.5 px-4 text-right">Amount ({currencySymbol})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      Professional Milestone Execution & Specialized Service Deliverables
                    </td>
                    <td className="py-3 px-4 text-center font-mono">1</td>
                    <td className="py-3 px-4 text-right font-mono">{currencySymbol}24,000</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">{currencySymbol}24,000</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      Statutory 18% {taxLabel || 'GST'} (Government Levy)
                    </td>
                    <td className="py-3 px-4 text-center font-mono">1</td>
                    <td className="py-3 px-4 text-right font-mono">{currencySymbol}4,320</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">{currencySymbol}4,320</td>
                  </tr>
                </tbody>
                <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                  <tr>
                    <td colSpan={3} className="py-3 px-4 text-right text-slate-700">Total Contract Value:</td>
                    <td className="py-3 px-4 text-right font-mono text-base text-orange-600">{currencySymbol}28,320</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Dynamic Multi-Tenant Document Footer */}
            <UniversalDocumentFooter
              org={previewOrg}
              customTerms={termsAndConditions}
              lateFeeClause={lateFeeTerms}
              clientName="Acme Global Corporation"
            />

            <div className="flex justify-end items-center gap-2.5 pt-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs flex items-center gap-1.5 transition border border-slate-300 shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-600" />
                <span>Print Preview</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition shadow-sm cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
