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
  Image as ImageIcon,
  Package,
  Camera,
  ShoppingBag,
  CalendarRange,
  Star,
  RotateCcw,
  MessageCircle,
  Phone,
  CreditCard,
  AlertTriangle,
  User,
  Eye
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { ServiceCatalogueItem, ServicePricingType, PrebuiltServiceDefinition, RentalBillingUnit, RentalDurationUnit, RentalReservation, formatRentalUnitLabel, getRentalUnitDays, calculateRentalCharge, isHourlyRental, hasFeature, getRentalDayAvailability, getRentalRemainingForRange, isActiveBlockingReservation } from '@/lib/types';
import RentalAvailabilityCalendar from '@/components/RentalAvailabilityCalendar';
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

  // Rental Catalogue Features
  const isRentalEnabled = useMemo(() => hasFeature(activeOrganization, 'rental_catalogue_returns'), [activeOrganization]);
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'SERVICES' | 'RENTALS' | 'BOOKINGS'>('ALL');
  const [rentalReservations, setRentalReservations] = useState<RentalReservation[]>([]);
  const [clientsList, setClientsList] = useState<any[]>([]);
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'ALL' | 'PENDING_APPROVAL' | 'RESERVED' | 'PICKED_UP' | 'OVERDUE' | 'RETURNED'>('ALL');

  // Book Rental Modal State
  const [showBookRentalModal, setShowBookRentalModal] = useState(false);
  const [bookingProductId, setBookingProductId] = useState('');
  const [bookingClientId, setBookingClientId] = useState('');
  const [bookingCustomerName, setBookingCustomerName] = useState('');
  const [bookingCustomerPhone, setBookingCustomerPhone] = useState('');
  const [bookingCustomerEmail, setBookingCustomerEmail] = useState('');
  const [bookingPickupDate, setBookingPickupDate] = useState('');
  const [bookingPickupTime, setBookingPickupTime] = useState('10:00');
  const [bookingReturnDate, setBookingReturnDate] = useState('');
  const [bookingReturnTime, setBookingReturnTime] = useState('18:00');
  const [bookingQuantity, setBookingQuantity] = useState<number>(1);
  const [bookingCustomDeposit, setBookingCustomDeposit] = useState<string>('0');
  const [bookingAdvancePaid, setBookingAdvancePaid] = useState<number>(0);
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingSaving, setBookingSaving] = useState(false);

  // Approve Pending Rental Request Modal State (Provider can customize deposit to ₹0 or reduced amount)
  const [approvingReservation, setApprovingReservation] = useState<RentalReservation | null>(null);
  const [approveDeposit, setApproveDeposit] = useState<string>('0');
  const [approveQty, setApproveQty] = useState<number>(1);
  const [approveSaving, setApproveSaving] = useState(false);

  // Return & Balance Settlement Modal State
  const [settlingReservation, setSettlingReservation] = useState<RentalReservation | null>(null);
  const [settleDamageFee, setSettleDamageFee] = useState<number>(0);
  const [settleAdjustFromDeposit, setSettleAdjustFromDeposit] = useState<boolean>(true);
  const [settlePaymentMethod, setSettlePaymentMethod] = useState<string>('UPI / GPay');
  const [settleNotes, setSettleNotes] = useState<string>('');
  const [settleSaving, setSettleSaving] = useState(false);

  // Rental Product Modal State
  const [showRentalModal, setShowRentalModal] = useState(false);
  const [rentalEditingItem, setRentalEditingItem] = useState<ServiceCatalogueItem | null>(null);
  const [rentalTitle, setRentalTitle] = useState('');
  const [rentalSku, setRentalSku] = useState('');
  const [rentalCategory, setRentalCategory] = useState('Bridal Jewellery');
  const [rentalSubcategory, setRentalSubcategory] = useState('Necklace Sets');
  const [rentalRate, setRentalRate] = useState<number>(2500);
  const [rentalBillingUnit, setRentalBillingUnit] = useState<RentalBillingUnit>('PER_DAY');
  const [rentalDurationValue, setRentalDurationValue] = useState<number>(3);
  const [rentalDurationUnit, setRentalDurationUnit] = useState<RentalDurationUnit>('DAYS');
  const [rentalExtraRate, setRentalExtraRate] = useState<string>('');
  const [rentalDeposit, setRentalDeposit] = useState<number>(5000);
  const [rentalStock, setRentalStock] = useState<number>(1);
  const [rentalTermsAndCare, setRentalTermsAndCare] = useState('');
  const [rentalDescription, setRentalDescription] = useState('');
  const [rentalMarketplacePublished, setRentalMarketplacePublished] = useState(true);
  const [rentalGalleryImages, setRentalGalleryImages] = useState<string[]>([]);
  const [rentalCoverImage, setRentalCoverImage] = useState<string>('');
  const [rentalNewImageUrl, setRentalNewImageUrl] = useState('');
  const [cardSlideIndex, setCardSlideIndex] = useState<Record<string, number>>({});
  const [selectedDetailService, setSelectedDetailService] = useState<ServiceCatalogueItem | null>(null);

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
      const savedOrgId = typeof window !== 'undefined' ? (localStorage.getItem('nearlook_active_org_id') || '') : '';
      const orgId = activeOrganization?.id || savedOrgId || '';
      if (!orgId) {
        setServices([]);
        return;
      }
      const headers = { 'x-organization-id': orgId };
      const [catRes, rentalsRes, cliRes] = await Promise.all([
        fetch(`/api/services/catalog?organizationId=${encodeURIComponent(orgId)}`, { headers }),
        fetch(`/api/rentals?organizationId=${encodeURIComponent(orgId)}`, { headers }).catch(() => null),
        fetch(`/api/clients?organizationId=${encodeURIComponent(orgId)}`, { headers }).catch(() => null)
      ]);
      const data = await catRes.json();
      if (data.success && Array.isArray(data.data)) {
        setServices(data.data.filter((s: ServiceCatalogueItem) => s.organizationId === orgId));
      } else {
        setServices([]);
      }
      if (rentalsRes) {
        const rData = await rentalsRes.json().catch(() => null);
        if (rData?.success && Array.isArray(rData.data)) {
          setRentalReservations(rData.data);
        }
      }
      if (cliRes) {
        const cData = await cliRes.json().catch(() => null);
        if (cData?.success && Array.isArray(cData.data)) {
          setClientsList(cData.data);
        }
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
    if (item.itemType === 'RENTAL_PRODUCT') {
      handleOpenEditRentalModal(item);
      return;
    }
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

  // Open Add Rental Product Modal
  const handleOpenAddRentalModal = () => {
    setRentalEditingItem(null);
    setRentalTitle('');
    setRentalSku(`JW-${Math.floor(100 + Math.random() * 900)}`);
    setRentalCategory(providerCategoryObj.name || 'Bridal Jewellery');
    setRentalSubcategory(providerCategoryObj.subcategories[0]?.name || 'Bridal Sets');
    setRentalRate(2500);
    setRentalBillingUnit('PER_DAY');
    setRentalDurationValue(3);
    setRentalDurationUnit('DAYS');
    setRentalExtraRate('');
    setRentalDeposit(5000);
    setRentalStock(1);
    setRentalTermsAndCare('Includes premium protective packaging. Valid Govt ID proof required at pickup. Return on scheduled date in original condition.');
    setRentalDescription('');
    setRentalMarketplacePublished(true);
    setRentalGalleryImages([]);
    setRentalCoverImage('');
    setRentalNewImageUrl('');
    setError(null);
    setShowRentalModal(true);
  };

  // Open Edit Rental Product Modal
  const handleOpenEditRentalModal = (item: ServiceCatalogueItem) => {
    setRentalEditingItem(item);
    setRentalTitle(item.name);
    setRentalSku(item.sku || '');
    setRentalCategory(item.category || providerCategoryObj.name);
    setRentalSubcategory(item.subcategory || '');
    setRentalRate(item.rentalRate ?? item.basePrice ?? 2500);
    setRentalBillingUnit(item.rentalBillingUnit || 'PER_DAY');
    setRentalDurationValue(item.rentalDurationValue || 3);
    setRentalDurationUnit(item.rentalDurationUnit || 'DAYS');
    setRentalExtraRate(item.rentalExtraRate ? String(item.rentalExtraRate) : '');
    setRentalDeposit(item.securityDeposit ?? 5000);
    setRentalStock(item.availableStock ?? 1);
    setRentalTermsAndCare(item.termsAndCare || '');
    setRentalDescription(item.description || '');
    setRentalMarketplacePublished(item.featuredOnMarketplace !== false);
    const imgs = item.galleryImages || (item.imageUrl ? [item.imageUrl] : []);
    setRentalGalleryImages(imgs);
    setRentalCoverImage(item.coverImage || imgs[0] || '');
    setRentalNewImageUrl('');
    setError(null);
    setShowRentalModal(true);
  };

  // Rental Gallery handlers
  const handleAddRentalImage = () => {
    if (!rentalNewImageUrl.trim()) return;
    const url = rentalNewImageUrl.trim();
    const updated = [...rentalGalleryImages, url];
    setRentalGalleryImages(updated);
    if (!rentalCoverImage) {
      setRentalCoverImage(url);
    }
    setRentalNewImageUrl('');
  };

  const handleRemoveRentalImage = (index: number) => {
    const updated = rentalGalleryImages.filter((_, i) => i !== index);
    setRentalGalleryImages(updated);
    if (rentalCoverImage === rentalGalleryImages[index]) {
      setRentalCoverImage(updated[0] || '');
    }
  };

  const handleSetRentalCover = (index: number) => {
    const selected = rentalGalleryImages[index];
    const reordered = [selected, ...rentalGalleryImages.filter((_, i) => i !== index)];
    setRentalGalleryImages(reordered);
    setRentalCoverImage(selected);
  };

  const handleSaveRentalProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rentalTitle.trim()) {
      setError('Please provide a product title.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const savedOrgId = typeof window !== 'undefined' ? (localStorage.getItem('nearlook_active_org_id') || '') : '';
      const orgId = activeOrganization?.id || savedOrgId || '';
      if (!orgId) { setError('Active business workspace not found.'); return; }

      const payload = {
        organizationId: orgId,
        itemType: 'RENTAL_PRODUCT' as const,
        name: rentalTitle.trim(),
        sku: rentalSku.trim() || `SKU-${Math.floor(100 + Math.random() * 900)}`,
        category: rentalCategory.trim() || 'Rental Collection',
        subcategory: rentalSubcategory.trim(),
        description: rentalDescription.trim(),
        pricingType: 'PER_SESSION' as const,
        basePrice: Number(rentalRate),
        startingPriceAt: Number(rentalRate),
        rentalRate: Number(rentalRate),
        rentalExtraRate: rentalExtraRate ? Number(rentalExtraRate) : undefined,
        rentalBillingUnit,
        rentalDurationValue: (rentalBillingUnit === 'CUSTOM' || rentalBillingUnit === 'PER_EVENT') ? Number(rentalDurationValue || 1) : undefined,
        rentalDurationUnit: (rentalBillingUnit === 'CUSTOM' || rentalBillingUnit === 'PER_EVENT') ? rentalDurationUnit : undefined,
        rentalBillingLabel: formatRentalUnitLabel({
          rentalBillingUnit,
          rentalDurationValue: Number(rentalDurationValue || 1),
          rentalDurationUnit
        }),
        securityDeposit: Number(rentalDeposit),
        availableStock: Number(rentalStock),
        termsAndCare: rentalTermsAndCare.trim(),
        featuredOnMarketplace: rentalMarketplacePublished,
        galleryImages: rentalGalleryImages,
        coverImage: rentalCoverImage || rentalGalleryImages[0] || '',
        imageUrl: rentalCoverImage || rentalGalleryImages[0] || '',
        currency: currencyCode,
        status: 'ACTIVE' as const
      };

      if (rentalEditingItem) {
        const res = await fetch('/api/services/catalog', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: rentalEditingItem.id, ...payload })
        });
        const data = await res.json();
        if (data.success) {
          setShowRentalModal(false);
          setToastMsg(`✅ Rental product "${rentalTitle}" updated successfully.`);
          setTimeout(() => setToastMsg(null), 3500);
          await loadServices();
        } else {
          setError(data.error || 'Failed to update rental product');
        }
      } else {
        const res = await fetch('/api/services/catalog', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
          setShowRentalModal(false);
          setToastMsg(`✨ Rental product "${rentalTitle}" added to catalogue.`);
          setTimeout(() => setToastMsg(null), 3500);
          await loadServices();
        } else {
          setError(data.error || 'Failed to add rental product');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with server.');
    } finally {
      setSubmitting(false);
    }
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

      const savedOrgId = typeof window !== 'undefined' ? (localStorage.getItem('nearlook_active_org_id') || '') : '';
      const orgId = activeOrganization?.id || savedOrgId || '';
      if (!orgId) { setError('Active business workspace not found.'); return; }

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

      const savedOrgId = typeof window !== 'undefined' ? (localStorage.getItem('nearlook_active_org_id') || '') : '';
      const orgId = activeOrganization?.id || savedOrgId || '';
      if (!orgId) { setError('Active business workspace not found.'); return; }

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
      s.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.sku && s.sku.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat = selectedCategory === 'ALL' || s.category === selectedCategory;
    const isRental = s.itemType === 'RENTAL_PRODUCT';
    const matchesType = typeFilter === 'ALL'
      ? true
      : typeFilter === 'RENTALS'
        ? isRental
        : !isRental;
    return matchesSearch && matchesCat && matchesType;
  });

  const totalServices = services.length;
  const activeCount = services.filter(s => s.status === 'ACTIVE').length;
  const timedServicesCount = services.filter(s => s.requiresAppointmentSlot).length;
  const avgStartingPrice = totalServices > 0
    ? Math.round(services.reduce((acc, s) => acc + (s.startingPriceAt || s.basePrice || 0), 0) / totalServices)
    : 0;

  // Rental Bookings Helpers
  const rentalProducts = useMemo(() => services.filter(s => s.itemType === 'RENTAL_PRODUCT'), [services]);

  const todayStr = new Date().toISOString().split('T')[0];

  const isReservationOverdue = (r: RentalReservation) => {
    return (r.status === 'PICKED_UP' || r.status === 'RESERVED') && r.returnDate < todayStr;
  };

  const getReturnCountdownLabel = (r: RentalReservation) => {
    if (r.status === 'RETURNED') return { label: 'Returned', tone: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    if (r.status === 'CANCELLED') return { label: 'Cancelled', tone: 'bg-slate-100 text-slate-500 border-slate-200' };
    const ret = new Date(r.returnDate);
    const tod = new Date(todayStr);
    const diffDays = Math.round((ret.getTime() - tod.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { label: `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) > 1 ? 's' : ''}`, tone: 'bg-rose-100 text-rose-800 border-rose-300' };
    if (diffDays === 0) return { label: 'Due Back Today!', tone: 'bg-amber-100 text-amber-800 border-amber-300' };
    return { label: `Due in ${diffDays} day${diffDays > 1 ? 's' : ''}`, tone: 'bg-blue-50 text-blue-700 border-blue-200' };
  };

  const activeBookingsCount = useMemo(
    () => rentalReservations.filter(r => r.status === 'RESERVED' || r.status === 'PICKED_UP').length,
    [rentalReservations]
  );

  const overdueBookingsCount = useMemo(
    () => rentalReservations.filter(r => isReservationOverdue(r)).length,
    [rentalReservations, todayStr]
  );

  const filteredReservations = useMemo(() => {
    return rentalReservations.filter(r => {
      const q = searchTerm.toLowerCase();
      const matchesQ = !q ||
        r.productTitle.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.customerPhone.toLowerCase().includes(q) ||
        (r.sku && r.sku.toLowerCase().includes(q));
      if (!matchesQ) return false;
      if (bookingStatusFilter === 'ALL') return true;
      if (bookingStatusFilter === 'OVERDUE') return isReservationOverdue(r);
      return r.status === bookingStatusFilter;
    });
  }, [rentalReservations, searchTerm, bookingStatusFilter, todayStr]);

  const handleOpenBookRentalModal = (product?: ServiceCatalogueItem) => {
    const targetProduct = product || rentalProducts[0] || null;
    const pickup = new Date();
    const ret = new Date();
    ret.setDate(ret.getDate() + 3);
    setBookingProductId(targetProduct?.id || '');
    setBookingClientId('');
    setBookingCustomerName('');
    setBookingCustomerPhone('');
    setBookingCustomerEmail('');
    setBookingPickupDate(pickup.toISOString().split('T')[0]);
    setBookingReturnDate(ret.toISOString().split('T')[0]);
    setBookingQuantity(1);
    const defaultDep = Number(targetProduct?.securityDeposit || 0);
    setBookingCustomDeposit(String(defaultDep));
    setBookingAdvancePaid(defaultDep);
    setBookingNotes('');
    setShowBookRentalModal(true);
  };

  const selectedBookingProduct = useMemo(
    () => rentalProducts.find(p => p.id === bookingProductId) || null,
    [rentalProducts, bookingProductId]
  );

  const bookingDaysCount = useMemo(() => {
    if (!bookingPickupDate || !bookingReturnDate) return 1;
    const diff = new Date(bookingReturnDate).getTime() - new Date(bookingPickupDate).getTime();
    return Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)));
  }, [bookingPickupDate, bookingReturnDate]);

  const bookingCalc = useMemo(() => {
    const qty = Math.max(1, Math.floor(Number(bookingQuantity) || 1));
    const breakdown = calculateRentalCharge(
      selectedBookingProduct,
      bookingPickupDate,
      bookingReturnDate,
      bookingPickupTime,
      bookingReturnTime,
      currencySymbol
    );
    const rentalAmount = breakdown.rentalAmount * qty;
    const deposit = bookingCustomDeposit === '' ? 0 : Math.max(0, Number(bookingCustomDeposit) || 0);
    const totalPayable = rentalAmount + deposit;
    const balanceDue = Math.max(0, totalPayable - Number(bookingAdvancePaid || 0));
    return {
      ...breakdown,
      qty,
      unitRentalAmount: breakdown.rentalAmount,
      rentalAmount,
      deposit,
      totalPayable,
      unitDays: breakdown.packageSize,
      balanceDue
    };
  }, [selectedBookingProduct, bookingPickupDate, bookingReturnDate, bookingPickupTime, bookingReturnTime, bookingQuantity, bookingCustomDeposit, bookingAdvancePaid, currencySymbol]);

  const handleSaveRentalBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingProductId || !bookingCustomerName.trim() || !bookingCustomerPhone.trim()) {
      alert('Please select a rental product and enter customer name and phone.');
      return;
    }
    setBookingSaving(true);
    try {
      const savedOrgId = typeof window !== 'undefined' ? (localStorage.getItem('nearlook_active_org_id') || '') : '';
      const orgId = activeOrganization?.id || savedOrgId || '';
      const customDepVal = bookingCustomDeposit === '' ? 0 : Math.max(0, Number(bookingCustomDeposit) || 0);
      const res = await fetch('/api/rentals/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(orgId ? { 'x-organization-id': orgId } : {}) },
        body: JSON.stringify({
          productId: bookingProductId,
          organizationId: orgId,
          clientId: bookingClientId || undefined,
          customerName: bookingCustomerName.trim(),
          customerPhone: bookingCustomerPhone.trim(),
          customerEmail: bookingCustomerEmail.trim(),
          pickupDate: bookingPickupDate,
          pickupTime: bookingPickupTime,
          returnDate: bookingReturnDate,
          returnTime: bookingReturnTime,
          quantity: Math.max(1, Math.floor(Number(bookingQuantity) || 1)),
          securityDepositOverride: customDepVal,
          advancePaid: Number(bookingAdvancePaid || 0),
          notes: bookingNotes
        })
      });
      const data = await res.json();
      if (data.success) {
        setShowBookRentalModal(false);
        await loadServices();
        window.dispatchEvent(new CustomEvent('crm-data-updated'));
        setTypeFilter('BOOKINGS');
        setToastMsg(`✅ Rental booked (${bookingQuantity} pc${bookingQuantity > 1 ? 's' : ''}) for ${bookingDaysCount} day${bookingDaysCount > 1 ? 's' : ''}! Return due on ${bookingReturnDate}.`);
        setTimeout(() => setToastMsg(null), 4000);
      } else {
        alert(data.error || 'Failed to book rental.');
      }
    } catch (err: any) {
      alert('Error booking rental: ' + (err.message || 'Network error'));
    } finally {
      setBookingSaving(false);
    }
  };

  const handleOpenApproveModal = (res: RentalReservation) => {
    setApprovingReservation(res);
    setApproveDeposit(String(Math.max(0, Number(res.securityDeposit) || 0)));
    setApproveQty(Math.max(1, Number(res.quantity) || 1));
  };

  const handleConfirmApproveRequest = async () => {
    if (!approvingReservation) return;
    setApproveSaving(true);
    try {
      const origQty = Math.max(1, Number(approvingReservation.quantity) || 1);
      const unitRent = origQty > 0 ? Number(approvingReservation.rentalAmount || 0) / origQty : Number(approvingReservation.rentalAmount || 0);
      const finalQty = Math.max(1, Math.floor(Number(approveQty) || 1));
      const finalRent = Math.round(unitRent * finalQty);
      const finalDeposit = approveDeposit === '' ? 0 : Math.max(0, Number(approveDeposit) || 0);
      const r = await fetch('/api/rentals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: approvingReservation.id,
          status: 'RESERVED',
          quantity: finalQty,
          rentalAmount: finalRent,
          securityDeposit: finalDeposit
        })
      });
      const data = await r.json();
      if (data.success) {
        setApprovingReservation(null);
        await loadServices();
        window.dispatchEvent(new CustomEvent('crm-data-updated'));
        setToastMsg(`✅ Request approved! ${finalQty} pc(s) reserved • Deposit: ${currencySymbol}${finalDeposit.toLocaleString()} (Invoice & Calendar synced).`);
        setTimeout(() => setToastMsg(null), 4500);
      } else {
        alert(data.error || 'Failed to approve request.');
      }
    } catch (err: any) {
      alert('Error approving request: ' + (err.message || 'Network error'));
    } finally {
      setApproveSaving(false);
    }
  };

  const handleUpdateRentalStatus = async (id: string, status: 'RESERVED' | 'PICKED_UP' | 'CANCELLED') => {
    try {
      const res = await fetch('/api/rentals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status })
      });
      const data = await res.json();
      if (data.success) {
        await loadServices();
        window.dispatchEvent(new CustomEvent('crm-data-updated'));
        setToastMsg(
          status === 'RESERVED'
            ? '✅ Booking approved & added to Calendar!'
            : status === 'PICKED_UP'
              ? '📦 Item marked as Picked Up / Out on Rent!'
              : 'Rental cancelled — dates & quantity are available again.'
        );
        setTimeout(() => setToastMsg(null), 3500);
      } else {
        alert(data.error || 'Failed to update rental status.');
      }
    } catch (err) {
      console.error('Failed to update rental status:', err);
    }
  };

  const handleOpenSettleModal = (res: RentalReservation) => {
    setSettlingReservation(res);
    setSettleDamageFee(0);
    setSettleAdjustFromDeposit(true);
    setSettlePaymentMethod('UPI / GPay');
    setSettleNotes(res.notes || '');
  };

  const settlementCalc = useMemo(() => {
    if (!settlingReservation) return { totalRent: 0, depositHeld: 0, alreadyPaid: 0, damageFee: 0, netToCollect: 0, refundToCustomer: 0, depositStatus: 'REFUNDED' as const };
    const totalRent = Number(settlingReservation.rentalAmount || 0);
    const depositHeld = Number(settlingReservation.securityDeposit || 0);
    const alreadyPaid = Number(settlingReservation.advancePaid || 0);
    const damageFee = Number(settleDamageFee || 0);
    // Total charges = rentalAmount + damageFee. Total money received so far = alreadyPaid.
    // Note: if deposit was collected upfront inside alreadyPaid or held separately:
    const totalCharges = totalRent + damageFee;
    const totalExpectedWithDeposit = totalCharges + depositHeld;
    // If adjustFromDeposit is true, we apply held deposit toward any unpaid rent/damage first:
    // Assuming depositHeld is held by provider, net customer owes or gets back:
    const unpaidCharges = Math.max(0, totalCharges - Math.max(0, alreadyPaid - depositHeld));
    if (settleAdjustFromDeposit) {
      const diff = depositHeld - unpaidCharges;
      const refundToCustomer = Math.max(0, diff);
      const netToCollect = Math.max(0, -diff);
      const depositStatus = refundToCustomer === depositHeld && damageFee === 0
        ? ('REFUNDED' as const)
        : refundToCustomer > 0
          ? ('PARTIAL_REFUNDED' as const)
          : ('FORFEITED' as const);
      return { totalRent, depositHeld, alreadyPaid, damageFee, netToCollect, refundToCustomer, depositStatus };
    } else {
      // Customer pays full unpaid charges separately & gets full deposit back (minus damage)
      const refundToCustomer = Math.max(0, depositHeld - damageFee);
      const netToCollect = Math.max(0, totalRent - alreadyPaid);
      const depositStatus = refundToCustomer === depositHeld
        ? ('REFUNDED' as const)
        : refundToCustomer > 0
          ? ('PARTIAL_REFUNDED' as const)
          : ('FORFEITED' as const);
      return { totalRent, depositHeld, alreadyPaid, damageFee, netToCollect, refundToCustomer, depositStatus };
    }
  }, [settlingReservation, settleDamageFee, settleAdjustFromDeposit]);

  const handleCompleteReturnAndSettle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settlingReservation) return;
    setSettleSaving(true);
    try {
      const finalPaid = Number(settlingReservation.rentalAmount || 0) + Number(settleDamageFee || 0);
      const res = await fetch('/api/rentals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: settlingReservation.id,
          status: 'RETURNED',
          depositStatus: settlementCalc.depositStatus,
          advancePaid: finalPaid,
          balanceDue: 0,
          deductionAmount: Number(settleDamageFee || 0),
          refundedAmount: settlementCalc.refundToCustomer,
          paymentMethod: settleAdjustFromDeposit ? `Deposit Adjusted + ${settlePaymentMethod}` : settlePaymentMethod,
          settledAt: new Date().toISOString(),
          notes: settleNotes
        })
      });
      const data = await res.json();
      if (data.success) {
        setSettlingReservation(null);
        await loadServices();
        setToastMsg('✅ Item returned & balance settled successfully!');
        setTimeout(() => setToastMsg(null), 4000);
      } else {
        alert(data.error || 'Failed to settle rental');
      }
    } catch (err: any) {
      alert('Error settling rental: ' + (err.message || 'Network error'));
    } finally {
      setSettleSaving(false);
    }
  };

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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-4 bg-white p-3 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-200 shadow-xs min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 sm:p-2 bg-orange-100 text-orange-700 rounded-xl shrink-0">
            <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <h1 className="text-base sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2 min-w-0">
            <span className="truncate">Services &amp; Catalog</span>
            <span className="text-[10px] sm:text-xs font-mono font-bold bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full border border-orange-200 shrink-0">
              {currencySymbol} {currencyCode}
            </span>
          </h1>
        </div>

        <div className="grid grid-cols-2 sm:flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {isRentalEnabled && (
            <button
              type="button"
              onClick={handleOpenAddRentalModal}
              className="py-1.5 px-2.5 sm:py-2 sm:px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-xl text-[11px] sm:text-xs shadow-md shadow-purple-500/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer min-w-0"
            >
              <Package className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ Rental Product</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="py-1.5 px-2.5 sm:py-2 sm:px-4 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold rounded-xl text-[11px] sm:text-xs shadow-md shadow-orange-500/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer min-w-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">+ Add Service</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="p-3 sm:p-5 bg-white border border-slate-200 rounded-xl sm:rounded-2xl shadow-xs space-y-0.5 min-w-0">
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 font-semibold gap-1">
            <span className="truncate">Catalogue Items</span>
            <Layers className="w-3.5 h-3.5 text-orange-500 shrink-0" />
          </div>
          <div className="text-base sm:text-2xl font-black text-slate-900">{totalServices}</div>
          <div className="text-[10px] sm:text-[11px] text-emerald-600 font-medium truncate">{activeCount} active</div>
        </div>

        <div className="p-3 sm:p-5 bg-white border border-slate-200 rounded-xl sm:rounded-2xl shadow-xs space-y-0.5 min-w-0">
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 font-semibold gap-1">
            <span className="truncate">Slot Timings</span>
            <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          </div>
          <div className="text-base sm:text-2xl font-black text-slate-900">{timedServicesCount}</div>
          <div className="text-[10px] sm:text-[11px] text-blue-600 font-medium truncate">Appointment slots</div>
        </div>

        <div className="p-3 sm:p-5 bg-white border border-slate-200 rounded-xl sm:rounded-2xl shadow-xs space-y-0.5 min-w-0">
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 font-semibold gap-1">
            <span className="truncate">Avg. Starting</span>
            <DollarSign className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          </div>
          <div className="text-base sm:text-2xl font-black text-slate-900">{currencySymbol}{avgStartingPrice.toLocaleString()}</div>
          <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate">Base price</div>
        </div>

        <div className="p-3 sm:p-5 bg-white border border-slate-200 rounded-xl sm:rounded-2xl shadow-xs space-y-0.5 min-w-0">
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500 font-semibold gap-1">
            <span className="truncate">Workspace</span>
            <Building className="w-3.5 h-3.5 text-purple-500 shrink-0" />
          </div>
          <div className="text-sm sm:text-base font-black text-slate-900 font-mono truncate">
            {activeOrganization?.companyCode || activeOrganization?.id || 'SP-1024'}
          </div>
          <div className="text-[10px] sm:text-[11px] text-purple-600 font-bold uppercase tracking-wider truncate">
            {providerCategoryObj.name}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col gap-3">
        {/* Type Filter Tabs (Rental vs Services) */}
        {isRentalEnabled && (
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3">
            <button
              type="button"
              onClick={() => setTypeFilter('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${typeFilter === 'ALL'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Offerings ({services.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('SERVICES')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${typeFilter === 'SERVICES'
                ? 'bg-orange-500 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Services & Packages ({services.filter(s => s.itemType !== 'RENTAL_PRODUCT').length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('RENTALS')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${typeFilter === 'RENTALS'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Rental Products ({services.filter(s => s.itemType === 'RENTAL_PRODUCT').length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('BOOKINGS')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${typeFilter === 'BOOKINGS'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                }`}
            >
              <CalendarRange className="w-3.5 h-3.5" />
              <span>Bookings & Returns ({activeBookingsCount})</span>
              {overdueBookingsCount > 0 && (
                <span className="px-1.5 py-0.5 bg-rose-600 text-white text-[10px] rounded-full font-black">
                  {overdueBookingsCount} Overdue
                </span>
              )}
            </button>
          </div>
        )}

        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 min-w-0">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto min-w-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${selectedCategory === cat
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                {cat === 'ALL' ? 'All Categories' : cat}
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
              placeholder="Search title, SKU, keyword..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Rental Bookings & Returns Tracker OR Service Offerings Grid */}
      {typeFilter === 'BOOKINGS' ? (
        <div className="space-y-4">
          {/* Rental Summary KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <div className="text-[11px] font-bold text-slate-500">Reserved (Upcoming)</div>
              <div className="text-2xl font-black text-indigo-700 mt-1">
                {rentalReservations.filter(r => r.status === 'RESERVED').length}
              </div>
              <div className="text-[10px] text-slate-400">Scheduled pickups</div>
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <div className="text-[11px] font-bold text-slate-500">Out on Rent</div>
              <div className="text-2xl font-black text-amber-600 mt-1">
                {rentalReservations.filter(r => r.status === 'PICKED_UP').length}
              </div>
              <div className="text-[10px] text-slate-400">Currently with customers</div>
            </div>
            <div className="p-4 bg-rose-50/70 border border-rose-200 rounded-2xl shadow-xs">
              <div className="text-[11px] font-bold text-rose-700">Due Today / Overdue</div>
              <div className="text-2xl font-black text-rose-700 mt-1">
                {rentalReservations.filter(r => (r.status === 'PICKED_UP' || r.status === 'RESERVED') && r.returnDate <= todayStr).length}
              </div>
              <div className="text-[10px] text-rose-600">Need return follow-up</div>
            </div>
            <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl shadow-xs">
              <div className="text-[11px] font-bold text-emerald-700">Deposits Held</div>
              <div className="text-2xl font-black text-emerald-700 font-mono mt-1">
                {currencySymbol}{rentalReservations.filter(r => r.depositStatus === 'HELD' && r.status !== 'CANCELLED').reduce((acc, r) => acc + Number(r.securityDeposit || 0), 0).toLocaleString()}
              </div>
              <div className="text-[10px] text-emerald-600">Refundable security held</div>
            </div>
          </div>

          {/* Bookings Filter Bar + New Booking Button */}
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'RESERVED', 'PICKED_UP', 'OVERDUE', 'RETURNED'] as const).map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setBookingStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${bookingStatusFilter === st
                    ? st === 'OVERDUE' ? 'bg-rose-600 text-white' : 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                  {st === 'ALL' ? 'All Bookings' : st === 'PICKED_UP' ? 'Out on Rent' : st === 'RESERVED' ? 'Reserved' : st === 'OVERDUE' ? 'Overdue' : 'Returned & Settled'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleOpenBookRentalModal()}
              disabled={rentalProducts.length === 0}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Rental Booking</span>
            </button>
          </div>

          {/* Bookings List */}
          {filteredReservations.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
                <CalendarRange className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-slate-800">No Rental Bookings Found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Book pickup and return dates for any rental product to track when it goes out, when it must come back, and settle the balance & security deposit.
              </p>
              {rentalProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleOpenBookRentalModal()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Book First Rental</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {filteredReservations.map((res) => {
                const countdown = getReturnCountdownLabel(res);
                const balDue = Number(res.balanceDue ?? Math.max(0, Number(res.totalPayable || 0) - Number(res.advancePaid || 0)));
                const waText = encodeURIComponent(
                  `Hi ${res.customerName}, reminder from ${activeOrganization?.name || 'our store'}: Your rental for "${res.productTitle}" (${res.daysCount} days: ${res.pickupDate} to ${res.returnDate}) is due for return on ${res.returnDate}. Deposit held: ${currencySymbol}${Number(res.securityDeposit || 0).toLocaleString()}. Thank you!`
                );
                return (
                  <div
                    key={res.id}
                    className={`bg-white border rounded-2xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${isReservationOverdue(res) ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                      }`}
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-black text-sm text-slate-900">{res.productTitle}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-purple-50 text-purple-800 rounded border border-purple-200">
                          Qty: {Math.max(1, Number(res.quantity) || 1)}
                        </span>
                        {res.sku && (
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                            SKU: {res.sku}
                          </span>
                        )}
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${res.status === 'RETURNED' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                          res.status === 'PICKED_UP' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                            res.status === 'CANCELLED' ? 'bg-slate-100 text-slate-500 border-slate-200' :
                              'bg-indigo-100 text-indigo-800 border-indigo-200'
                          }`}>
                          {res.status === 'PICKED_UP' ? 'OUT ON RENT' : res.status}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${countdown.tone}`}>
                          {countdown.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                        <span className="flex items-center gap-1 font-semibold text-slate-800">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          {res.customerName}
                        </span>
                        <span className="flex items-center gap-1 font-mono">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {res.customerPhone}
                        </span>
                        <span className="flex items-center gap-1 font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-lg">
                          <Calendar className="w-3.5 h-3.5" />
                          Pickup: {res.pickupDate} {res.pickupTime ? `(${res.pickupTime})` : ''} → Return: {res.returnDate} {res.returnTime ? `(${res.returnTime})` : ''} ({res.daysCount} day{res.daysCount > 1 ? 's' : ''})
                        </span>
                      </div>

                      {res.notes && (
                        <p className="text-[11px] text-slate-500 italic">{res.notes}</p>
                      )}
                    </div>

                    {/* Financials & Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                      <div className="grid grid-cols-3 gap-3 text-right">
                        <div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase">Rent ({res.daysCount}d)</div>
                          <div className="text-xs font-black text-slate-900 font-mono">
                            {currencySymbol}{Number(res.rentalAmount || 0).toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase">Deposit</div>
                          <div className="text-xs font-black text-purple-700 font-mono">
                            {currencySymbol}{Number(res.securityDeposit || 0).toLocaleString()}
                          </div>
                          <div className="text-[9px] font-bold text-slate-500">{res.depositStatus}</div>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase">Balance Due</div>
                          <div className={`text-xs font-black font-mono ${balDue > 0 && res.status !== 'RETURNED' ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {res.status === 'RETURNED' ? '₹0 (Settled)' : `${currencySymbol}${balDue.toLocaleString()}`}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <a
                          href={`https://wa.me/${res.customerPhone.replace(/[^0-9]/g, '')}?text=${waText}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl border border-emerald-200 transition"
                          title="Send WhatsApp Return Reminder"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                        {res.status === 'PENDING_APPROVAL' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOpenApproveModal(res)}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
                            >
                              Accept &amp; Reserve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateRentalStatus(res.id, 'CANCELLED')}
                              className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition cursor-pointer"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {res.status === 'RESERVED' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleUpdateRentalStatus(res.id, 'PICKED_UP')}
                              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
                            >
                              Mark Picked Up
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Cancel reservation for ${res.customerName}? Dates ${res.pickupDate} → ${res.returnDate} will immediately reopen for booking.`)) {
                                  handleUpdateRentalStatus(res.id, 'CANCELLED');
                                }
                              }}
                              className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {(res.status === 'RESERVED' || res.status === 'PICKED_UP') && balDue > 0 && (
                          <button
                            type="button"
                            onClick={async () => {
                              const input = window.prompt(`Enter balance amount collected from ${res.customerName} (Balance Due: ${currencySymbol}${balDue.toLocaleString()}):`, String(balDue));
                              if (input === null) return;
                              const collected = Math.max(0, Number(input) || 0);
                              if (collected <= 0) return;
                              const newAdvance = Number(res.advancePaid || 0) + collected;
                              const newBal = Math.max(0, Number(res.totalPayable || 0) - newAdvance);
                              const r = await fetch('/api/rentals', {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  id: res.id,
                                  advancePaid: newAdvance,
                                  balanceDue: newBal,
                                  collectAmount: collected,
                                  paymentMethod: 'UPI / Cash'
                                })
                              });
                              const d = await r.json();
                              if (d.success) {
                                await loadServices();
                                setToastMsg(`✅ Collected ${currencySymbol}${collected.toLocaleString()} & recorded receipt!`);
                                setTimeout(() => setToastMsg(null), 3500);
                              }
                            }}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center gap-1"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Collect Balance</span>
                          </button>
                        )}
                        {(res.status === 'RESERVED' || res.status === 'PICKED_UP') && (
                          <button
                            type="button"
                            onClick={() => handleOpenSettleModal(res)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center gap-1"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Return & Settle</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : filteredServices.length === 0 ? (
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
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {filteredServices.map((service) => {
            const isRental = service.itemType === 'RENTAL_PRODUCT';
            const displayPrice = service.startingPriceAt ?? service.basePrice ?? 0;
            const rentalRateVal = service.rentalRate ?? displayPrice;
            const billingUnitText = formatRentalUnitLabel(service);

            if (isRental) {
              const totalStock = Math.max(1, Number(service.availableStock || 1));
              const prodRes = rentalReservations.filter(r => r.productId === service.id);
              const todayAvail = getRentalDayAvailability(prodRes, totalStock, todayStr);
              const remainingStock = todayAvail.remainingQty;
              const pendingCount = prodRes.filter(r => r.status === 'PENDING_APPROVAL').length;
              const upcomingReservedQty = prodRes
                .filter(r => isActiveBlockingReservation(r.status) && r.returnDate >= todayStr)
                .reduce((sum, r) => sum + Math.max(1, Number(r.quantity) || 1), 0);
              const imgs = service.galleryImages && service.galleryImages.length > 0
                ? service.galleryImages
                : (service.coverImage || service.imageUrl ? [service.coverImage || service.imageUrl!] : []);
              const currentIdx = Math.min(cardSlideIndex[service.id] || 0, Math.max(0, imgs.length - 1));

              return (
                <div
                  key={service.id}
                  className="bg-white border-2 border-purple-200/80 rounded-xl sm:rounded-2xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative min-w-0 overflow-hidden"
                >
                  {/* Rental Tag */}
                  <div className="absolute top-2 left-2 z-10 px-1.5 py-0.5 bg-purple-700/90 backdrop-blur-xs text-white text-[9px] font-black rounded-md uppercase tracking-wider flex items-center gap-1 shadow">
                    <Package className="w-2.5 h-2.5 text-purple-200" />
                    <span>Rent</span>
                  </div>

                  {/* Cover Image & Sliding Gallery */}
                  <div>
                    {imgs.length === 0 ? (
                      <div className="h-20 sm:h-28 w-full bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center text-purple-400">
                        <Package className="w-8 h-8 sm:w-10 sm:h-10" />
                      </div>
                    ) : (
                      <div className="relative h-24 sm:h-40 w-full overflow-hidden bg-purple-50 group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgs[currentIdx]}
                          alt={service.name}
                          className="w-full h-full object-cover transition-all duration-300"
                        />
                        {imgs.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCardSlideIndex(prev => ({ ...prev, [service.id]: (currentIdx - 1 + imgs.length) % imgs.length }));
                              }}
                              className="absolute left-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/60 hover:bg-black/80 text-white font-black text-xs flex items-center justify-center opacity-85 cursor-pointer"
                              title="Previous photo"
                            >
                              ‹
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCardSlideIndex(prev => ({ ...prev, [service.id]: (currentIdx + 1) % imgs.length }));
                              }}
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/60 hover:bg-black/80 text-white font-black text-xs flex items-center justify-center opacity-85 cursor-pointer"
                              title="Next photo"
                            >
                              ›
                            </button>
                            <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-black/75 text-white text-[9px] font-mono font-bold rounded flex items-center gap-0.5">
                              <ImageIcon className="w-2.5 h-2.5 text-purple-300" />
                              {currentIdx + 1}/{imgs.length}
                            </span>
                          </>
                        )}
                      </div>
                    )}

                    <div className="p-2.5 sm:p-4 space-y-1.5 min-w-0">
                      <div className="flex items-center justify-between gap-1 min-w-0">
                        <span className="text-[9px] font-bold uppercase text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200 truncate min-w-0">
                          {service.subcategory || service.category}
                        </span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap ${remainingStock > 0
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}>
                          {remainingStock > 0 ? `${remainingStock}/${totalStock} Left` : `Out (${remainingStock}/${totalStock})`}
                        </span>
                      </div>

                      <h3 className="font-black text-xs sm:text-sm text-slate-900 line-clamp-2 leading-snug">
                        {service.name}
                      </h3>

                      <p className="text-[10px] sm:text-xs text-slate-500 line-clamp-1">
                        {service.sku ? `#${service.sku} • ` : ''}{service.featuredOnMarketplace ? 'Live on Market' : 'Hidden'}
                        {upcomingReservedQty > 0 ? ` • ${upcomingReservedQty} booked` : ''}
                        {pendingCount > 0 ? ` • ${pendingCount} req.` : ''}
                      </p>
                    </div>
                  </div>

                  {/* Compact Mobile-Safe Rental Footer */}
                  <div className="px-2.5 pb-2.5 pt-2 sm:px-4 sm:pb-4 border-t border-purple-100 flex flex-col gap-2 min-w-0">
                    <div className="min-w-0">
                      <div className="text-xs sm:text-base font-black text-slate-900 font-mono truncate">
                        {currencySymbol}{rentalRateVal.toLocaleString()} <span className="text-[9px] sm:text-xs font-normal text-slate-500">{billingUnitText}</span>
                      </div>
                      <div className="text-[9px] sm:text-[11px] text-slate-500 font-medium truncate">
                        + {currencySymbol}{(service.securityDeposit || 0).toLocaleString()} deposit
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1 sm:gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedDetailService(service)}
                        className="py-1 px-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-[10px] sm:text-xs rounded-lg border border-purple-200 transition cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                      >
                        <Eye className="w-3 h-3 shrink-0" />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenBookRentalModal(service)}
                        className="py-1 px-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-[10px] sm:text-xs rounded-lg shadow-xs transition cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                      >
                        <CalendarRange className="w-3 h-3 shrink-0" />
                        <span className="sm:hidden">Book</span>
                        <span className="hidden sm:inline">Book Dates</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={service.id}
                className="bg-white border border-slate-200 rounded-xl sm:rounded-2xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between min-w-0 overflow-hidden"
              >
                <div>
                  {/* Cover Image & Gallery Count Banner */}
                  {(service.coverImage || service.imageUrl) && (
                    <div className="relative h-24 sm:h-36 w-full overflow-hidden bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={service.coverImage || service.imageUrl}
                        alt={service.name}
                        className="w-full h-full object-cover"
                      />
                      {service.galleryImages && service.galleryImages.length > 1 && (
                        <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-black/75 text-white text-[9px] font-mono font-bold rounded flex items-center gap-0.5">
                          <ImageIcon className="w-2.5 h-2.5 text-orange-400" />
                          {service.galleryImages.length}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="p-2.5 sm:p-4 space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-1 min-w-0">
                      <span className="text-[9px] font-bold uppercase text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200 truncate min-w-0">
                        {service.subcategory || service.category}
                      </span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 whitespace-nowrap ${service.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500'
                        }`}>
                        {service.status === 'ACTIVE' ? 'Active' : service.status}
                      </span>
                    </div>

                    <h3 className="font-black text-xs sm:text-sm text-slate-900 line-clamp-2 leading-snug">
                      {service.name}
                    </h3>

                    <p className="text-[10px] sm:text-xs text-slate-500 line-clamp-1">
                      {service.requiresAppointmentSlot ? `${service.durationMinutes}m slot` : 'On-Demand'} • {PRICING_TYPE_LABELS[service.pricingType] || service.pricingType}
                    </p>
                  </div>
                </div>

                {/* Compact Mobile-Safe Service Footer */}
                <div className="px-2.5 pb-2.5 pt-2 sm:px-4 sm:pb-4 border-t border-slate-100 flex flex-col gap-2 min-w-0">
                  <div className="min-w-0">
                    <div className="text-[9px] text-orange-600 font-bold uppercase tracking-wider truncate">Starting At</div>
                    <div className="text-xs sm:text-base font-black text-slate-900 font-mono truncate">
                      {currencySymbol}{displayPrice.toLocaleString()}
                      {service.taxRatePercent > 0 && (
                        <span className="text-[9px] sm:text-[10px] text-slate-500 font-normal ml-1">
                          (+{service.taxRatePercent}% tax)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1 sm:gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedDetailService(service)}
                      className="py-1 px-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] sm:text-xs rounded-lg border border-slate-200 transition cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                    >
                      <Eye className="w-3 h-3 shrink-0" />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(service)}
                      className="py-1 px-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold text-[10px] sm:text-xs rounded-lg border border-orange-200 transition cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                    >
                      <Edit2 className="w-3 h-3 shrink-0" />
                      <span>Edit</span>
                    </button>
                  </div>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-3.5 sm:p-5 shadow-2xl max-h-[94vh] overflow-y-auto flex flex-col space-y-2.5">
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 bg-orange-100 text-orange-600 rounded-lg shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                    {editingItem ? 'Edit Service' : `Add ${providerCategoryObj.name} Service`}
                  </h3>
                  <p className="hidden sm:block text-[11px] text-slate-500">
                    Matched to your category ({providerCategoryObj.name}).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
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
                  className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${modalTab === 'SUGGESTIONS'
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
                  className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${modalTab === 'CUSTOM'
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
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 transition cursor-pointer ${suggestionSubcatFilter === 'ALL'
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
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 transition cursor-pointer ${suggestionSubcatFilter === sub.id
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
                          className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${isSelected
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
                            className={`relative group rounded-xl overflow-hidden border-2 cursor-pointer transition-all h-20 ${isCover ? 'border-orange-500 ring-2 ring-orange-500/30' : 'border-slate-200 hover:border-slate-300'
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

                <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>{submitting ? 'Saving...' : editingItem ? 'Update Service' : 'Save Service'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD / EDIT RENTAL PRODUCT MODAL */}
      {/* ========================================================================= */}
      {showRentalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-3.5 sm:p-5 shadow-2xl max-h-[94vh] overflow-y-auto flex flex-col space-y-2.5">
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 bg-purple-100 text-purple-700 rounded-lg shrink-0">
                  <Package className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                    {rentalEditingItem ? 'Edit Rental Product' : 'Add Rental Product'}
                  </h3>
                  <p className="hidden sm:block text-[11px] text-slate-500">
                    Gallery, daily rates, and refundable security deposit.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRentalModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSaveRentalProduct} className="space-y-4 text-xs">
              {/* Product Title & Item Code / SKU */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-bold text-slate-700">Product Title *</label>
                  <input
                    type="text"
                    value={rentalTitle}
                    onChange={(e) => setRentalTitle(e.target.value)}
                    placeholder="e.g. Kundan Bridal Choker & Haram Set"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Item Code / SKU *</label>
                  <input
                    type="text"
                    value={rentalSku}
                    onChange={(e) => setRentalSku(e.target.value)}
                    placeholder="e.g. JW-104"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>
              </div>

              {/* Marketplace Category & Sub-Category Dropdowns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Marketplace Category *</label>
                  <select
                    value={rentalCategory}
                    onChange={(e) => {
                      const newCatName = e.target.value;
                      setRentalCategory(newCatName);
                      const catObj = MARKETPLACE_CATEGORIES.find(c => c.name === newCatName);
                      setRentalSubcategory(catObj?.subcategories[0]?.name || '');
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
                    required
                  >
                    <option value="">-- Select Category --</option>
                    {MARKETPLACE_CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.name}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Sub-Category / Collection *</label>
                  <select
                    value={rentalSubcategory}
                    onChange={(e) => setRentalSubcategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
                  >
                    <option value="">-- Select Sub-Category --</option>
                    {(MARKETPLACE_CATEGORIES.find(c => c.name === rentalCategory)?.subcategories || []).map(sub => (
                      <option key={sub.id} value={sub.name}>
                        {sub.icon ? `${sub.icon} ` : ''}{sub.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Multi-Image Gallery + Cover Photo Selector */}
              <div className="space-y-2 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <Camera className="w-4 h-4 text-purple-600" />
                    <span>Multi-Image Gallery & Marketplace Cover</span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {rentalGalleryImages.length} photo(s) added
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <label className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold cursor-pointer transition shrink-0 flex items-center gap-1.5 text-xs">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Upload Photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        files.forEach((file) => {
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              const dataUrl = reader.result;
                              setRentalGalleryImages((prev) => {
                                const updated = [...prev, dataUrl];
                                if (updated.length === 1) setRentalCoverImage(dataUrl);
                                return updated;
                              });
                            }
                          };
                          reader.readAsDataURL(file);
                        });
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <input
                    type="url"
                    value={rentalNewImageUrl}
                    onChange={(e) => setRentalNewImageUrl(e.target.value)}
                    placeholder="Or paste image URL (https://...)"
                    className="flex-1 min-w-[180px] bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddRentalImage}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold cursor-pointer transition shrink-0"
                  >
                    + Add URL
                  </button>
                </div>

                {/* Gallery Preview Strip with Cover Selector */}
                {rentalGalleryImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                    {rentalGalleryImages.map((imgUrl, idx) => {
                      const isCover = rentalCoverImage === imgUrl || (!rentalCoverImage && idx === 0);
                      return (
                        <div
                          key={idx}
                          className={`relative group rounded-xl overflow-hidden border-2 bg-white flex flex-col justify-between ${isCover ? 'border-purple-600 shadow-md ring-2 ring-purple-300' : 'border-slate-200'
                            }`}
                        >
                          <div className="relative h-24 w-full bg-slate-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imgUrl}
                              alt={`Rental photo ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            {isCover && (
                              <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-purple-600 text-white text-[9px] font-black rounded flex items-center gap-1 shadow">
                                <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
                                <span>Cover Pic</span>
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveRentalImage(idx)}
                              className="absolute top-1 right-1 p-1 bg-black/70 hover:bg-rose-600 text-white rounded-md transition cursor-pointer"
                              title="Delete photo"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="p-1.5 bg-slate-50 text-center">
                            {isCover ? (
                              <span className="text-[10px] font-black text-purple-700">★ 1st Pic (Cover)</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSetRentalCover(idx)}
                                className="w-full py-1 text-[10px] font-bold text-slate-600 hover:text-purple-700 hover:bg-purple-50 rounded transition cursor-pointer"
                              >
                                Set as Cover (1st Pic)
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <p className="text-[11px] text-slate-500 italic">
                  💡 The cover photo is displayed as the primary thumbnail on your marketplace listing. End users can click to browse the full photo lightbox.
                </p>
              </div>

              {/* Pricing, Billing Unit & Security Deposit */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Rental Rate ({currencySymbol}) *</label>
                  <input
                    type="number"
                    min="0"
                    value={rentalRate}
                    onChange={(e) => setRentalRate(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-black text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Billing Unit *</label>
                  <select
                    value={rentalBillingUnit}
                    onChange={(e) => setRentalBillingUnit(e.target.value as RentalBillingUnit)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
                  >
                    <option value="PER_HOUR">Per Hour</option>
                    <option value="PER_DAY">Per Day (24 Hours)</option>
                    <option value="PER_EVENT">Per Event / Package</option>
                    <option value="PER_WEEK">Per Week (7 Days)</option>
                    <option value="PER_MONTH">Per Month (30 Days)</option>
                    <option value="CUSTOM">Custom Duration (Days / Hours)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Refundable Deposit ({currencySymbol}) (Optional)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0 if none"
                    value={rentalDeposit}
                    onChange={(e) => setRentalDeposit(e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-black text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {(rentalBillingUnit === 'CUSTOM' || rentalBillingUnit === 'PER_EVENT') && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-purple-50/70 border border-purple-200 rounded-2xl">
                  <div className="space-y-1">
                    <label className="font-bold text-purple-900">Duration Value *</label>
                    <input
                      type="number"
                      min="1"
                      value={rentalDurationValue}
                      onChange={(e) => setRentalDurationValue(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-white border border-purple-200 rounded-xl px-3 py-1.5 text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-purple-900">Time Unit *</label>
                    <select
                      value={rentalDurationUnit}
                      onChange={(e) => setRentalDurationUnit(e.target.value as RentalDurationUnit)}
                      className="w-full bg-white border border-purple-200 rounded-xl px-3 py-1.5 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
                    >
                      <option value="HOURS">Hours</option>
                      <option value="DAYS">Days</option>
                      <option value="WEEKS">Weeks</option>
                      <option value="MONTHS">Months</option>
                    </select>
                  </div>
                  <div className="col-span-2 sm:col-span-1 space-y-1">
                    <label className="font-bold text-purple-900">
                      Extra {rentalDurationUnit === 'HOURS' ? 'Hour' : 'Day'} Rate (Optional)
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="Next pkg if empty"
                      value={rentalExtraRate}
                      onChange={(e) => setRentalExtraRate(e.target.value)}
                      className="w-full bg-white border border-purple-200 rounded-xl px-3 py-1.5 text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>
              )}

              {(rentalBillingUnit === 'PER_WEEK' || rentalBillingUnit === 'PER_MONTH') && (
                <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="font-bold text-purple-900 text-xs">Extra Day Rate beyond {rentalBillingUnit === 'PER_WEEK' ? '7' : '30'} days (Optional)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Charges next block if empty"
                    value={rentalExtraRate}
                    onChange={(e) => setRentalExtraRate(e.target.value)}
                    className="w-full sm:w-44 bg-white border border-purple-200 rounded-xl px-3 py-1.5 text-slate-900 font-mono font-bold text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              )}

              {/* Live Pricing Rule Preview */}
              <div className="px-3 py-2 bg-purple-50/50 border border-purple-200/80 rounded-xl text-[11px] text-purple-900 font-medium">
                <strong>Pricing rule preview:</strong>{' '}
                {rentalBillingUnit === 'PER_HOUR' && `Charges ${currencySymbol}${Number(rentalRate || 0).toLocaleString()} for every hour booked (pickup date + time to return date + time).`}
                {rentalBillingUnit === 'PER_DAY' && `Charges ${currencySymbol}${Number(rentalRate || 0).toLocaleString()} per day booked (e.g. 2 days = ${currencySymbol}${(Number(rentalRate || 0) * 2).toLocaleString()}).`}
                {(rentalBillingUnit === 'PER_EVENT' || rentalBillingUnit === 'CUSTOM') &&
                  `Covers up to ${rentalDurationValue || 1} ${(rentalDurationUnit || 'DAYS').toLowerCase()} for ${currencySymbol}${Number(rentalRate || 0).toLocaleString()}.${Number(rentalExtraRate) > 0 ? ` Extra ${rentalDurationUnit === 'HOURS' ? 'hour' : 'day'}: ${currencySymbol}${Number(rentalExtraRate).toLocaleString()}.` : ' Extensions charge another package block.'}`}
                {rentalBillingUnit === 'PER_WEEK' && `Covers up to 7 days for ${currencySymbol}${Number(rentalRate || 0).toLocaleString()}.${Number(rentalExtraRate) > 0 ? ` Extra day: ${currencySymbol}${Number(rentalExtraRate).toLocaleString()}.` : ' Extensions charge another week.'}`}
                {rentalBillingUnit === 'PER_MONTH' && `Covers up to 30 days for ${currencySymbol}${Number(rentalRate || 0).toLocaleString()}.${Number(rentalExtraRate) > 0 ? ` Extra day: ${currencySymbol}${Number(rentalExtraRate).toLocaleString()}.` : ' Extensions charge another month.'}`}
                {` Refundable deposit: ${currencySymbol}${Number(rentalDeposit || 0).toLocaleString()} (tracked separately).`}
              </div>

              {/* Stock & Marketplace Toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Available Quantity / Stock *</label>
                  <input
                    type="number"
                    min="1"
                    value={rentalStock}
                    onChange={(e) => setRentalStock(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>

                <div className="flex items-center gap-3 p-3 bg-purple-50 border border-purple-200 rounded-xl">
                  <input
                    type="checkbox"
                    id="rentalMarketplace"
                    checked={rentalMarketplacePublished}
                    onChange={(e) => setRentalMarketplacePublished(e.target.checked)}
                    className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500 cursor-pointer"
                  />
                  <label htmlFor="rentalMarketplace" className="font-bold text-slate-800 cursor-pointer select-none">
                    Publish to End-User Marketplace
                    <span className="block font-normal text-[11px] text-slate-500">
                      Visible under your storefront &quot;Products for Rent&quot; section
                    </span>
                  </label>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Product Description & Inclusions</label>
                <textarea
                  rows={2}
                  value={rentalDescription}
                  onChange={(e) => setRentalDescription(e.target.value)}
                  placeholder="e.g. Includes necklace, earrings, maang tikka. Premium gold matte finish with Kundan stones."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                />
              </div>

              {/* Terms and Care Instructions */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Care Instructions & Pickup Terms</label>
                <textarea
                  rows={2}
                  value={rentalTermsAndCare}
                  onChange={(e) => setRentalTermsAndCare(e.target.value)}
                  placeholder="e.g. Valid Govt ID proof required at pickup. Keep away from water and perfume. Return in original velvet box."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowRentalModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Saving...' : rentalEditingItem ? 'Update Rental' : 'Add Rental'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* BOOK RENTAL DATES MODAL */}
      {/* ========================================================================= */}
      {showBookRentalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-3.5 sm:p-5 shadow-2xl max-h-[94vh] overflow-y-auto flex flex-col space-y-2.5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg shrink-0">
                  <CalendarRange className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">Book Rental Dates</h3>
                  <p className="hidden sm:block text-[11px] text-slate-500">
                    Select pickup/return dates and security deposit.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBookRentalModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRentalBooking} className="space-y-2.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Rental Product *</label>
                <select
                  required
                  value={bookingProductId}
                  onChange={(e) => {
                    const pId = e.target.value;
                    setBookingProductId(pId);
                    const p = rentalProducts.find(x => x.id === pId);
                    if (p) {
                      const defDep = Number(p.securityDeposit || 0);
                      setBookingQuantity(1);
                      setBookingCustomDeposit(String(defDep));
                      setBookingAdvancePaid(defDep);
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Select Rental Product --</option>
                  {rentalProducts.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} {p.sku ? `(${p.sku})` : ''} — {currencySymbol}{Number(p.rentalRate ?? p.basePrice ?? 0).toLocaleString()} {formatRentalUnitLabel(p)} + {currencySymbol}{Number(p.securityDeposit || 0).toLocaleString()} deposit
                    </option>
                  ))}
                </select>
              </div>

              {clientsList.length > 0 && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Quick Pick Existing Client (Optional)</label>
                  <select
                    value={bookingClientId}
                    onChange={(e) => {
                      const cId = e.target.value;
                      setBookingClientId(cId);
                      const cl = clientsList.find(c => c.id === cId);
                      if (cl) {
                        setBookingCustomerName(cl.contactName || cl.businessName || '');
                        setBookingCustomerPhone(cl.whatsappNumber || '');
                        setBookingCustomerEmail(cl.email || '');
                      }
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">-- Enter Customer Manually or Pick Client --</option>
                    {clientsList.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.businessName} {c.whatsappNumber ? `(${c.whatsappNumber})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={bookingCustomerName}
                    onChange={(e) => setBookingCustomerName(e.target.value)}
                    placeholder="e.g. Abi"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone / WhatsApp *</label>
                  <input
                    type="text"
                    required
                    value={bookingCustomerPhone}
                    onChange={(e) => setBookingCustomerPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Shared Availability Calendar */}
              {selectedBookingProduct && (() => {
                const totalStock = Math.max(1, Number(selectedBookingProduct.availableStock || 1));
                const activeForProduct = rentalReservations.filter(r => r.productId === selectedBookingProduct.id);
                const rangeCheck = getRentalRemainingForRange(
                  activeForProduct,
                  totalStock,
                  bookingPickupDate,
                  bookingReturnDate,
                  bookingPickupTime,
                  bookingReturnTime
                );

                return (
                  <div className="space-y-2.5">
                    <RentalAvailabilityCalendar
                      reservations={activeForProduct}
                      totalStock={totalStock}
                      pickupDate={bookingPickupDate}
                      returnDate={bookingReturnDate}
                      pickupTime={bookingPickupTime}
                      returnTime={bookingReturnTime}
                      defaultDurationDays={bookingCalc.unitDays || 1}
                      requestedQuantity={bookingQuantity}
                      onSelectPickupDate={(dStr, suggestedRet) => {
                        setBookingPickupDate(dStr);
                        if (suggestedRet) setBookingReturnDate(suggestedRet);
                      }}
                    />

                    {/* Quantity Selector */}
                    {totalStock > 1 && (
                      <div className="flex items-center justify-between gap-3 p-2.5 bg-purple-50/70 border border-purple-200 rounded-xl">
                        <div>
                          <label className="block text-[11px] font-bold text-purple-950">Quantity / Pieces</label>
                          <span className="text-[10px] text-purple-700">
                            {rangeCheck.remainingQty} of {totalStock} available for selected dates
                          </span>
                        </div>
                        <input
                          type="number"
                          min={1}
                          max={Math.max(1, rangeCheck.remainingQty)}
                          value={bookingQuantity}
                          onChange={(e) => setBookingQuantity(Math.max(1, Math.min(Math.max(1, rangeCheck.remainingQty), Number(e.target.value) || 1)))}
                          className="w-20 bg-white border border-purple-300 rounded-lg px-2.5 py-1.5 text-center font-mono font-black text-slate-900 text-xs"
                        />
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Pickup Date *</label>
                    <input
                      type="date"
                      required
                      value={bookingPickupDate}
                      onChange={(e) => setBookingPickupDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Pickup Time *</label>
                    <input
                      type="time"
                      required
                      value={bookingPickupTime}
                      onChange={(e) => setBookingPickupTime(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Return Date *</label>
                    <input
                      type="date"
                      required
                      min={bookingPickupDate}
                      value={bookingReturnDate}
                      onChange={(e) => setBookingReturnDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Return Time *</label>
                    <input
                      type="time"
                      required
                      value={bookingReturnTime}
                      onChange={(e) => setBookingReturnTime(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Live Price & Deposit Calculation Box */}
              <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-slate-700 gap-2">
                  <span>Rental ({bookingCalc.durationLabel}{bookingCalc.qty > 1 ? ` × ${bookingCalc.qty} pcs` : ''} • {bookingCalc.breakdownText})</span>
                  <span className="font-bold font-mono shrink-0">{currencySymbol}{bookingCalc.rentalAmount.toLocaleString()}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-purple-800">
                  <div>
                    <span className="font-semibold">Refundable Deposit (Customizable)</span>
                    <div className="flex items-center gap-1 mt-0.5">
                      <button
                        type="button"
                        onClick={() => setBookingCustomDeposit('0')}
                        className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white border border-purple-200 text-purple-700 hover:bg-purple-100 cursor-pointer"
                      >
                        Waive (₹0)
                      </button>
                      {selectedBookingProduct && Number(selectedBookingProduct.securityDeposit || 0) > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setBookingCustomDeposit(String(Math.round((Number(selectedBookingProduct.securityDeposit || 0) * bookingCalc.qty) / 2)))}
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white border border-purple-200 text-purple-700 hover:bg-purple-100 cursor-pointer"
                          >
                            50%
                          </button>
                          <button
                            type="button"
                            onClick={() => setBookingCustomDeposit(String(Number(selectedBookingProduct.securityDeposit || 0) * bookingCalc.qty))}
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white border border-purple-200 text-purple-700 hover:bg-purple-100 cursor-pointer"
                          >
                            Default
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <input
                    type="number"
                    min={0}
                    value={bookingCustomDeposit}
                    onChange={(e) => setBookingCustomDeposit(e.target.value)}
                    className="w-28 bg-white border border-purple-300 rounded-lg px-2 py-1 text-right font-mono font-bold text-purple-900 text-xs"
                    placeholder="0"
                  />
                </div>
                <div className="flex items-center justify-between text-slate-900 font-black pt-1.5 border-t border-indigo-200">
                  <span>Total Payable (Rent + Deposit)</span>
                  <span className="font-mono text-sm">{currencySymbol}{bookingCalc.totalPayable.toLocaleString()}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Advance / Deposit Collected Now ({currencySymbol})</label>
                    <input
                      type="number"
                      min={0}
                      value={bookingAdvancePaid}
                      onChange={(e) => setBookingAdvancePaid(Number(e.target.value))}
                      className="w-full bg-white border border-indigo-200 rounded-xl px-3 py-1.5 text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex flex-col justify-end pb-1 text-right">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Balance Remaining</span>
                    <span className="text-base font-black text-rose-600 font-mono">
                      {currencySymbol}{bookingCalc.balanceDue.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Notes / ID Proof Details</label>
                <input
                  type="text"
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder="e.g. 3-day bridal event, Aadhar copy verified"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBookRentalModal(false)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingSaving}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <CalendarRange className="w-3.5 h-3.5" />
                  <span>{bookingSaving ? 'Booking...' : 'Confirm Booking'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* APPROVE RENTAL REQUEST MODAL (CUSTOMIZE DEPOSIT ₹0+ & QUANTITY) */}
      {/* ========================================================================= */}
      {approvingReservation && (() => {
        const prod = rentalProducts.find(p => p.id === approvingReservation.productId);
        const totalStock = Math.max(1, Number(prod?.availableStock || 1));
        const prodRes = rentalReservations.filter(r => r.productId === approvingReservation.productId);
        const rangeCheck = getRentalRemainingForRange(
          prodRes,
          totalStock,
          approvingReservation.pickupDate,
          approvingReservation.returnDate,
          approvingReservation.pickupTime,
          approvingReservation.returnTime,
          approvingReservation.id
        );
        const origQty = Math.max(1, Number(approvingReservation.quantity) || 1);
        const unitRent = origQty > 0 ? Number(approvingReservation.rentalAmount || 0) / origQty : 0;
        const unitDefaultDep = Number(prod?.securityDeposit || 0);
        const finalRent = Math.round(unitRent * approveQty);
        const finalDep = approveDeposit === '' ? 0 : Math.max(0, Number(approveDeposit) || 0);
        const isInsufficient = approveQty > rangeCheck.remainingQty;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-4 sm:p-5 shadow-2xl space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <h3 className="font-black text-sm text-slate-900">Accept Rental Request</h3>
                  <p className="text-[11px] text-slate-500">{approvingReservation.productTitle} • {approvingReservation.customerName}</p>
                </div>
                <button type="button" onClick={() => setApprovingReservation(null)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-[11px]">
                <div className="flex justify-between"><span className="text-slate-500">Customer:</span><strong>{approvingReservation.customerName} ({approvingReservation.customerPhone})</strong></div>
                <div className="flex justify-between"><span className="text-slate-500">Dates:</span><strong className="font-mono text-indigo-700">{approvingReservation.pickupDate} → {approvingReservation.returnDate}</strong></div>
                <div className="flex justify-between"><span className="text-slate-500">Available Stock:</span><strong className={rangeCheck.remainingQty > 0 ? 'text-emerald-700' : 'text-rose-700'}>{rangeCheck.remainingQty} of {totalStock} left</strong></div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Quantity to Reserve</label>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, rangeCheck.remainingQty)}
                    value={approveQty}
                    onChange={(e) => setApproveQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Refundable Deposit ({currencySymbol})</label>
                  <input
                    type="number"
                    min={0}
                    value={approveDeposit}
                    onChange={(e) => setApproveDeposit(e.target.value)}
                    placeholder="0 (Waived)"
                    className="w-full bg-amber-50/60 border border-amber-200 rounded-xl px-3 py-2 font-mono font-bold text-amber-950"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button type="button" onClick={() => setApproveDeposit('0')} className="px-2 py-1 text-[10px] font-bold bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 cursor-pointer">
                  Waive Deposit (₹0)
                </button>
                {unitDefaultDep > 0 && (
                  <>
                    <button type="button" onClick={() => setApproveDeposit(String(Math.round((unitDefaultDep * approveQty) / 2)))} className="px-2 py-1 text-[10px] font-bold bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg text-amber-900 cursor-pointer">
                      50% ({currencySymbol}{Math.round((unitDefaultDep * approveQty) / 2).toLocaleString()})
                    </button>
                    <button type="button" onClick={() => setApproveDeposit(String(unitDefaultDep * approveQty))} className="px-2 py-1 text-[10px] font-bold bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg text-purple-900 cursor-pointer">
                      Default ({currencySymbol}{(unitDefaultDep * approveQty).toLocaleString()})
                    </button>
                  </>
                )}
              </div>

              <div className="p-2.5 bg-indigo-50 border border-indigo-200 rounded-xl space-y-1 text-[11px]">
                <div className="flex justify-between"><span>Rental Fee (Revenue):</span><strong className="font-mono">{currencySymbol}{finalRent.toLocaleString()}</strong></div>
                <div className="flex justify-between text-purple-800"><span>Refundable Deposit (Liability):</span><strong className="font-mono">{currencySymbol}{finalDep.toLocaleString()}</strong></div>
                <div className="flex justify-between pt-1 border-t border-indigo-200 font-black"><span>Total Cash Due at Pickup:</span><span className="font-mono">{currencySymbol}{(finalRent + finalDep).toLocaleString()}</span></div>
              </div>

              {isInsufficient && (
                <div className="p-2 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-bold text-[11px]">
                  Insufficient stock on these dates ({rangeCheck.remainingQty} left). Reject or reduce quantity.
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setApprovingReservation(null)} className="px-3 py-1.5 bg-slate-100 rounded-lg font-semibold text-slate-700 cursor-pointer">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={approveSaving || isInsufficient}
                  onClick={handleConfirmApproveRequest}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg font-bold cursor-pointer"
                >
                  {approveSaving ? 'Reserving...' : 'Accept & Reserve'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* RETURN & BALANCE SETTLEMENT MODAL */}
      {/* ========================================================================= */}
      {settlingReservation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-3.5 sm:p-5 shadow-2xl max-h-[94vh] overflow-y-auto flex flex-col space-y-2.5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg shrink-0">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">Return & Settle Balance</h3>
                  <p className="text-[11px] text-slate-500 truncate">
                    {settlingReservation.productTitle} — {settlingReservation.customerName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSettlingReservation(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCompleteReturnAndSettle} className="space-y-2.5 text-xs">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex justify-between text-slate-700">
                  <span>Rental Period ({settlingReservation.daysCount} days)</span>
                  <span className="font-semibold">{settlingReservation.pickupDate} → {settlingReservation.returnDate}</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Total Rental Charge</span>
                  <span className="font-bold font-mono">{currencySymbol}{settlementCalc.totalRent.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-purple-700">
                  <span>Security Deposit Held</span>
                  <span className="font-bold font-mono">{currencySymbol}{settlementCalc.depositHeld.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Advance / Amount Already Paid</span>
                  <span className="font-bold font-mono">{currencySymbol}{settlementCalc.alreadyPaid.toLocaleString()}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Damage / Late Return Fee ({currencySymbol})</label>
                  <input
                    type="number"
                    min={0}
                    value={settleDamageFee}
                    onChange={(e) => setSettleDamageFee(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payment Mode</label>
                  <select
                    value={settlePaymentMethod}
                    onChange={(e) => setSettlePaymentMethod(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="UPI / GPay">UPI / GPay</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Card">Card</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 p-3 bg-purple-50 border border-purple-200 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={settleAdjustFromDeposit}
                  onChange={(e) => setSettleAdjustFromDeposit(e.target.checked)}
                  className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500"
                />
                <span className="text-xs font-bold text-purple-900">
                  Adjust remaining rent & fees from Security Deposit first
                </span>
              </label>

              {/* Final Settlement Summary Box */}
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2">
                {settlementCalc.netToCollect > 0 ? (
                  <div className="flex items-center justify-between">
                    <span className="font-black text-rose-800 text-sm">Balance to Collect from Customer</span>
                    <span className="font-black font-mono text-lg text-rose-700">
                      {currencySymbol}{settlementCalc.netToCollect.toLocaleString()}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="font-black text-emerald-900 text-sm">Deposit Refund to Customer</span>
                    <span className="font-black font-mono text-lg text-emerald-700">
                      {currencySymbol}{settlementCalc.refundToCustomer.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="text-[11px] text-slate-600">
                  Deposit Status on Completion: <strong className="uppercase">{settlementCalc.depositStatus.replace('_', ' ')}</strong>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Return Condition & Settlement Notes</label>
                <input
                  type="text"
                  value={settleNotes}
                  onChange={(e) => setSettleNotes(e.target.value)}
                  placeholder="e.g. Returned in good condition, deposit settled via UPI"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSettlingReservation(null)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={settleSaving}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{settleSaving ? 'Settling...' : 'Complete Return'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* COMPACT VIEW DETAILS MODAL FOR SERVICES & RENTAL PRODUCTS */}
      {selectedDetailService && (() => {
        const s = selectedDetailService;
        const isRental = s.itemType === 'RENTAL_PRODUCT';
        const priceVal = isRental ? (s.rentalRate ?? s.basePrice ?? 0) : (s.startingPriceAt ?? s.basePrice ?? 0);
        const totalStock = Number(s.availableStock || 1);
        const outCount = rentalReservations.filter(r => r.productId === s.id && r.status === 'PICKED_UP').length;
        const remainingStock = Math.max(0, totalStock - outCount);
        const imgs = s.galleryImages && s.galleryImages.length > 0
          ? s.galleryImages
          : (s.coverImage || s.imageUrl ? [s.coverImage || s.imageUrl!] : []);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-2xl sm:rounded-3xl max-w-md w-full border border-slate-200 p-3 sm:p-5 shadow-2xl relative text-slate-900 max-h-[92vh] flex flex-col overflow-hidden">
              {/* Compact Header */}
              <div className="pb-2 border-b border-slate-100 shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-base font-black text-slate-900 truncate min-w-0">
                    {s.name}
                  </h2>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`text-xs sm:text-sm font-black whitespace-nowrap ${isRental ? 'text-purple-700' : 'text-orange-600'}`}>
                      {currencySymbol}{priceVal.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedDetailService(null)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap mt-1">
                  <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border ${isRental ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-orange-50 text-orange-700 border-orange-200'}`}>
                    {isRental ? 'Rental Product' : 'Service'}
                  </span>
                  <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                    {s.category}{s.subcategory ? ` • ${s.subcategory}` : ''}
                  </span>
                  {s.sku && (
                    <span className="text-[9px] font-mono font-bold text-slate-500">#{s.sku}</span>
                  )}
                </div>
              </div>

              {/* Scrollable Body */}
              <div className="overflow-y-auto flex-1 py-2.5 space-y-2 text-[11px] sm:text-xs">
                {imgs.length > 0 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {imgs.map((img, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={img} alt="" className="w-16 h-16 rounded-lg object-cover border border-slate-200 shrink-0" />
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[9px] font-black uppercase text-slate-400">
                      {isRental ? 'Rate & Deposit' : 'Pricing & Tax'}
                    </div>
                    <div className="font-bold text-slate-900 mt-0.5">
                      {currencySymbol}{priceVal.toLocaleString()} {isRental ? formatRentalUnitLabel(s) : ''}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {isRental
                        ? `+ ${currencySymbol}${(s.securityDeposit || 0).toLocaleString()} refundable deposit`
                        : s.taxRatePercent > 0 ? `+${s.taxRatePercent}% tax` : 'Tax inclusive / zero'}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[9px] font-black uppercase text-slate-400">
                      {isRental ? 'Availability' : 'Delivery & Status'}
                    </div>
                    <div className="font-bold text-slate-900 mt-0.5">
                      {isRental
                        ? `${remainingStock} of ${totalStock} available`
                        : s.requiresAppointmentSlot ? `${s.durationMinutes}m Slot` : 'On-Demand'}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {s.featuredOnMarketplace ? 'Live on Marketplace' : 'Private / Hidden'}
                    </div>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[9px] font-black uppercase text-slate-400 mb-0.5">Description</div>
                  <p className="text-slate-700 leading-snug">{s.description || 'No description provided.'}</p>
                </div>

                {s.termsAndCare && (
                  <div className="p-2 rounded-xl bg-amber-50/70 border border-amber-200">
                    <div className="text-[9px] font-black uppercase text-amber-700 mb-0.5">Care &amp; Pickup Terms</div>
                    <p className="text-slate-700 leading-snug">{s.termsAndCare}</p>
                  </div>
                )}

                {s.serviceDeliverables && s.serviceDeliverables.length > 0 && (
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[9px] font-black uppercase text-slate-400 mb-1">Includes</div>
                    <ul className="space-y-0.5">
                      {s.serviceDeliverables.map((d, i) => (
                        <li key={i} className="flex items-center gap-1.5 text-slate-700">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Compact Footer Buttons */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const item = s;
                      setSelectedDetailService(null);
                      if (isRental) handleOpenEditRentalModal(item);
                      else handleOpenEditModal(item);
                    }}
                    className="py-1 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const id = s.id;
                      setSelectedDetailService(null);
                      handleDeleteService(id);
                    }}
                    className="py-1 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-[10px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  {isRental && (
                    <button
                      type="button"
                      onClick={() => {
                        const item = s;
                        setSelectedDetailService(null);
                        handleOpenBookRentalModal(item);
                      }}
                      className="py-1 px-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[10px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <CalendarRange className="w-3 h-3" />
                      <span>Book Dates</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedDetailService(null)}
                    className="py-1 px-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-[10px] sm:text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
