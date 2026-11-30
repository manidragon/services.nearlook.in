'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Layers,
  Plus,
  Search,
  Clock,
  Calendar,
  DollarSign,
  Tag,
  CheckCircle2,
  Trash2,
  Edit2,
  AlertCircle,
  Sparkles,
  Building,
  Filter,
  Check,
  X,
  Rocket,
  ShieldCheck,
  ArrowRight,
  Image as ImageIcon
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { ServiceCatalogueItem, ServicePricingType, PrebuiltServiceDefinition } from '@/lib/types';
import { MARKETPLACE_CATEGORIES, getPrebuiltServicesForCategory } from '@/lib/marketplaceCategories';

const PRICING_TYPE_LABELS: Record<ServicePricingType, string> = {
  FIXED: 'Fixed Package Price',
  HOURLY: 'Hourly Billing Rate',
  MONTHLY_RETAINER: 'Monthly Retainer',
  CUSTOM_QUOTE: 'Custom Scope Quote',
  PER_SESSION: 'Per Session / Visit'
};

export default function ServicesPage() {
  const { activeOrganization, currentUser } = useAuth();

  const [services, setServices] = useState<ServiceCatalogueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalTab, setModalTab] = useState<'SUGGESTIONS' | 'CUSTOM'>('SUGGESTIONS');
  const [editingItem, setEditingItem] = useState<ServiceCatalogueItem | null>(null);

  // Suggestions Selection & Custom Pricing State
  const [suggestionSubcatFilter, setSuggestionSubcatFilter] = useState<string>('ALL');
  // Map of selected suggestion ID to custom Starting Price
  const [selectedSuggestions, setSelectedSuggestions] = useState<Record<string, { service: PrebuiltServiceDefinition; startingPrice: number }>>({});

  // Custom Form Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [description, setDescription] = useState('');
  const [pricingType, setPricingType] = useState<ServicePricingType>('FIXED');
  const [startingPriceAt, setStartingPriceAt] = useState<number>(499);
  const [durationMinutes, setDurationMinutes] = useState<number>(45);
  const [requiresAppointmentSlot, setRequiresAppointmentSlot] = useState(true);
  const [taxRatePercent, setTaxRatePercent] = useState<number>(18);
  const [deliverableInput, setDeliverableInput] = useState('');
  const [deliverables, setDeliverables] = useState<string[]>([]);
  const [featuredOnMarketplace, setFeaturedOnMarketplace] = useState(true);
  // Multi-Image Gallery State (Phase 17)
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [coverImage, setCoverImage] = useState<string>('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const currencySymbol = activeOrganization?.currencySymbol || '₹';
  const currencyCode = activeOrganization?.currency || 'INR';

  // Resolve active provider's primary category
  const providerCategory = useMemo(() => {
    return activeOrganization?.category || 
      (activeOrganization?.businessType === 'HEALTHCARE_CLINIC' ? 'HEALTHCARE_CLINIC' : 
       activeOrganization?.businessType === 'RETAIL_STORE' ? 'SHOPS_SHOWROOMS' : 'SALON_SPA');
  }, [activeOrganization]);

  const providerCategoryObj = useMemo(() => {
    return MARKETPLACE_CATEGORIES.find(c => c.id === providerCategory) || MARKETPLACE_CATEGORIES[0];
  }, [providerCategory]);

  // Pre-built suggestions strictly scoped to this provider's category
  const prebuiltSuggestions = useMemo(() => {
    return getPrebuiltServicesForCategory(providerCategory, suggestionSubcatFilter === 'ALL' ? undefined : suggestionSubcatFilter);
  }, [providerCategory, suggestionSubcatFilter]);

  const loadServices = async () => {
    try {
      setLoading(true);
      const savedOrgId = typeof window !== 'undefined' ? localStorage.getItem('nearlook_active_org_id') : '';
      const orgId = activeOrganization?.id || (currentUser as any)?.organizationId || savedOrgId;
      if (!orgId) return;
      const res = await fetch(`/api/services/catalog?organizationId=${encodeURIComponent(orgId)}`, {
        headers: { 'x-organization-id': orgId }
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setServices(data.data);
      }
    } catch (err: any) {
      console.error('Failed to load services:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, [activeOrganization?.id, (currentUser as any)?.organizationId]);

  const categories = ['ALL', ...Array.from(new Set(services.map(s => s.category).filter(Boolean)))];

  // Open Add Service Modal
  const handleOpenAddModal = () => {
    setEditingItem(null);
    setModalTab('SUGGESTIONS');
    setSuggestionSubcatFilter('ALL');
    setSelectedSuggestions({});
    setName('');
    setCategory(providerCategoryObj.name);
    setSubcategory(providerCategoryObj.subcategories[0]?.name || '');
    setDescription('');
    setPricingType('FIXED');
    setStartingPriceAt(499);
    setDurationMinutes(45);
    setRequiresAppointmentSlot(providerCategory === 'SALON_SPA' || providerCategory === 'HEALTHCARE_CLINIC');
    setTaxRatePercent(18);
    setDeliverables([]);
    setFeaturedOnMarketplace(true);
    setGalleryImages([]);
    setCoverImage('');
    setNewImageUrl('');
    setError(null);
    setShowModal(true);
  };

  // Open Edit Service Modal
  const handleOpenEditModal = (item: ServiceCatalogueItem) => {
    setEditingItem(item);
    setModalTab('CUSTOM');
    setName(item.name);
    setCategory(item.category);
    setSubcategory(item.subcategory || '');
    setDescription(item.description);
    setPricingType(item.pricingType);
    setStartingPriceAt(item.startingPriceAt ?? item.basePrice ?? 0);
    setDurationMinutes(item.durationMinutes || 45);
    setRequiresAppointmentSlot(item.requiresAppointmentSlot);
    setTaxRatePercent(item.taxRatePercent || 18);
    setDeliverables(item.serviceDeliverables || []);
    setFeaturedOnMarketplace(item.featuredOnMarketplace !== false);
    setGalleryImages(item.galleryImages || (item.imageUrl ? [item.imageUrl] : []));
    setCoverImage(item.coverImage || item.imageUrl || '');
    setNewImageUrl('');
    setError(null);
    setShowModal(true);
  };

  // Toggle Prebuilt Suggestion Selection
  const toggleSuggestion = (s: PrebuiltServiceDefinition) => {
    setSelectedSuggestions(prev => {
      const copy = { ...prev };
      if (copy[s.id]) {
        delete copy[s.id];
      } else {
        copy[s.id] = { service: s, startingPrice: s.suggestedStartingPrice };
      }
      return copy;
    });
  };

  // Update Starting Price for a selected suggestion
  const updateSuggestionPrice = (id: string, price: number) => {
    setSelectedSuggestions(prev => {
      if (!prev[id]) return prev;
      return {
        ...prev,
        [id]: {
          ...prev[id],
          startingPrice: price
        }
      };
    });
  };

  // Bulk Add Selected Suggestions to Catalog
  const handleAddSelectedSuggestions = async () => {
    const itemsToAdd = Object.values(selectedSuggestions);
    if (itemsToAdd.length === 0) {
      setError('Please select at least one service suggestion.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const savedOrgId = typeof window !== 'undefined' ? localStorage.getItem('nearlook_active_org_id') : '';
      const orgId = activeOrganization?.id || (currentUser as any)?.organizationId || savedOrgId || 'org-nearlook-01';

      const payloadItems = itemsToAdd.map(({ service, startingPrice }) => ({
        organizationId: orgId,
        name: service.name,
        category: service.categoryName,
        subcategory: service.subcategoryName,
        description: service.description,
        pricingType: 'FIXED',
        basePrice: Number(startingPrice),
        startingPriceAt: Number(startingPrice),
        currency: currencyCode,
        durationMinutes: service.durationMinutes,
        requiresAppointmentSlot: service.requiresAppointmentSlot,
        taxRatePercent: 18,
        serviceDeliverables: ['Professional Service Guarantee', 'Standard Equipment Included'],
        featuredOnMarketplace: true
      }));

      const res = await fetch('/api/services/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizationId: orgId,
          items: payloadItems
        })
      });

      const data = await res.json();
      if (data.success) {
        setShowModal(false);
        setToastMsg(`✨ Successfully added ${itemsToAdd.length} service(s) to your catalogue!`);
        setTimeout(() => setToastMsg(null), 4000);
        await loadServices();
      } else {
        setError(data.error || 'Failed to add services.');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with server.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddDeliverable = () => {
    if (!deliverableInput.trim()) return;
    setDeliverables([...deliverables, deliverableInput.trim()]);
    setDeliverableInput('');
  };

  const handleRemoveDeliverable = (index: number) => {
    setDeliverables(deliverables.filter((_, i) => i !== index));
  };

  // Save Single Custom Service (or Edit)
  const handleSaveCustomService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category.trim()) {
      setError('Please provide a service title and category.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const savedOrgId = typeof window !== 'undefined' ? localStorage.getItem('nearlook_active_org_id') : '';
      const orgId = activeOrganization?.id || (currentUser as any)?.organizationId || savedOrgId || 'org-nearlook-01';

      const payload = {
        organizationId: orgId,
        name,
        category,
        subcategory,
        description,
        pricingType,
        basePrice: Number(startingPriceAt),
        startingPriceAt: Number(startingPriceAt),
        currency: currencyCode,
        durationMinutes: Number(durationMinutes),
        requiresAppointmentSlot,
        taxRatePercent: Number(taxRatePercent),
        serviceDeliverables: deliverables,
        featuredOnMarketplace,
        galleryImages,
        coverImage: coverImage || galleryImages[0] || '',
        imageUrl: coverImage || galleryImages[0] || ''
      };

      if (editingItem) {
        const res = await fetch('/api/services/catalog', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingItem.id, ...payload })
        });
        const data = await res.json();
        if (data.success) {
          setShowModal(false);
          setToastMsg(`✅ Updated "${name}" successfully.`);
          setTimeout(() => setToastMsg(null), 3500);
          await loadServices();
        } else {
          setError(data.error || 'Failed to update service');
        }
      } else {
        const res = await fetch('/api/services/catalog', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
          setShowModal(false);
          setToastMsg(`✨ Custom service "${name}" added to catalogue.`);
          setTimeout(() => setToastMsg(null), 3500);
          await loadServices();
        } else {
          setError(data.error || 'Failed to create service');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with server.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm('Are you sure you want to remove this service from your catalogue?')) return;
    try {
      const res = await fetch(`/api/services/catalog?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        await loadServices();
        setToastMsg('🗑️ Service removed from catalogue.');
        setTimeout(() => setToastMsg(null), 3000);
      }
    } catch (err) {
      console.error('Failed to delete service:', err);
    }
  };

  const filteredServices = services.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || s.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const totalServices = services.length;
  const activeCount = services.filter(s => s.status === 'ACTIVE').length;
  const timedServicesCount = services.filter(s => s.requiresAppointmentSlot).length;
  const avgStartingPrice = totalServices > 0 
    ? Math.round(services.reduce((acc, s) => acc + (s.startingPriceAt || s.basePrice || 0), 0) / totalServices)
    : 0;

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-900 text-white font-bold rounded-2xl shadow-2xl border border-emerald-700/80 flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 14-Day Free Trial Banner */}
      {activeOrganization?.subscriptionPlan === '14_DAY_TRIAL' && (
        <div className="p-4 bg-gradient-to-r from-blue-900/90 via-indigo-900/90 to-blue-950/90 text-white rounded-2xl border border-blue-700/80 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/20 rounded-xl border border-blue-400/30 text-amber-300">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-sm">14-Day Free Trial Active</span>
                <span className="text-[10px] font-mono font-bold bg-blue-400/20 px-2 py-0.5 rounded border border-blue-400/40 text-blue-200">
                  Workspace: {activeOrganization.companyCode || activeOrganization.id}
                </span>
              </div>
              <p className="text-xs text-blue-200/90 mt-0.5">
                Category: <strong>{providerCategoryObj.name}</strong>. Add your services below to immediately make them visible on the Marketplace and in Lead Generation.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="px-4 py-2 bg-white text-blue-950 font-black rounded-xl text-xs hover:bg-blue-50 shadow-md transition shrink-0 cursor-pointer"
          >
            + Add Category Services
          </button>
        </div>
      )}

      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-100 text-orange-700 rounded-2xl">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>Service Catalogue & Base Pricing</span>
                <span className="text-xs font-mono font-bold bg-orange-100 text-orange-800 px-2.5 py-0.5 rounded-full border border-orange-200">
                  {currencySymbol} {currencyCode}
                </span>
              </h1>
              <p className="text-xs text-slate-500">
                Category: <strong className="text-slate-800">{providerCategoryObj.name}</strong> • Configure pre-built suggestions with flexible &quot;Starting Price At&quot; rates.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="py-2.5 px-4 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold rounded-xl text-xs shadow-lg shadow-orange-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service Offering</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Catalogue Offerings</span>
            <Layers className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalServices}</div>
          <div className="text-[11px] text-emerald-600 font-medium">{activeCount} active in lead forms & marketplace</div>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Slot Booking Duration</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{timedServicesCount}</div>
          <div className="text-[11px] text-blue-600 font-medium">Enforced appointment timing</div>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Avg. Starting Rate</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{currencySymbol}{avgStartingPrice.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 font-medium">Starting Price At base</div>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Workspace Code</span>
            <Building className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-base font-black text-slate-900 font-mono truncate">
            {activeOrganization?.companyCode || activeOrganization?.id || 'SP-1024'}
          </div>
          <div className="text-[11px] text-purple-600 font-bold uppercase tracking-wider truncate">
            {providerCategoryObj.name}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'ALL' ? 'All Services' : cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search service, package, keyword..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      {/* Service Offerings Grid */}
      {filteredServices.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center space-y-3.5">
          <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto text-xl font-black">
            ✨
          </div>
          <h3 className="font-bold text-base text-slate-800">Your Catalogue is Empty</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            You are operating under <strong className="text-slate-800">{providerCategoryObj.name}</strong>. Click below to explore pre-built service suggestions or add custom services with your own starting prices.
          </p>
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-amber-600 text-white font-bold text-xs rounded-xl shadow-md hover:from-orange-600 hover:to-amber-700 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Browse {providerCategoryObj.name} Suggestions</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredServices.map((service) => {
            const displayPrice = service.startingPriceAt ?? service.basePrice ?? 0;
            return (
              <div
                key={service.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                {/* Cover Image & Gallery Count Banner (Phase 17) */}
                {(service.coverImage || service.imageUrl) && (
                  <div className="relative h-36 -mx-5 -mt-5 mb-1 rounded-t-2xl overflow-hidden bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={service.coverImage || service.imageUrl}
                      alt={service.name}
                      className="w-full h-full object-cover"
                    />
                    {service.galleryImages && service.galleryImages.length > 1 && (
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/75 backdrop-blur-xs text-white text-[10px] font-mono font-bold rounded-md flex items-center gap-1 shadow">
                        <ImageIcon className="w-3 h-3 text-orange-400" />
                        {service.galleryImages.length} Photos
                      </span>
                    )}
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap gap-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                          {service.category}
                        </span>
                        {service.subcategory && (
                          <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                            {service.subcategory}
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 pt-0.5 leading-snug">{service.name}</h3>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(service)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Edit Service"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(service.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete Service"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {service.description}
                  </p>

                  {/* Timing & Slot Requirement Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    {service.requiresAppointmentSlot ? (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 font-bold rounded border border-blue-200">
                        <Clock className="w-3 h-3" />
                        <span>{service.durationMinutes} mins slot</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-600 font-medium rounded">
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>On-Demand Service</span>
                      </span>
                    )}

                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-mono rounded">
                      {PRICING_TYPE_LABELS[service.pricingType] || service.pricingType}
                    </span>
                  </div>

                  {/* Scope Deliverables preview */}
                  {service.serviceDeliverables && service.serviceDeliverables.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-1">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Includes</div>
                      <ul className="text-[11px] text-slate-600 space-y-0.5">
                        {service.serviceDeliverables.slice(0, 2).map((d, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                            <span className="truncate">{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Flexible Starting Price At Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-orange-600 font-bold uppercase tracking-wider">Starting Price At</div>
                    <div className="text-base font-black text-slate-900 font-mono">
                      Starting at {currencySymbol}{displayPrice.toLocaleString()}
                      <span className="text-[10px] text-slate-500 font-normal ml-1">
                        {service.taxRatePercent > 0 ? `(+${service.taxRatePercent}% tax)` : ''}
                      </span>
                    </div>
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    service.status === 'ACTIVE' 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    {service.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD / EDIT SERVICE MODAL WITH CATEGORY-SCOPED PRE-BUILT SUGGESTIONS */}
      {/* ========================================================================= */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto flex flex-col space-y-4">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">
                    {editingItem ? 'Edit Service Details' : `Add Services for ${providerCategoryObj.name}`}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Only services matching your industry ({providerCategoryObj.name}) are suggested.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* TAB SELECTOR: PRE-BUILT SUGGESTIONS vs CUSTOM */}
            {!editingItem && (
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setModalTab('SUGGESTIONS')}
                  className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    modalTab === 'SUGGESTIONS'
                      ? 'bg-white text-orange-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Pre-Built {providerCategoryObj.name} ({prebuiltSuggestions.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalTab('CUSTOM')}
                  className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    modalTab === 'CUSTOM'
                      ? 'bg-white text-orange-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Custom Service</span>
                </button>
              </div>
            )}

            {/* ===================================================================== */}
            {/* VIEW 1: PRE-BUILT SUGGESTIONS (CATEGORY & SUBCATEGORY SCOPED) */}
            {/* ===================================================================== */}
            {modalTab === 'SUGGESTIONS' && !editingItem && (
              <div className="space-y-4">
                {/* Subcategory Filter Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
                    Sub-Category:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSuggestionSubcatFilter('ALL')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 transition cursor-pointer ${
                      suggestionSubcatFilter === 'ALL'
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    All Sub-Categories
                  </button>
                  {providerCategoryObj.subcategories.map(sub => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSuggestionSubcatFilter(sub.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 transition cursor-pointer ${
                        suggestionSubcatFilter === sub.id
                          ? 'bg-orange-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {sub.icon || '📌'} {sub.name}
                    </button>
                  ))}
                </div>

                {/* Suggestions List */}
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {prebuiltSuggestions.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No pre-built suggestions found for this subcategory. Switch tab to create a custom service.
                    </div>
                  ) : (
                    prebuiltSuggestions.map((s) => {
                      const isSelected = Boolean(selectedSuggestions[s.id]);
                      const currentPrice = selectedSuggestions[s.id]?.startingPrice ?? s.suggestedStartingPrice;
                      return (
                        <div
                          key={s.id}
                          className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-orange-50/80 border-orange-400 ring-1 ring-orange-400/30'
                              : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/60'
                          }`}
                        >
                          <div className="flex items-start gap-3 flex-1">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSuggestion(s)}
                              className="mt-1 w-4 h-4 rounded text-orange-600 focus:ring-orange-500 cursor-pointer"
                            />
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-xs text-slate-900">{s.name}</h4>
                                <span className="text-[10px] text-slate-500 bg-white px-1.5 py-0.2 rounded border border-slate-200">
                                  {s.subcategoryName}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 line-clamp-1">{s.description}</p>
                              <div className="text-[10px] text-slate-400 flex items-center gap-2 pt-0.5">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-blue-500" />
                                  <span>{s.durationMinutes} mins</span>
                                </span>
                                <span>•</span>
                                <span>{s.serviceMode === 'DOORSTEP' ? 'Doorstep Visit' : s.serviceMode === 'IN_STORE' ? 'In-Store / Studio' : 'Both Doorstep & Studio'}</span>
                              </div>
                            </div>
                          </div>

                          {/* Editable Starting Price Input */}
                          <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200">
                            <span className="text-[10px] font-bold text-slate-500">Starting at {currencySymbol}:</span>
                            <input
                              type="number"
                              min="0"
                              value={currentPrice}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                if (!isSelected) {
                                  toggleSuggestion(s);
                                }
                                updateSuggestionPrice(s.id, val);
                              }}
                              className="w-24 bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-mono font-bold text-slate-900 text-right focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Bottom Action Bar for Suggestions */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div className="text-xs font-bold text-slate-700">
                    {Object.keys(selectedSuggestions).length} service(s) selected
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleAddSelectedSuggestions}
                      disabled={submitting || Object.keys(selectedSuggestions).length === 0}
                      className="px-5 py-2 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold rounded-xl text-xs shadow-md shadow-orange-500/20 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{submitting ? 'Adding...' : `Add ${Object.keys(selectedSuggestions).length} Services to Catalogue`}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ===================================================================== */}
            {/* VIEW 2: CUSTOM SERVICE FORM (OR EDITING EXISTING SERVICE) */}
            {/* ===================================================================== */}
            {(modalTab === 'CUSTOM' || editingItem) && (
              <form onSubmit={handleSaveCustomService} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Service Title / Package Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Deep Tissue Therapy, Split AC Installation, Bridal Makeover"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Category Domain *</label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="e.g. Salons & Spas, Electricals, Home Care"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Sub-Category</label>
                    <input
                      type="text"
                      value={subcategory}
                      onChange={(e) => setSubcategory(e.target.value)}
                      placeholder="e.g. Haircut, Facials, AC Repair"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Pricing Model</label>
                    <select
                      value={pricingType}
                      onChange={(e) => setPricingType(e.target.value as ServicePricingType)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="FIXED">Flexible Starting Base Rate</option>
                      <option value="PER_SESSION">Per Session / Visit Rate</option>
                      <option value="HOURLY">Hourly Rate</option>
                      <option value="MONTHLY_RETAINER">Monthly Retainer</option>
                      <option value="CUSTOM_QUOTE">Custom Estimate Quote</option>
                    </select>
                  </div>

                  {/* STARTING PRICE AT INPUT */}
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 flex items-center justify-between">
                      <span>Starting Price At ({currencySymbol}) *</span>
                      <span className="text-[10px] text-orange-600 font-bold">Base Rate</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={startingPriceAt}
                      onChange={(e) => setStartingPriceAt(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                      required
                    />
                  </div>
                </div>

                {/* Multi-Image Gallery with Cover Photo Selection (Phase 17) */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 block text-xs">Multi-Image Gallery & Cover Photo</span>
                      <p className="text-[11px] text-slate-500">Upload multiple photos or paste URLs. Click any photo to set as Cover.</p>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
                      {galleryImages.length} Image(s)
                    </span>
                  </div>

                  {/* Add Image Input */}
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="Paste Image URL (e.g. https://...)"
                      className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newImageUrl.trim()) {
                          const updated = [...galleryImages, newImageUrl.trim()];
                          setGalleryImages(updated);
                          if (!coverImage) setCoverImage(newImageUrl.trim());
                          setNewImageUrl('');
                        }
                      }}
                      className="px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                    >
                      + Add Photo
                    </button>
                  </div>

                  {/* Image Thumbnails Strip */}
                  {galleryImages.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
                      {galleryImages.map((img, idx) => {
                        const isCover = coverImage === img || (!coverImage && idx === 0);
                        return (
                          <div
                            key={idx}
                            onClick={() => setCoverImage(img)}
                            className={`relative group rounded-xl overflow-hidden border-2 cursor-pointer transition-all h-20 ${
                              isCover ? 'border-orange-500 ring-2 ring-orange-500/30' : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img} alt="Gallery item" className="w-full h-full object-cover" />
                            {isCover && (
                              <span className="absolute top-1 left-1 bg-orange-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                                ★ Cover
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const updated = galleryImages.filter((_, i) => i !== idx);
                                setGalleryImages(updated);
                                if (coverImage === img) {
                                  setCoverImage(updated[0] || '');
                                }
                              }}
                              className="absolute top-1 right-1 bg-black/70 hover:bg-rose-600 text-white rounded-md p-1 opacity-0 group-hover:opacity-100 transition"
                              title="Delete photo"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Appointment Booking Requirements */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      checked={requiresAppointmentSlot}
                      onChange={(e) => setRequiresAppointmentSlot(e.target.checked)}
                      className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4 cursor-pointer"
                    />
                    <span>Requires Time-Slot Booking (Salon, Spa, Clinic, Doctor, In-Person Visit)</span>
                  </label>

                  {requiresAppointmentSlot && (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-600">Booking Slot Duration</label>
                        <select
                          value={durationMinutes}
                          onChange={(e) => setDurationMinutes(Number(e.target.value))}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          <option value={15}>15 Minutes</option>
                          <option value={30}>30 Minutes</option>
                          <option value={45}>45 Minutes</option>
                          <option value={60}>60 Minutes (1 Hour)</option>
                          <option value={90}>90 Minutes (1.5 Hours)</option>
                          <option value={120}>120 Minutes (2 Hours)</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-600">Tax Rate %</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={taxRatePercent}
                          onChange={(e) => setTaxRatePercent(Number(e.target.value))}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Detailed Description & Benefits</label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Outline what is included in this service package..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {/* Service Deliverables Checklist Builder */}
                <div className="space-y-2">
                  <label className="font-semibold text-slate-700">Scope Deliverables Included</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={deliverableInput}
                      onChange={(e) => setDeliverableInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddDeliverable();
                        }
                      }}
                      placeholder="e.g. Free follow-up review, Source code deployment, Sanitization"
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddDeliverable}
                      className="px-3 py-1.5 bg-slate-800 text-white rounded-xl font-bold text-xs cursor-pointer"
                    >
                      Add
                    </button>
                  </div>

                  {deliverables.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {deliverables.map((item, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
                        >
                          <span>{item}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveDeliverable(idx)}
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{submitting ? 'Saving...' : editingItem ? 'Update Service' : 'Save Custom Service'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
