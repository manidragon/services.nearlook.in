'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  Star,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
  Filter,
  X,
  Phone,
  Mail,
  User,
  ArrowRight,
  Store,
  Layers,
  Heart,
  Share2,
  AlertCircle,
  AlertTriangle,
  CreditCard,
  Wallet,
  Receipt,
  ExternalLink,
  ChevronDown,
  RefreshCw,
  Building,
  Check,
  Tag,
  ShoppingBag,
  Scissors,
  Zap,
  Wrench,
  Car,
  Home,
  Utensils,
  Camera,
  Activity,
  Briefcase,
  LogOut,
  MessageSquare,
  Send,
  CalendarCheck2,
  Package,
  CalendarRange,
  ChevronLeft,
  Image as ImageIcon,
  Pencil,
  Navigation,
  LayoutGrid
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { ServiceCatalogueItem, Organization, CustomerUser, TimeSlot, DayAvailabilitySchedule, RentalReservation, RentalAvailabilitySlice, formatRentalUnitLabel, getRentalUnitDays, calculateRentalCharge, isHourlyRental, getRentalRemainingForRange } from '@/lib/types';
import RentalAvailabilityCalendar from '@/components/RentalAvailabilityCalendar';
import { MARKETPLACE_CATEGORIES, MARKETPLACE_ZONES, MarketplaceCategory, MarketplaceSubcategory } from '@/lib/marketplaceCategories';

interface EnrichedService extends ServiceCatalogueItem {
  providerName: string;
  providerSlug: string;
  providerBusinessType: string;
  providerCity: string;
  providerZone?: string;
  providerState: string;
  providerAddress: string;
  providerGoogleMapUrl?: string;
  providerPhone: string;
  providerEmail: string;
  providerLogo: string;
  providerCoverUrl?: string;
  providerFacilities?: string[];
  providerAbout?: string;
  providerCurrency: string;
  providerCurrencySymbol: string;
  rating: number;
  reviewsCount: number;
  originalPrice?: number;
  serviceMode?: 'DOORSTEP' | 'IN_STORE' | 'BOTH' | 'AT_HOME' | 'ON_LOCATION' | 'ONLINE';
  remainingStockToday?: number;
  bookedStockToday?: number;
  pendingRequestsToday?: number;
}

interface ProviderStorefront extends Organization {
  servicesCount: number;
  rating: number;
  reviewsCount: number;
}

interface BookingRecord {
  id: string;
  organizationId?: string;
  bookingReference: string;
  title: string;
  serviceName?: string;
  date: string;
  startTime: string;
  endTime: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  address?: string;
  bookingPrice?: number;
  paymentMode?: string;
  paymentStatus?: string;
  providerName?: string;
  providerAddress?: string;
  providerPhone?: string;
  locationType?: string;
  status: string;
  cancellationReason?: string;
  cancelledBy?: string;
  messages?: {
    id: string;
    senderId: string;
    senderName: string;
    senderRole: 'CUSTOMER' | 'PROVIDER' | 'STAFF' | 'SYSTEM';
    message: string;
    createdAt: string;
  }[];
}

export default function ServicesMarketplacePage() {
  const { currentCustomer, loginCustomer, logout } = useAuth();

  // Marketplace catalog state
  const [services, setServices] = useState<EnrichedService[]>([]);
  const [providers, setProviders] = useState<ProviderStorefront[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeCatalogTab, setActiveCatalogTab] = useState<'PROVIDERS' | 'PACKAGES'>('PACKAGES');

  // Customer Profile Menu & Edit Modal State
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState<boolean>(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState<boolean>(false);
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    avatar: ''
  });
  const [savingProfile, setSavingProfile] = useState<boolean>(false);
  const [profileSaveMsg, setProfileSaveMsg] = useState<string | null>(null);

  // Filters state
  const [selectedZone, setSelectedZone] = useState<string>('ALL');
  const [selectedDomain, setSelectedDomain] = useState<'ALL' | 'SERVICES' | 'SHOPS_PRODUCTS'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProviderId, setSelectedProviderId] = useState<string>('ALL');
  const [priceSort, setPriceSort] = useState<'NONE' | 'LOW_TO_HIGH' | 'HIGH_TO_LOW' | 'TOP_RATED'>('NONE');
  const [serviceModeFilter, setServiceModeFilter] = useState<'ALL' | 'IN_STORE' | 'AT_HOME'>('ALL');
  const [marketplaceItemTypeFilter, setMarketplaceItemTypeFilter] = useState<'ALL' | 'SERVICES' | 'RENTALS'>('ALL');
  const [showAllCategories, setShowAllCategories] = useState<boolean>(false);
  const [showAllServicesGrid, setShowAllServicesGrid] = useState<boolean>(false);

  // Provider Profile Modal State
  const [selectedProviderProfile, setSelectedProviderProfile] = useState<ProviderStorefront | EnrichedService | null>(null);
  const [providerModalCategoryFilter, setProviderModalCategoryFilter] = useState<string>('ALL');
  const [providerModalTab, setProviderModalTab] = useState<'SERVICES' | 'RENTALS'>('SERVICES');

  // Multi-Image Gallery Lightbox State
  const [lightboxItem, setLightboxItem] = useState<EnrichedService | null>(null);
  const [lightboxActiveIdx, setLightboxActiveIdx] = useState<number>(0);

  // Rental Booking Modal State
  const [activeRentalProduct, setActiveRentalProduct] = useState<EnrichedService | null>(null);
  const [rentalPickupDate, setRentalPickupDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [rentalReturnDate, setRentalReturnDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toISOString().split('T')[0];
  });
  const [rentalPickupTime, setRentalPickupTime] = useState<string>('10:00');
  const [rentalReturnTime, setRentalReturnTime] = useState<string>('12:00');
  const [rentalQuantity, setRentalQuantity] = useState<number>(1);
  const [rentalAvailability, setRentalAvailability] = useState<RentalAvailabilitySlice[]>([]);
  const [rentalAvailabilityTotal, setRentalAvailabilityTotal] = useState<number>(1);
  const [rentalAvailabilityLoading, setRentalAvailabilityLoading] = useState<boolean>(false);
  const [rentalCustomerName, setRentalCustomerName] = useState<string>('');
  const [rentalCustomerPhone, setRentalCustomerPhone] = useState<string>('');
  const [rentalCustomerEmail, setRentalCustomerEmail] = useState<string>('');
  const [rentalCustomerNotes, setRentalCustomerNotes] = useState<string>('');
  const [rentalBookingSubmitting, setRentalBookingSubmitting] = useState<boolean>(false);
  const [rentalBookingError, setRentalBookingError] = useState<string | null>(null);
  const [confirmedRentalReservation, setConfirmedRentalReservation] = useState<RentalReservation | null>(null);

  // Booking Flow Drawer State
  const [activeBookingService, setActiveBookingService] = useState<EnrichedService | null>(null);
  const [bookingDate, setBookingDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [slotSchedule, setSlotSchedule] = useState<DayAvailabilitySchedule | null>(null);
  const [slotsLoading, setSlotsLoading] = useState<boolean>(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [bookingStep, setBookingStep] = useState<'SLOT_SELECTION' | 'CUSTOMER_DETAILS' | 'PAYMENT' | 'CONFIRMATION'>('SLOT_SELECTION');
  const [bookingSubmitting, setBookingSubmitting] = useState<boolean>(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<any | null>(null);

  // Booking Customer Form
  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
    paymentMode: 'PAY_AT_SERVICE' as 'PAY_AT_SERVICE' | 'ONLINE_UPI' | 'WALLET'
  });

  // Customer Bookings Drawer & Management State
  const [isMyBookingsOpen, setIsMyBookingsOpen] = useState<boolean>(false);
  const [bookingFilterTab, setBookingFilterTab] = useState<'UPCOMING' | 'COMPLETED' | 'CANCELLED'>('UPCOMING');
  const [myBookings, setMyBookings] = useState<BookingRecord[]>([]);
  const [myRentalBookings, setMyRentalBookings] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState<boolean>(false);

  // Detailed Booking Inspection Modal
  const [selectedBookingDetail, setSelectedBookingDetail] = useState<BookingRecord | null>(null);

  // Reschedule Modal State
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState<boolean>(false);
  const [rescheduleDate, setRescheduleDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [rescheduleSlots, setRescheduleSlots] = useState<TimeSlot[]>([]);
  const [rescheduleSlotLoading, setRescheduleSlotLoading] = useState<boolean>(false);
  const [selectedRescheduleSlot, setSelectedRescheduleSlot] = useState<TimeSlot | null>(null);
  const [rescheduleNotes, setRescheduleNotes] = useState<string>('');
  const [rescheduleSubmitting, setRescheduleSubmitting] = useState<boolean>(false);
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);

  // Cancellation Modal State (Mandatory Reason)
  const [isCancelModalOpen, setIsCancelModalOpen] = useState<boolean>(false);
  const [cancelReasonInput, setCancelReasonInput] = useState<string>('');
  const [cancelReasonError, setCancelReasonError] = useState<string | null>(null);
  const [cancelSubmitting, setCancelSubmitting] = useState<boolean>(false);

  // Chat-Style Notes Thread State
  const [chatMessageInput, setChatMessageInput] = useState<string>('');
  const [chatSubmitting, setChatSubmitting] = useState<boolean>(false);

  // Load Marketplace Data
  const fetchMarketplaceData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory !== 'ALL') params.set('category', selectedCategory);
      if (selectedSubcategory !== 'ALL') params.set('subcategory', selectedSubcategory);
      if (selectedZone !== 'ALL') params.set('zone', selectedZone);
      if (searchQuery.trim()) params.set('query', searchQuery.trim());
      if (selectedProviderId !== 'ALL') params.set('orgId', selectedProviderId);

      const res = await fetch(`/api/marketplace?${params.toString()}`);
      const data = await res.json();

      if (data.success && data.data) {
        setServices(data.data.services || []);
        setProviders(data.data.organizations || []);
      }
    } catch (err) {
      console.error('Failed to load marketplace catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketplaceData();
  }, [selectedZone, selectedCategory, selectedSubcategory, selectedProviderId]);

  // Handle Search on Submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveCatalogTab('PACKAGES');
    fetchMarketplaceData();
  };

  // Pre-fill customer form & profile form if buyer is logged in
  useEffect(() => {
    if (currentCustomer) {
      setCustomerForm(prev => ({
        ...prev,
        name: currentCustomer.name || prev.name,
        phone: currentCustomer.phone || prev.phone,
        email: currentCustomer.email || prev.email,
        address: currentCustomer.addresses?.[0]?.street
          ? `${currentCustomer.addresses[0].street}, ${currentCustomer.addresses[0].city}`
          : prev.address
      }));
      setProfileForm({
        name: currentCustomer.name || '',
        phone: currentCustomer.phone || '',
        email: currentCustomer.email || '',
        city: currentCustomer.city || currentCustomer.addresses?.[0]?.city || '',
        avatar: currentCustomer.avatar || ''
      });
    }
  }, [currentCustomer]);

  const getCustomerInitial = (displayName?: string) =>
    (displayName || 'C').trim().charAt(0).toUpperCase() || 'C';

  const handleAvatarFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      const img = new window.Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          setProfileForm(prev => ({ ...prev, avatar: canvas.toDataURL('image/jpeg', 0.85) }));
        } else {
          setProfileForm(prev => ({ ...prev, avatar: result }));
        }
      };
      img.onerror = () => {
        setProfileForm(prev => ({ ...prev, avatar: result }));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveCustomerProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCustomer) return;
    try {
      setSavingProfile(true);
      setProfileSaveMsg(null);
      const res = await fetch('/api/customers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentCustomer.id,
          name: profileForm.name.trim(),
          phone: profileForm.phone.trim(),
          email: profileForm.email.trim(),
          city: profileForm.city.trim(),
          avatar: profileForm.avatar.trim()
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update profile');
      }
      loginCustomer(data.data);
      setProfileSaveMsg('Profile updated successfully!');
      setTimeout(() => {
        setIsEditProfileOpen(false);
        setProfileSaveMsg(null);
      }, 800);
    } catch (err: any) {
      setProfileSaveMsg(err.message || 'Error updating profile');
    } finally {
      setSavingProfile(false);
    }
  };

  // Load Slot Availability for selected service and date
  const fetchSlotAvailability = async (service: EnrichedService, dateStr: string) => {
    try {
      setSlotsLoading(true);
      setSelectedSlot(null);
      setBookingError(null);

      const params = new URLSearchParams();
      params.set('organizationId', service.organizationId);
      params.set('date', dateStr);
      params.set('serviceId', service.id);
      if (service.durationMinutes) {
        params.set('slotDurationMinutes', String(service.durationMinutes));
      }

      const res = await fetch(`/api/appointments/slots?${params.toString()}`);
      const data = await res.json();
      if (data.success && data.data) {
        setSlotSchedule(data.data);
      }
    } catch (err) {
      console.error('Error fetching availability:', err);
    } finally {
      setSlotsLoading(false);
    }
  };

  // Open Booking Drawer for a specific service
  const startBooking = (service: EnrichedService) => {
    setActiveBookingService(service);
    setBookingStep('SLOT_SELECTION');
    setBookingError(null);
    setConfirmedBooking(null);
    const today = new Date().toISOString().split('T')[0];
    setBookingDate(today);
    fetchSlotAvailability(service, today);
    fetchMyBookings();
  };

  // Open Provider Profile Modal
  const openProviderProfile = (providerOrService: ProviderStorefront | EnrichedService) => {
    setSelectedProviderProfile(providerOrService);
    setProviderModalCategoryFilter('ALL');
    if ((providerOrService as any).itemType === 'RENTAL_PRODUCT') {
      setProviderModalTab('RENTALS');
    } else {
      setProviderModalTab('SERVICES');
    }
  };

  // Open Rental Booking Flow & Load Live Anonymized Availability
  const startRentalBooking = (product: EnrichedService) => {
    setActiveRentalProduct(product);
    setRentalBookingError(null);
    setConfirmedRentalReservation(null);
    setRentalQuantity(1);
    setRentalAvailability([]);
    setRentalAvailabilityTotal(Math.max(1, Number(product.availableStock || 1)));
    setRentalAvailabilityLoading(true);
    fetch(`/api/rentals/availability?productId=${encodeURIComponent(product.id)}`)
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data) {
          setRentalAvailability(Array.isArray(d.data.reservations) ? d.data.reservations : []);
          setRentalAvailabilityTotal(Math.max(1, Number(d.data.totalStock || product.availableStock || 1)));
        }
      })
      .catch(() => {})
      .finally(() => setRentalAvailabilityLoading(false));

    const d1 = new Date();
    d1.setDate(d1.getDate() + 1);
    const hourly = isHourlyRental(product);
    if (hourly) {
      setRentalPickupDate(d1.toISOString().split('T')[0]);
      setRentalReturnDate(d1.toISOString().split('T')[0]);
      const hrs = (product.rentalBillingUnit === 'CUSTOM' || product.rentalBillingUnit === 'PER_EVENT') && product.rentalDurationValue
        ? Math.max(1, Number(product.rentalDurationValue))
        : 2;
      setRentalPickupTime('10:00');
      setRentalReturnTime(`${String(Math.min(23, 10 + hrs)).padStart(2, '0')}:00`);
    } else {
      const pkgDays = getRentalUnitDays(product);
      const d2 = new Date(d1);
      d2.setDate(d2.getDate() + pkgDays);
      setRentalPickupDate(d1.toISOString().split('T')[0]);
      setRentalReturnDate(d2.toISOString().split('T')[0]);
      setRentalPickupTime('10:00');
      setRentalReturnTime('18:00');
    }
    if (currentCustomer) {
      setRentalCustomerName(currentCustomer.name || '');
      setRentalCustomerPhone(currentCustomer.phone || (currentCustomer as any).whatsappNumber || '');
      setRentalCustomerEmail(currentCustomer.email || '');
    }
  };

  // Open Gallery Lightbox
  const openLightbox = (product: EnrichedService, initialIndex = 0) => {
    setLightboxItem(product);
    setLightboxActiveIdx(initialIndex);
  };

  // Change date in booking drawer
  const handleDateChange = (newDate: string) => {
    setBookingDate(newDate);
    if (activeBookingService) {
      fetchSlotAvailability(activeBookingService, newDate);
    }
  };

  // Detect Double-Booking Conflict: check customer's active appointments on the selected date & slot
  const doubleBookingConflict = useMemo(() => {
    if (!selectedSlot || !bookingDate || !myBookings || myBookings.length === 0) return null;
    return myBookings.find(b => {
      if (b.status === 'CANCELLED') return false;
      if (b.date !== bookingDate) return false;
      return selectedSlot.startTime < b.endTime && selectedSlot.endTime > b.startTime;
    });
  }, [selectedSlot, bookingDate, myBookings]);

  // Submit Booking
  const handleConfirmBooking = async () => {
    if (!activeBookingService || !selectedSlot) return;
    if (doubleBookingConflict) {
      setBookingError('Double-Booking Conflict: You already have an active appointment scheduled during this time slot.');
      return;
    }
    if (!customerForm.name || !customerForm.phone) {
      setBookingError('Please enter your full name and contact phone number.');
      setBookingStep('CUSTOMER_DETAILS');
      return;
    }

    try {
      setBookingSubmitting(true);
      setBookingError(null);

      const payload = {
        organizationId: activeBookingService.organizationId,
        serviceId: activeBookingService.id,
        serviceName: activeBookingService.name,
        date: bookingDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        slotDurationMinutes: selectedSlot.durationMinutes || activeBookingService.durationMinutes || 60,
        customerUserId: currentCustomer?.id,
        clientName: customerForm.name,
        clientPhone: customerForm.phone,
        clientEmail: customerForm.email,
        address: customerForm.address,
        notes: customerForm.notes,
        bookingPrice: activeBookingService.basePrice,
        paymentMode: customerForm.paymentMode,
        locationType: activeBookingService.serviceMode === 'IN_STORE' ? 'OFFICE_IN_PERSON' : 'CLIENT_LOCATION'
      };

      const res = await fetch('/api/customer/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to complete booking. Please try another slot.');
      }

      setConfirmedBooking(data.data);
      setBookingStep('CONFIRMATION');
      fetchMyBookings();
    } catch (err: any) {
      setBookingError(err.message || 'An error occurred while confirming booking.');
    } finally {
      setBookingSubmitting(false);
    }
  };

  // Fetch Customer's Bookings
  const fetchMyBookings = async () => {
    try {
      setLoadingBookings(true);
      const params = new URLSearchParams();
      if (currentCustomer?.id) {
        params.set('customerUserId', currentCustomer.id);
      }
      const customerPhone = currentCustomer?.phone || (currentCustomer as any)?.whatsappNumber;
      if (customerPhone) {
        params.set('phone', customerPhone);
      } else if (customerForm.phone) {
        params.set('phone', customerForm.phone);
      }
      if (currentCustomer?.email) {
        params.set('email', currentCustomer.email);
      }
      if (!params.get('customerUserId') && !params.get('phone') && !params.get('email')) {
        params.set('phone', '+919087654321');
      }

      const res = await fetch(`/api/customer/bookings?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        if (Array.isArray(data.data)) {
          setMyBookings(data.data);
          if (selectedBookingDetail) {
            const updated = data.data.find((b: BookingRecord) => b.id === selectedBookingDetail.id);
            if (updated) setSelectedBookingDetail(updated);
          }
        }
        setMyRentalBookings(Array.isArray(data.rentalBookings) ? data.rentalBookings : []);
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoadingBookings(false);
    }
  };

  const openMyBookingsModal = () => {
    setBookingFilterTab('UPCOMING');
    setIsMyBookingsOpen(true);
    fetchMyBookings();
  };

  const navigateFromBookingsToCatalog = (categoryId?: string, subcategoryName?: string) => {
    setIsMyBookingsOpen(false);
    setActiveCatalogTab('PACKAGES');
    setSelectedCategory(categoryId || 'ALL');
    setSelectedSubcategory(subcategoryName || 'ALL');
    setSelectedProviderId('ALL');
    setShowAllServicesGrid(true);
    setTimeout(() => {
      document.getElementById('marketplace-services-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  // Fetch slots for rescheduling
  const fetchRescheduleAvailability = async (orgId: string, dateStr: string) => {
    try {
      setRescheduleSlotLoading(true);
      setSelectedRescheduleSlot(null);
      setRescheduleError(null);

      const params = new URLSearchParams();
      params.set('organizationId', orgId);
      params.set('date', dateStr);

      const res = await fetch(`/api/appointments/slots?${params.toString()}`);
      const data = await res.json();
      if (data.success && data.data) {
        setRescheduleSlots(data.data.slots || []);
      }
    } catch (err) {
      console.error('Error fetching reschedule slots:', err);
    } finally {
      setRescheduleSlotLoading(false);
    }
  };

  const startRescheduleFlow = (booking: BookingRecord) => {
    setIsRescheduleModalOpen(true);
    setRescheduleError(null);
    setSelectedRescheduleSlot(null);
    setRescheduleNotes('');
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    setRescheduleDate(tomorrow);
    fetchRescheduleAvailability(booking.organizationId || 'org-nearlook-01', tomorrow);
  };

  const handleConfirmReschedule = async () => {
    if (!selectedBookingDetail || !selectedRescheduleSlot) return;
    try {
      setRescheduleSubmitting(true);
      setRescheduleError(null);

      const res = await fetch('/api/customer/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedBookingDetail.id,
          action: 'RESCHEDULE',
          newDate: rescheduleDate,
          newStartTime: selectedRescheduleSlot.startTime,
          newEndTime: selectedRescheduleSlot.endTime,
          notes: rescheduleNotes,
          rescheduledBy: 'CUSTOMER'
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to reschedule appointment');
      }

      setIsRescheduleModalOpen(false);
      fetchMyBookings();
    } catch (err: any) {
      setRescheduleError(err.message || 'Error rescheduling appointment');
    } finally {
      setRescheduleSubmitting(false);
    }
  };

  // Cancellation with Mandatory Reason
  const handleConfirmCancellation = async () => {
    if (!selectedBookingDetail) return;
    if (!cancelReasonInput.trim()) {
      setCancelReasonError('Mandatory: Please state the reason for cancelling this appointment.');
      return;
    }

    try {
      setCancelSubmitting(true);
      setCancelReasonError(null);

      const res = await fetch('/api/customer/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedBookingDetail.id,
          action: 'CANCEL',
          reason: cancelReasonInput.trim(),
          cancelledBy: 'CUSTOMER'
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to cancel appointment');
      }

      setIsCancelModalOpen(false);
      setCancelReasonInput('');
      fetchMyBookings();
    } catch (err: any) {
      setCancelReasonError(err.message || 'Error cancelling appointment');
    } finally {
      setCancelSubmitting(false);
    }
  };

  // Post chat note into appointment thread
  const handlePostChatMessage = async () => {
    if (!selectedBookingDetail || !chatMessageInput.trim()) return;
    const msg = chatMessageInput.trim();
    setChatMessageInput('');

    try {
      setChatSubmitting(true);
      const res = await fetch('/api/customer/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedBookingDetail.id,
          action: 'ADD_NOTE',
          message: msg,
          senderName: currentCustomer?.name || customerForm.name || 'Customer',
          senderRole: 'CUSTOMER'
        })
      });

      const data = await res.json();
      if (data.success) {
        fetchMyBookings();
      }
    } catch (err) {
      console.error('Error posting note:', err);
    } finally {
      setChatSubmitting(false);
    }
  };

  // Currently active category details
  const activeCategoryObj = useMemo(() => {
    if (selectedCategory === 'ALL') return null;
    return MARKETPLACE_CATEGORIES.find(c => c.id === selectedCategory || c.name.toLowerCase() === selectedCategory.toLowerCase());
  }, [selectedCategory]);

  // Filtered & Sorted services
  const displayedServices = useMemo(() => {
    let list = [...services];

    if (marketplaceItemTypeFilter === 'RENTALS') {
      list = list.filter(s => s.itemType === 'RENTAL_PRODUCT');
    } else if (marketplaceItemTypeFilter === 'SERVICES') {
      list = list.filter(s => s.itemType !== 'RENTAL_PRODUCT');
    }

    if (serviceModeFilter !== 'ALL') {
      if (serviceModeFilter === 'AT_HOME') {
        list = list.filter(s => s.serviceMode === 'AT_HOME' || s.serviceMode === 'DOORSTEP');
      } else {
        list = list.filter(s => s.serviceMode === serviceModeFilter);
      }
    }

    if (priceSort === 'LOW_TO_HIGH') {
      list.sort((a, b) => a.basePrice - b.basePrice);
    } else if (priceSort === 'HIGH_TO_LOW') {
      list.sort((a, b) => b.basePrice - a.basePrice);
    } else if (priceSort === 'TOP_RATED') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    return list;
  }, [services, priceSort, serviceModeFilter, marketplaceItemTypeFilter]);

  // Provider's services for the Profile Modal
  const modalProviderServices = useMemo(() => {
    if (!selectedProviderProfile) return [];
    const orgId = 'id' in selectedProviderProfile && selectedProviderProfile.id.startsWith('org-')
      ? selectedProviderProfile.id
      : 'organizationId' in selectedProviderProfile
        ? (selectedProviderProfile as EnrichedService).organizationId
        : '';

    let list = services.filter(s => s.organizationId === orgId);
    if (providerModalCategoryFilter !== 'ALL') {
      list = list.filter(s =>
        s.subcategory?.toLowerCase() === providerModalCategoryFilter.toLowerCase() ||
        s.category?.toLowerCase() === providerModalCategoryFilter.toLowerCase()
      );
    }
    return list;
  }, [selectedProviderProfile, services, providerModalCategoryFilter]);

  // Modal provider display details
  const modalProviderDetails = useMemo(() => {
    if (!selectedProviderProfile) return null;
    const orgId = 'id' in selectedProviderProfile && selectedProviderProfile.id.startsWith('org-')
      ? selectedProviderProfile.id
      : 'organizationId' in selectedProviderProfile
        ? (selectedProviderProfile as EnrichedService).organizationId
        : '';

    const matchedProv = providers.find(p => p.id === orgId);
    const matchedService = services.find(s => s.organizationId === orgId);
    const rawMapUrl = matchedProv?.googleMapUrl || matchedService?.providerGoogleMapUrl || '';
    const providerNameVal = matchedProv?.name || matchedService?.providerName || 'Verified Service Provider';
    const providerZoneVal = matchedProv?.zone || matchedProv?.city || matchedService?.providerZone || 'Primary Hub';
    const providerAddressVal = matchedProv?.address || matchedService?.providerAddress || 'Verified Business Center';
    const directionsHref = rawMapUrl && /^https?:\/\//i.test(rawMapUrl.trim())
      ? rawMapUrl.trim()
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([providerNameVal, providerAddressVal, providerZoneVal].filter(Boolean).join(', '))}`;

    return {
      id: orgId,
      name: providerNameVal,
      tagline: matchedProv?.tagline || matchedService?.providerAbout || 'Professional services and verified expert care',
      logoUrl: matchedProv?.logoUrl || matchedService?.providerLogo || '/logo.png',
      coverUrl: matchedProv?.coverUrl || matchedService?.providerCoverUrl || 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1200',
      rating: matchedProv?.rating || matchedService?.rating || 4.9,
      reviewsCount: matchedProv?.reviewsCount || matchedService?.reviewsCount || 140,
      zone: providerZoneVal,
      address: providerAddressVal,
      googleMapUrl: rawMapUrl,
      directionsHref,
      phone: matchedProv?.phone || matchedService?.providerPhone || '+91 94882 10101',
      email: matchedProv?.email || matchedService?.providerEmail || 'contact@provider.com',
      facilities: matchedProv?.facilities || matchedService?.providerFacilities || ['Verified Experts', 'Instant Booking', 'Card & UPI Accepted', 'Satisfaction Guarantee'],
      about: matchedProv?.about || matchedService?.providerAbout || 'Experienced certified specialists providing industry-standard service packages with transparent rates.',
      servicesCount: matchedProv?.servicesCount || modalProviderServices.length
    };
  }, [selectedProviderProfile, providers, services, modalProviderServices]);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#FAFAFA] text-[#111827] flex flex-col font-sans">
      {/* MAIN HEADER & ZONE SEARCH BAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex flex-col gap-2.5">
          {/* Top Row: Logo on Left + Profile Icon in Top-Right Corner (Desktop also shows Location, Bookings & Search inline) */}
          <div className="flex items-center justify-between gap-2 sm:gap-4 min-w-0">
            <Link href="/marketplace" className="flex items-center gap-2.5 min-w-0 shrink-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] text-[#C2410C] flex items-center justify-center font-black shrink-0">
                <Store className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-black text-[#111827] tracking-tight leading-tight truncate">
                  Nearlook<span className="text-[#C2410C]">Marketplace</span>
                </div>
                <div className="text-[9px] sm:text-[10px] font-bold text-[#6B7280] uppercase tracking-widest leading-none truncate">
                  Global Services & Booking
                </div>
              </div>
            </Link>

            {/* Desktop Location + My Bookings right next to it */}
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#F8F9FA] hover:bg-[#FFF7ED] rounded-xl text-xs font-bold text-[#111827] transition cursor-pointer border border-[#E5E7EB] hover:border-[#FED7AA]">
                <MapPin className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                <select
                  value={selectedZone}
                  onChange={(e) => setSelectedZone(e.target.value)}
                  aria-label="Select Zone"
                  className="bg-transparent outline-none cursor-pointer text-xs font-bold text-[#111827] truncate"
                >
                  {MARKETPLACE_ZONES.map(z => (
                    <option key={z.id} value={z.id} className="bg-white text-[#111827]">
                      {z.icon} {z.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={openMyBookingsModal}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F8F9FA] hover:bg-[#FFF7ED] text-[#4B5563] hover:text-[#C2410C] rounded-xl text-xs font-bold border border-[#E5E7EB] hover:border-[#FED7AA] transition cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-3.5 h-3.5 text-[#D97706]" />
                <span>My Bookings</span>
              </button>
            </div>

            {/* Desktop Search */}
            <form onSubmit={handleSearchSubmit} className="hidden md:block flex-1 max-w-md relative">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder='Search "bridal makeup", "ac service", "rentals"...'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#F8F9FA] border border-[#E5E7EB] focus:border-[#FED7AA] focus:bg-white focus:ring-2 focus:ring-[#FFF3E8] rounded-2xl pl-9 pr-20 py-2 text-xs font-semibold text-[#111827] placeholder:text-[#6B7280] outline-none transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => { setSearchQuery(''); fetchMarketplaceData(); }}
                    className="absolute right-16 p-1 text-[#6B7280] hover:text-[#111827]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  className="absolute right-1.5 px-3 py-1 bg-[#FFF3E8] hover:bg-[#FFEDD5] text-[#C2410C] border border-[#FED7AA] rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Top-Right Profile Icon & Menu (with Edit Profile + Logout inside) */}
            <div className="relative shrink-0">
              {currentCustomer ? (
                <>
                  <button
                    type="button"
                    onClick={() => setIsProfileMenuOpen(prev => !prev)}
                    className="flex items-center gap-1.5 p-0.5 sm:px-2 sm:py-1 rounded-full sm:rounded-xl hover:bg-[#F8F9FA] border border-transparent hover:border-[#E5E7EB] transition cursor-pointer"
                    title="Profile & Account Options"
                  >
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-[#FFF7ED] border border-[#FED7AA] flex items-center justify-center shrink-0 text-[#C2410C] font-black text-xs">
                      {currentCustomer.avatar ? (
                        <img src={currentCustomer.avatar} alt={currentCustomer.name} className="w-full h-full object-cover" />
                      ) : (
                        <span>{getCustomerInitial(currentCustomer.name)}</span>
                      )}
                    </div>
                    <div className="hidden lg:block text-left">
                      <div className="text-xs font-bold text-[#111827] leading-tight">{currentCustomer.name}</div>
                      <div className="text-[10px] text-[#C2410C] font-semibold leading-tight">Profile ▾</div>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] hidden sm:block md:hidden lg:hidden" />
                  </button>

                  {isProfileMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsProfileMenuOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-[#E5E7EB] shadow-lg py-2 z-50 animate-fadeIn">
                        <div className="px-3.5 py-2 border-b border-[#E5E7EB]">
                          <div className="text-xs font-bold text-[#111827] truncate">{currentCustomer.name}</div>
                          <div className="text-[10px] text-[#6B7280] truncate">{currentCustomer.phone || currentCustomer.email}</div>
                          <span className="inline-block mt-1 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA]">
                            Verified Customer
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            setProfileSaveMsg(null);
                            setIsEditProfileOpen(true);
                          }}
                          className="w-full px-3.5 py-2 text-left text-xs font-semibold text-[#4B5563] hover:bg-[#FFF7ED] hover:text-[#C2410C] flex items-center gap-2 transition cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#D97706]" />
                          <span>Edit Profile</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            openMyBookingsModal();
                          }}
                          className="w-full px-3.5 py-2 text-left text-xs font-semibold text-[#4B5563] hover:bg-[#F8F9FA] hover:text-[#111827] flex items-center gap-2 transition cursor-pointer"
                        >
                          <Calendar className="w-3.5 h-3.5 text-[#6B7280]" />
                          <span>My Bookings</span>
                        </button>
                        <div className="my-1 border-t border-[#E5E7EB]" />
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            logout();
                          }}
                          className="w-full px-3.5 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-[#FFF3E8] hover:bg-[#FFEDD5] text-[#C2410C] border border-[#FED7AA] rounded-xl text-[11px] sm:text-xs font-bold transition whitespace-nowrap"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Row 2: Location Dropdown + My Bookings Button right next to its right side */}
          <div className="flex md:hidden items-center justify-between gap-2 min-w-0">
            <div className="flex-1 min-w-0 flex items-center gap-1.5 px-2.5 py-1.5 bg-[#F8F9FA] hover:bg-[#FFF7ED] rounded-xl text-xs font-bold text-[#111827] transition cursor-pointer border border-[#E5E7EB]">
              <MapPin className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                aria-label="Select Zone"
                className="bg-transparent outline-none cursor-pointer text-[11px] font-bold text-[#111827] w-full truncate"
              >
                {MARKETPLACE_ZONES.map(z => (
                  <option key={z.id} value={z.id} className="bg-white text-[#111827]">
                    {z.icon} {z.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={openMyBookingsModal}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#F8F9FA] hover:bg-[#FFF7ED] text-[#4B5563] hover:text-[#C2410C] rounded-xl text-[11px] font-bold border border-[#E5E7EB] hover:border-[#FED7AA] transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Calendar className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
              <span>My Bookings</span>
            </button>
          </div>

          {/* Mobile Row 3: Search Bar */}
          <form onSubmit={handleSearchSubmit} className="md:hidden relative">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 pointer-events-none" />
              <input
                type="text"
                placeholder='Search services, products, providers...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#F8F9FA] border border-[#E5E7EB] focus:border-[#FED7AA] focus:bg-white focus:ring-2 focus:ring-[#FFF3E8] rounded-xl pl-8 pr-20 py-2 text-xs font-semibold text-[#111827] placeholder:text-[#6B7280] outline-none transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); fetchMarketplaceData(); }}
                  className="absolute right-16 p-1 text-[#6B7280] hover:text-[#111827]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-1 px-2.5 py-1 bg-[#FFF3E8] hover:bg-[#FFEDD5] text-[#C2410C] border border-[#FED7AA] rounded-lg text-[11px] font-bold transition cursor-pointer"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </header>

      {/* SERVICE CATEGORIES & SELECTED CATEGORY DRILL-DOWN */}
      <section className="border-b border-[#E5E7EB] bg-white py-3 sm:py-4 px-3 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-3">
          {selectedCategory === 'ALL' ? (
            <>
              {/* Domain Tabs + See All Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                  <button
                    onClick={() => { setSelectedDomain('ALL'); setSelectedCategory('ALL'); setSelectedSubcategory('ALL'); }}
                    className={`px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap ${selectedDomain === 'ALL'
                      ? 'bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA]'
                      : 'bg-[#F8F9FA] text-[#4B5563] hover:text-[#111827] hover:bg-gray-100 border border-[#E5E7EB]'
                      }`}
                  >
                    All Categories
                  </button>
                  <button
                    onClick={() => setSelectedDomain('SERVICES')}
                    className={`px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap ${selectedDomain === 'SERVICES'
                      ? 'bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA]'
                      : 'bg-[#F8F9FA] text-[#4B5563] hover:text-[#111827] hover:bg-gray-100 border border-[#E5E7EB]'
                      }`}
                  >
                    Services
                  </button>
                  <button
                    onClick={() => setSelectedDomain('SHOPS_PRODUCTS')}
                    className={`px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap ${selectedDomain === 'SHOPS_PRODUCTS'
                      ? 'bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA]'
                      : 'bg-[#F8F9FA] text-[#4B5563] hover:text-[#111827] hover:bg-gray-100 border border-[#E5E7EB]'
                      }`}
                  >
                    Shops &amp; Rentals
                  </button>
                </div>
              </div>

              {/* Minimalist 4-Col "Popular Services" Tile Grid (Matches Reference Hierarchy) */}
              {(() => {
                const domainCats = MARKETPLACE_CATEGORIES.filter(cat => selectedDomain === 'ALL' || cat.domain === selectedDomain);
                const visibleCats = showAllCategories || domainCats.length <= 8 ? domainCats : domainCats.slice(0, 7);
                const hasMoreTile = !showAllCategories && domainCats.length > 8;
                return (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs sm:text-sm font-black text-[#111827] tracking-tight">Popular Services</h2>
                      {domainCats.length > 8 && (
                        <button
                          type="button"
                          onClick={() => setShowAllCategories(prev => !prev)}
                          className="text-[11px] sm:text-xs font-bold text-[#C2410C] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <span>{showAllCategories ? 'Show less' : 'See all'}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 sm:gap-2.5">
                      {visibleCats.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat.id);
                            setSelectedSubcategory('ALL');
                            setSelectedProviderId('ALL');
                          }}
                          className="p-2 sm:p-2.5 rounded-2xl border bg-[#FAFAFA] hover:bg-[#FFF7ED]/70 border-[#E5E7EB] hover:border-[#FED7AA] transition-all cursor-pointer flex flex-col items-center justify-start gap-1.5 text-center min-w-0"
                        >
                          <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FFF7ED] border border-[#FED7AA]/70 flex items-center justify-center text-lg sm:text-xl shrink-0">
                            {cat.icon}
                          </span>
                          <span className="font-bold text-[10px] sm:text-[11px] text-[#111827] leading-tight line-clamp-2 w-full">
                            {cat.name}
                          </span>
                        </button>
                      ))}

                      {hasMoreTile && (
                        <button
                          type="button"
                          onClick={() => setShowAllCategories(true)}
                          className="p-2 sm:p-2.5 rounded-2xl border bg-[#FFF7ED] hover:bg-[#FFF3E8] border-[#FED7AA] transition-all cursor-pointer flex flex-col items-center justify-start gap-1.5 text-center min-w-0"
                        >
                          <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-[#FED7AA] flex items-center justify-center text-[#C2410C] shrink-0">
                            <LayoutGrid className="w-5 h-5" />
                          </span>
                          <span className="font-bold text-[10px] sm:text-[11px] text-[#C2410C] leading-tight line-clamp-2 w-full">
                            More Services
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('ALL');
                    setSelectedSubcategory('ALL');
                    setSelectedProviderId('ALL');
                  }}
                  className="px-2.5 py-1 rounded-xl bg-[#F8F9FA] hover:bg-[#FFF7ED] text-[#111827] text-[11px] sm:text-xs font-bold border border-[#E5E7EB] hover:border-[#FED7AA] transition cursor-pointer shrink-0"
                >
                  ← All Categories
                </button>
                {activeCategoryObj && (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-base sm:text-lg shrink-0">{activeCategoryObj.icon}</span>
                    <span className="font-bold text-xs sm:text-sm text-[#111827] truncate">{activeCategoryObj.name}</span>
                  </div>
                )}
              </div>
              <span className="text-[10px] sm:text-xs font-bold text-[#C2410C] bg-[#FFF7ED] px-2.5 py-0.5 rounded-full border border-[#FED7AA] shrink-0">
                {providers.length} Provider{providers.length === 1 ? '' : 's'} • {displayedServices.length} Offering{displayedServices.length === 1 ? '' : 's'}
              </span>
            </div>
          )}

          {/* Subcategories Pills Ribbon */}
          {activeCategoryObj && (
            <div className="pt-2 border-t border-[#E5E7EB]/80 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-[11px] font-semibold text-[#6B7280] shrink-0">Subcategories:</span>
              <button
                onClick={() => setSelectedSubcategory('ALL')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 transition cursor-pointer ${selectedSubcategory === 'ALL'
                  ? 'bg-[#FFF3E8] text-[#C2410C] border border-[#FED7AA]'
                  : 'bg-[#F8F9FA] text-[#4B5563] hover:bg-gray-100 border border-[#E5E7EB]'
                  }`}
              >
                All {activeCategoryObj.name}
              </button>
              {activeCategoryObj.subcategories.map(sub => (
                <button
                  key={sub.id}
                  onClick={() => {
                    setSelectedSubcategory(sub.name);
                    setActiveCatalogTab('PACKAGES');
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 flex items-center gap-1 transition cursor-pointer ${selectedSubcategory === sub.name
                    ? 'bg-[#FFF3E8] text-[#C2410C] border border-[#FED7AA]'
                    : 'bg-[#F8F9FA] text-[#4B5563] hover:bg-gray-100 border border-[#E5E7EB]'
                    }`}
                >
                  {sub.icon && <span>{sub.icon}</span>}
                  <span>{sub.name}</span>
                </button>
              ))}
            </div>
          )}
          {/* View Switcher Right Below Categories & Subcategories (Service Packages First) */}
          <div className="pt-2 border-t border-[#E5E7EB]/80 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setActiveCatalogTab('PACKAGES')}
              className={`py-2 px-1.5 sm:px-4 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition cursor-pointer border whitespace-nowrap ${activeCatalogTab === 'PACKAGES'
                ? 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]'
                : 'bg-[#F8F9FA] text-[#4B5563] border-[#E5E7EB] hover:bg-gray-100'
                }`}
            >
              <ShoppingBag className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${activeCatalogTab === 'PACKAGES' ? 'text-[#C2410C]' : 'text-[#D97706]'}`} />
              <span>Service Packages</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveCatalogTab('PROVIDERS')}
              className={`py-2 px-1.5 sm:px-4 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition cursor-pointer border whitespace-nowrap ${activeCatalogTab === 'PROVIDERS'
                ? 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]'
                : 'bg-[#F8F9FA] text-[#4B5563] border-[#E5E7EB] hover:bg-gray-100'
                }`}
            >
              <ShieldCheck className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${activeCatalogTab === 'PROVIDERS' ? 'text-[#C2410C]' : 'text-[#D97706]'}`} />
              <span>Service Providers</span>
            </button>
          </div>
        </div>
      </section>

      {/* 5. VERIFIED SERVICE PROVIDERS RIBBON */}
      {activeCatalogTab === 'PROVIDERS' && (
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 w-full flex-1">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div>
            <h2 className="text-sm sm:text-lg font-black text-[#111827] tracking-tight flex items-center gap-1.5 sm:gap-2">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#D97706] shrink-0" />
              <span>Verified Service Providers &amp; Studios in {selectedZone === 'ALL' ? 'All Zones' : selectedZone}</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-[#6B7280]">Tap any provider to view their profile and full service &amp; rental menu.</p>
          </div>
          {selectedProviderId !== 'ALL' && (
            <button
              onClick={() => setSelectedProviderId('ALL')}
              className="text-xs font-bold text-[#C2410C] hover:underline cursor-pointer"
            >
              Show All Providers
            </button>
          )}
        </div>

        {providers.length === 0 ? (
          <div className="py-12 text-center bg-white rounded-2xl border border-[#E5E7EB] p-6">
            <Building className="w-10 h-10 mx-auto text-[#6B7280]/50 mb-2" />
            <h3 className="font-bold text-sm text-[#111827]">No Matching Providers Found</h3>
            <p className="text-xs text-[#6B7280] mt-1">Try switching zone/category or check Service Packages.</p>
          </div>
        ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {providers.map(prov => {
            const isSelected = selectedProviderId === prov.id;
            return (
              <div
                key={prov.id}
                className={`p-2.5 sm:p-4 rounded-2xl border transition-all flex flex-col justify-between min-w-0 overflow-hidden shadow-[0_1px_2px_rgba(17,24,39,0.03)] hover:shadow-[0_6px_16px_rgba(17,24,39,0.06)] ${isSelected
                  ? 'bg-[#FFF7ED]/50 border-[#FED7AA] ring-1 ring-[#FED7AA]'
                  : 'bg-white border-[#E5E7EB] hover:border-[#FED7AA]'
                  }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl overflow-hidden bg-[#F8F9FA] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                      {prov.logoUrl ? (
                        <img src={prov.logoUrl} alt={prov.name} className="w-full h-full object-cover" />
                      ) : (
                        <Building className="w-4 h-4 sm:w-5 sm:h-5 text-[#6B7280]" />
                      )}
                    </div>
                    <span className="px-1.5 py-0.5 rounded-full text-[8px] sm:text-[10px] font-bold uppercase tracking-wider bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA] flex items-center gap-0.5 shrink-0">
                      <ShieldCheck className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#D97706]" />
                      <span>Verified</span>
                    </span>
                  </div>

                  <h3
                    onClick={() => openProviderProfile(prov)}
                    className="font-bold text-[11px] sm:text-xs text-[#111827] hover:text-[#C2410C] transition cursor-pointer line-clamp-1"
                  >
                    {prov.name}
                  </h3>
                  <p className="text-[10px] text-[#6B7280] mt-0.5 line-clamp-1">{prov.tagline || prov.businessType}</p>

                  <div className="flex items-center gap-1 mt-1.5 text-[10px] text-[#4B5563] min-w-0">
                    <MapPin className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#D97706] shrink-0" />
                    <span className="truncate">{prov.zone || prov.city}{prov.state ? `, ${prov.state}` : ''}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E5E7EB]/80 mt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs font-bold">
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                    <span className="text-[#111827] font-bold text-[11px] sm:text-xs">{prov.rating || 4.9}</span>
                    <span className="text-[#6B7280] text-[9px] sm:text-[10px]">({prov.reviewsCount || 40})</span>
                  </div>
                  <button
                    onClick={() => openProviderProfile(prov)}
                    className="w-full sm:w-auto py-1 px-2.5 rounded-lg bg-[#FFF7ED] hover:bg-[#FFF3E8] text-[10px] sm:text-[11px] font-bold text-[#C2410C] border border-[#FED7AA] transition cursor-pointer whitespace-nowrap text-center"
                  >
                    View Menu →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </section>
      )}

      {/* 6. MAIN SERVICE COMPARISON VIEW */}
      {activeCatalogTab === 'PACKAGES' && (() => {
        const isDefaultHomeView =
          !showAllServicesGrid &&
          selectedCategory === 'ALL' &&
          selectedSubcategory === 'ALL' &&
          !searchQuery.trim() &&
          selectedProviderId === 'ALL' &&
          serviceModeFilter === 'ALL' &&
          marketplaceItemTypeFilter === 'ALL' &&
          priceSort === 'NONE';

        const renderMinimalCatalogCard = (service: EnrichedService, isHorizontal: boolean) => {
          const isRental = service.itemType === 'RENTAL_PRODUCT';
          const effectivePrice = isRental
            ? (service.rentalRate ?? service.basePrice ?? 0)
            : (service.startingPriceAt || service.basePrice || 0);
          const discountPercent = !isRental && service.originalPrice && service.originalPrice > effectivePrice
            ? Math.round(((service.originalPrice - effectivePrice) / service.originalPrice) * 100)
            : null;
          const unitLabel = isRental
            ? formatRentalUnitLabel(service)
            : `${service.durationMinutes || 60} mins`;
          const totalStock = Math.max(1, Number(service.availableStock || 1));
          const remStock = service.remainingStockToday !== undefined ? service.remainingStockToday : totalStock;
          const cardPhoto = service.coverImage || service.imageUrl || service.providerCoverUrl || 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=800';
          const photosCount = service.galleryImages?.length || (service.imageUrl ? 1 : 0);

          return (
            <div
              key={service.id}
              className={`bg-white rounded-2xl border border-[#E5E7EB] hover:border-[#FED7AA] shadow-[0_1px_4px_rgba(17,24,39,0.04)] hover:shadow-[0_6px_16px_rgba(17,24,39,0.07)] transition-all overflow-hidden flex flex-col justify-between group ${
                isHorizontal ? 'w-[218px] sm:w-[250px] shrink-0 snap-start' : 'min-w-0'
              }`}
            >
              <div>
                {/* Full Natural Color Photo */}
                <div
                  onClick={() => (isRental ? openLightbox(service) : startBooking(service))}
                  className="relative h-28 sm:h-36 w-full bg-[#F8F9FA] overflow-hidden cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cardPhoto}
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  {isRental ? (
                    <span className="absolute top-2 left-2 px-2 py-0.5 bg-white/95 text-[#C2410C] border border-[#FED7AA] text-[9px] font-bold rounded-full shadow-2xs">
                      {remStock > 0 ? (totalStock > 1 ? `${remStock}/${totalStock} left` : 'Rent • Free') : 'Booked today'}
                    </span>
                  ) : discountPercent ? (
                    <span className="absolute top-2 left-2 px-2 py-0.5 bg-white/95 text-[#C2410C] border border-[#FED7AA] text-[9px] font-bold rounded-full shadow-2xs">
                      {discountPercent}% OFF
                    </span>
                  ) : null}
                  {isRental && photosCount > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openLightbox(service);
                      }}
                      className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-white/95 text-[#111827] border border-[#E5E7EB] text-[9px] font-mono font-bold rounded-md flex items-center gap-1 shadow-2xs cursor-pointer"
                    >
                      <Camera className="w-2.5 h-2.5 text-[#D97706]" />
                      <span>{photosCount}</span>
                    </button>
                  )}
                </div>

                {/* Minimalist Details */}
                <div className="p-2.5 sm:p-3 space-y-1.5 min-w-0">
                  <h3
                    onClick={() => (isRental ? openLightbox(service) : startBooking(service))}
                    className="font-bold text-xs sm:text-sm text-[#111827] group-hover:text-[#C2410C] transition truncate cursor-pointer"
                  >
                    {service.name}
                  </h3>

                  <div className="flex items-center gap-2 text-[10px] sm:text-[11px] text-[#4B5563] font-medium truncate">
                    <span className="inline-flex items-center gap-0.5 shrink-0">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <strong className="text-[#111827]">{service.rating || 4.9}</strong>
                      <span className="text-[#6B7280]">({service.reviewsCount || 40})</span>
                    </span>
                    <span className="text-[#E5E7EB]">•</span>
                    <span className="inline-flex items-center gap-0.5 truncate text-[#6B7280]">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span className="truncate">{unitLabel}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openProviderProfile(service)}
                    title="View Provider Profile & Complete Menu"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFF7ED] hover:bg-[#FFF3E8] border border-[#FED7AA]/80 text-[#C2410C] text-[10px] font-semibold max-w-full truncate cursor-pointer transition"
                  >
                    <ShieldCheck className="w-3 h-3 text-[#D97706] shrink-0" />
                    <span className="truncate">{service.providerName}</span>
                  </button>
                </div>
              </div>

              {/* Clean Price + Single Book Action */}
              <div className="px-2.5 pb-2.5 sm:px-3 sm:pb-3 pt-1 flex items-center justify-between gap-2 border-t border-[#E5E7EB]/60 mt-1">
                <div className="min-w-0 flex items-baseline gap-1">
                  <span className="text-sm sm:text-base font-black text-[#111827] truncate">
                    {service.providerCurrencySymbol || '₹'}{effectivePrice.toLocaleString()}
                  </span>
                  {!isRental && service.originalPrice && service.originalPrice > effectivePrice && (
                    <span className="text-[10px] text-[#6B7280] line-through font-medium truncate">
                      ₹{service.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {!isHorizontal && !isRental && (
                    <button
                      type="button"
                      onClick={() => openProviderProfile(service)}
                      className="hidden sm:inline-flex px-2 py-1.5 bg-white hover:bg-[#F8F9FA] text-[#4B5563] border border-[#E5E7EB] rounded-xl text-[11px] font-bold transition cursor-pointer"
                      title="View Provider Profile & Complete Menu"
                    >
                      Profile
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => (isRental ? startRentalBooking(service) : startBooking(service))}
                    className="px-3 py-1.5 bg-[#FFF3E8] hover:bg-[#FFEDD5] text-[#C2410C] border border-[#FED7AA] rounded-xl text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
                  >
                    {isRental ? 'Rent' : 'Book'}
                  </button>
                </div>
              </div>
            </div>
          );
        };

        const recommendedServices = displayedServices.filter(s => s.itemType !== 'RENTAL_PRODUCT');
        const rentalItems = displayedServices.filter(s => s.itemType === 'RENTAL_PRODUCT');

        return (
      <section id="marketplace-services-grid" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-5 pb-10 w-full flex-1 space-y-5">
        {loading ? (
          <div className="py-20 text-center text-[#6B7280]">
            <RefreshCw className="w-7 h-7 mx-auto animate-spin text-[#D97706] mb-2" />
            <p className="text-xs font-bold">Loading live catalogues from verified providers...</p>
          </div>
        ) : displayedServices.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-[#E5E7EB] p-8">
            <ShoppingBag className="w-10 h-10 mx-auto text-[#6B7280]/40 mb-2" />
            <h3 className="font-bold text-sm text-[#111827]">No Matching Services Found</h3>
            <p className="text-xs text-[#6B7280] mt-1 max-w-sm mx-auto">
              No services match your active filters. Try searching "bridal makeup", "ac service", or reset filters.
            </p>
            <button
              onClick={() => {
                setSelectedZone('ALL');
                setSelectedCategory('ALL');
                setSelectedSubcategory('ALL');
                setSearchQuery('');
                setSelectedProviderId('ALL');
                setShowAllServicesGrid(false);
              }}
              className="mt-4 px-4 py-2 bg-[#FFF3E8] hover:bg-[#FFEDD5] text-[#C2410C] border border-[#FED7AA] rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : isDefaultHomeView ? (
          <>
            {/* 1. RECOMMENDED FOR YOU — Horizontal Scroll Carousel */}
            {recommendedServices.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-base font-black text-[#111827] tracking-tight">
                    Recommended for you
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAllServicesGrid(true)}
                    className="text-xs font-bold text-[#C2410C] hover:underline inline-flex items-center gap-0.5 cursor-pointer shrink-0"
                  >
                    <span>View all</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 scrollbar-none">
                  {recommendedServices.slice(0, 10).map(srv => renderMinimalCatalogCard(srv, true))}
                </div>
              </div>
            )}

            {/* 2. RENTALS — Horizontal Scroll Carousel (if any rentals exist) */}
            {rentalItems.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-base font-black text-[#111827] tracking-tight">
                    Rentals &amp; Equipment
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setMarketplaceItemTypeFilter('RENTALS');
                      setShowAllServicesGrid(true);
                    }}
                    className="text-xs font-bold text-[#C2410C] hover:underline inline-flex items-center gap-0.5 cursor-pointer shrink-0"
                  >
                    <span>View all</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 scrollbar-none">
                  {rentalItems.slice(0, 10).map(srv => renderMinimalCatalogCard(srv, true))}
                </div>
              </div>
            )}

            {/* 3. TOP PROVIDERS — Horizontal Scroll Carousel */}
            {providers.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-base font-black text-[#111827] tracking-tight">
                    Verified Providers
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveCatalogTab('PROVIDERS')}
                    className="text-xs font-bold text-[#C2410C] hover:underline inline-flex items-center gap-0.5 cursor-pointer shrink-0"
                  >
                    <span>View all</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-2 scrollbar-none">
                  {providers.slice(0, 10).map(prov => (
                    <div
                      key={prov.id}
                      onClick={() => openProviderProfile(prov)}
                      className="w-[170px] sm:w-[205px] shrink-0 snap-start p-3 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#FED7AA] hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-9 h-9 rounded-xl overflow-hidden bg-[#F8F9FA] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                          {prov.logoUrl ? (
                            <img src={prov.logoUrl} alt={prov.name} className="w-full h-full object-cover" />
                          ) : (
                            <Building className="w-4 h-4 text-[#6B7280]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-xs text-[#111827] truncate">{prov.name}</h4>
                          <p className="text-[10px] text-[#6B7280] truncate">{prov.zone || prov.city}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-[#E5E7EB]/80">
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#111827]">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span>{prov.rating || 4.9}</span>
                        </span>
                        <span className="font-bold text-[#C2410C]">View Menu →</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. MINIMALIST TRUST HIGHLIGHTS STRIP */}
            <div className="grid grid-cols-4 gap-1.5 sm:gap-3 bg-white border border-[#E5E7EB] rounded-2xl p-2.5 sm:p-4 text-center">
              <div className="flex flex-col items-center gap-1 min-w-0">
                <ShieldCheck className="w-4 h-4 text-[#D97706] shrink-0" />
                <span className="text-[9px] sm:text-xs font-bold text-[#4B5563] leading-tight">Verified Pros</span>
              </div>
              <div className="flex flex-col items-center gap-1 min-w-0">
                <Tag className="w-4 h-4 text-[#D97706] shrink-0" />
                <span className="text-[9px] sm:text-xs font-bold text-[#4B5563] leading-tight">Clear Pricing</span>
              </div>
              <div className="flex flex-col items-center gap-1 min-w-0">
                <CalendarCheck2 className="w-4 h-4 text-[#D97706] shrink-0" />
                <span className="text-[9px] sm:text-xs font-bold text-[#4B5563] leading-tight">Instant Slots</span>
              </div>
              <div className="flex flex-col items-center gap-1 min-w-0">
                <MessageSquare className="w-4 h-4 text-[#D97706] shrink-0" />
                <span className="text-[9px] sm:text-xs font-bold text-[#4B5563] leading-tight">Direct Chat</span>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Expanded Filterable Grid View */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[#E5E7EB]">
              <div className="flex items-center justify-between sm:justify-start gap-2">
                <div className="flex items-center gap-2">
                  {showAllServicesGrid && selectedCategory === 'ALL' && !searchQuery.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowAllServicesGrid(false);
                        setMarketplaceItemTypeFilter('ALL');
                        setServiceModeFilter('ALL');
                        setPriceSort('NONE');
                      }}
                      className="px-2.5 py-1 rounded-xl bg-[#F8F9FA] hover:bg-[#FFF7ED] text-[#111827] border border-[#E5E7EB] hover:border-[#FED7AA] text-[11px] font-bold transition cursor-pointer"
                    >
                      ← Compact View
                    </button>
                  )}
                  <h2 className="text-sm sm:text-base font-black text-[#111827] tracking-tight">
                    Service Packages &amp; Rentals
                  </h2>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA] whitespace-nowrap">
                  {displayedServices.length} Results
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Offerings Type Filter */}
                <div className="flex items-center gap-1 bg-[#F8F9FA] p-1 rounded-xl border border-[#E5E7EB] text-[10px] sm:text-xs font-bold">
                  <button
                    onClick={() => setMarketplaceItemTypeFilter('ALL')}
                    className={`px-2 py-1 rounded-lg transition cursor-pointer whitespace-nowrap ${marketplaceItemTypeFilter === 'ALL' ? 'bg-white text-[#C2410C] border border-[#FED7AA]' : 'text-[#4B5563] hover:text-[#111827]'}`}
                  >
                    All Items
                  </button>
                  <button
                    onClick={() => setMarketplaceItemTypeFilter('SERVICES')}
                    className={`px-2 py-1 rounded-lg transition cursor-pointer whitespace-nowrap ${marketplaceItemTypeFilter === 'SERVICES' ? 'bg-white text-[#C2410C] border border-[#FED7AA]' : 'text-[#4B5563] hover:text-[#111827]'}`}
                  >
                    ✨ Services
                  </button>
                  <button
                    onClick={() => setMarketplaceItemTypeFilter('RENTALS')}
                    className={`px-2 py-1 rounded-lg transition cursor-pointer whitespace-nowrap ${marketplaceItemTypeFilter === 'RENTALS' ? 'bg-white text-[#C2410C] border border-[#FED7AA]' : 'text-[#4B5563] hover:text-[#111827]'}`}
                  >
                    🏷️ Rentals
                  </button>
                </div>

                {/* Service Mode Filter */}
                <div className="flex items-center gap-1 bg-[#F8F9FA] p-1 rounded-xl border border-[#E5E7EB] text-[10px] sm:text-xs font-bold">
                  <button
                    onClick={() => setServiceModeFilter('ALL')}
                    className={`px-2 py-1 rounded-lg transition cursor-pointer whitespace-nowrap ${serviceModeFilter === 'ALL' ? 'bg-white text-[#C2410C] border border-[#FED7AA]' : 'text-[#4B5563] hover:text-[#111827]'}`}
                  >
                    All Modes
                  </button>
                  <button
                    onClick={() => setServiceModeFilter('IN_STORE')}
                    className={`px-2 py-1 rounded-lg transition cursor-pointer whitespace-nowrap ${serviceModeFilter === 'IN_STORE' ? 'bg-white text-[#C2410C] border border-[#FED7AA]' : 'text-[#4B5563] hover:text-[#111827]'}`}
                  >
                    🏢 In-Office
                  </button>
                  <button
                    onClick={() => setServiceModeFilter('AT_HOME')}
                    className={`px-2 py-1 rounded-lg transition cursor-pointer whitespace-nowrap ${serviceModeFilter === 'AT_HOME' ? 'bg-white text-[#C2410C] border border-[#FED7AA]' : 'text-[#4B5563] hover:text-[#111827]'}`}
                  >
                    🏠 Doorstep
                  </button>
                </div>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#4B5563]">
                  <span>Sort:</span>
                  <select
                    value={priceSort}
                    onChange={(e) => setPriceSort(e.target.value as any)}
                    aria-label="Sort by price"
                    className="bg-white border border-[#E5E7EB] rounded-xl px-2 py-1 text-[11px] sm:text-xs font-bold text-[#111827] outline-none cursor-pointer"
                  >
                    <option value="NONE">Recommended</option>
                    <option value="LOW_TO_HIGH">Price: Low to High</option>
                    <option value="HIGH_TO_LOW">Price: High to Low</option>
                    <option value="TOP_RATED">Top Customer Rating</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
              {displayedServices.map((service) => renderMinimalCatalogCard(service, false))}
            </div>
          </>
        )}
      </section>
        );
      })()}

      {/* ========================================================================= */}
      {/* 7. PROVIDER PROFILE POP-UP MODAL                                          */}
      {/* BACKGROUND BLURRED + STATIONARY CLOSE BUTTON (DOES NOT MOVE ON SCROLL)    */}
      {/* ========================================================================= */}
      {selectedProviderProfile && modalProviderDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-md overflow-hidden animate-fadeIn">
          {/* STATIONARY CLOSE 'X' BUTTON (FIXED IN TOP RIGHT CORNER - NEVER SCROLLS) */}
          <button
            type="button"
            onClick={() => setSelectedProviderProfile(null)}
            className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[80] bg-slate-900/85 hover:bg-slate-950 text-white p-3 rounded-full backdrop-blur-xl border border-white/20 shadow-2xl transition duration-150 transform hover:scale-110 active:scale-95 cursor-pointer"
            aria-label="Close provider profile"
            title="Close (Esc)"
          >
            <X className="w-6 h-6 text-white" />
          </button>

          {/* Backdrop Click Dismiss */}
          <div
            onClick={() => setSelectedProviderProfile(null)}
            className="fixed inset-0 -z-10"
          />

          {/* Modal Content Dialog (Scrollable independently) */}
          <div className="relative w-full max-w-4xl max-h-[90vh] bg-white text-slate-900 border border-slate-200 rounded-3xl shadow-2xl overflow-y-auto flex flex-col">
            {/* Hero Cover Banner */}
            <div className="relative h-48 sm:h-64 w-full overflow-hidden bg-slate-900 shrink-0">
              <img
                src={modalProviderDetails.coverUrl}
                alt={modalProviderDetails.name}
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

              <div className="absolute bottom-4 left-4 sm:left-6 right-4 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-white border-2 border-white shadow-xl shrink-0">
                    <img
                      src={modalProviderDetails.logoUrl}
                      alt={modalProviderDetails.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-orange-500/20 text-orange-300 border border-orange-400/30 inline-flex items-center gap-1 mb-1 backdrop-blur-xs">
                      <ShieldCheck className="w-3 h-3 text-orange-400" />
                      Verified Service Provider
                    </span>
                    <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                      {modalProviderDetails.name}
                    </h2>
                    <p className="text-xs text-slate-200 font-medium">
                      {modalProviderDetails.tagline}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <div className="px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur-xs border border-white/50 text-slate-900 text-xs font-black flex items-center gap-1 shadow-sm">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                    <span>{modalProviderDetails.rating}</span>
                    <span className="text-slate-500 text-[10px]">({modalProviderDetails.reviewsCount}+ reviews)</span>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur-xs border border-white/50 text-orange-700 text-xs font-black flex items-center gap-1 shadow-sm">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{modalProviderDetails.zone}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Provider Details Bar */}
            <div className="bg-slate-50 border-b border-slate-200 p-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-orange-600" />
                  <span>Working Hours: <strong>09:00 AM - 08:00 PM</strong> (Mon - Sat)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-orange-600" />
                  <span>{modalProviderDetails.address}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-orange-600" />
                  <span>{modalProviderDetails.phone}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <a
                  href={`tel:${modalProviderDetails.phone}`}
                  className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 rounded-lg text-xs font-bold border border-slate-200 transition shadow-2xs"
                >
                  Call Now
                </a>
                <a
                  href={`https://wa.me/${modalProviderDetails.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-bold transition shadow-xs"
                >
                  WhatsApp
                </a>
                <a
                  href={modalProviderDetails.directionsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-xs flex items-center gap-1"
                  title="Open in Google Maps"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Direction</span>
                </a>
              </div>
            </div>

            {/* Facilities & Highlights */}
            <div className="p-4 sm:p-6 border-b border-slate-100 space-y-3">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">About this Provider</h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{modalProviderDetails.about}</p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Capabilities & Highlights</h4>
                <div className="flex flex-wrap items-center gap-1.5">
                  {modalProviderDetails.facilities.map((fac, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 text-orange-800 border border-slate-200 flex items-center gap-1"
                    >
                      <Check className="w-3 h-3 text-orange-600" />
                      {fac}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Catalogues & Services List */}
            {(() => {
              const modalServicesList = modalProviderServices.filter(s => s.itemType !== 'RENTAL_PRODUCT');
              const modalRentalsList = modalProviderServices.filter(s => s.itemType === 'RENTAL_PRODUCT');
              const hasRentals = modalRentalsList.length > 0;

              return (
                <div className="p-3 sm:p-6 flex-1">
                  {/* Storefront Tabs if Provider Offers Rental Products */}
                  {hasRentals ? (
                    <div className="flex items-center gap-1.5 sm:gap-2 border-b border-slate-200 pb-3 mb-3 sm:mb-4">
                      <button
                        type="button"
                        onClick={() => setProviderModalTab('SERVICES')}
                        className={`flex-1 sm:flex-none px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          providerModalTab === 'SERVICES'
                            ? 'bg-orange-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">Services ({modalServicesList.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setProviderModalTab('RENTALS')}
                        className={`flex-1 sm:flex-none px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          providerModalTab === 'RENTALS'
                            ? 'bg-purple-600 text-white shadow-xs'
                            : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                        }`}
                      >
                        <Package className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">Rentals ({modalRentalsList.length})</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 sm:mb-4">
                      <div>
                        <h3 className="text-sm sm:text-base font-black text-slate-950">
                          Full Service Catalogue & Packages ({modalServicesList.length})
                        </h3>
                        <p className="text-xs text-slate-500">Choose any package below to book your appointment slot directly.</p>
                      </div>
                    </div>
                  )}

                  {providerModalTab === 'RENTALS' ? (
                    /* Products for Rent View — Always 2 Columns */
                    modalRentalsList.length === 0 ? (
                      <div className="py-12 text-center text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
                        <Package className="w-8 h-8 mx-auto text-purple-300 mb-2" />
                        <p className="text-xs font-bold text-slate-600">No rental products available right now.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                        {modalRentalsList.map((product) => {
                          const rentalRate = product.rentalRate ?? product.basePrice ?? 0;
                          const unitLabel = formatRentalUnitLabel(product);
                          const totalStock = Math.max(1, Number(product.availableStock || 1));
                          const remStock = product.remainingStockToday !== undefined ? product.remainingStockToday : totalStock;
                          const photosCount = product.galleryImages?.length || (product.imageUrl ? 1 : 0);

                          return (
                            <div
                              key={product.id}
                              className="bg-white border border-purple-200/80 hover:border-purple-400 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group min-w-0"
                            >
                              <div className="min-w-0">
                                <div
                                  className="relative h-28 sm:h-44 bg-slate-100 cursor-pointer overflow-hidden"
                                  onClick={() => openLightbox(product)}
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={product.coverImage || product.imageUrl || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800'}
                                    alt={product.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                  />
                                  <div className="absolute top-2 left-2 px-1.5 py-0.5 bg-purple-700/90 backdrop-blur-xs text-white text-[9px] sm:text-[10px] font-black rounded-md uppercase tracking-wider flex items-center gap-1 shadow">
                                    <Package className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-purple-200" />
                                    <span>Rent</span>
                                  </div>
                                  {photosCount > 0 && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openLightbox(product);
                                      }}
                                      className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-black/75 hover:bg-black/90 backdrop-blur-xs text-white text-[9px] sm:text-[10px] font-mono font-bold rounded-md flex items-center gap-1 shadow cursor-pointer transition"
                                    >
                                      <Camera className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-purple-300" />
                                      <span>{photosCount}</span>
                                    </button>
                                  )}
                                </div>

                                <div className="p-2.5 sm:p-4 space-y-1.5 sm:space-y-2 min-w-0">
                                  <div className="flex items-center gap-1 flex-wrap">
                                    <span className="text-[9px] sm:text-[10px] font-bold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded truncate max-w-full">
                                      {product.category}
                                    </span>
                                    <span className={`text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                                      remStock > 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                                    }`}>
                                      {remStock > 0 ? `${remStock}/${totalStock} left` : `0/${totalStock} today`}
                                    </span>
                                    {product.sku && (
                                      <span className="text-[9px] sm:text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                                        #{product.sku}
                                      </span>
                                    )}
                                  </div>

                                  <h4
                                    onClick={() => openLightbox(product)}
                                    className="font-black text-xs sm:text-sm text-slate-900 group-hover:text-purple-700 transition cursor-pointer line-clamp-1 sm:line-clamp-2"
                                  >
                                    {product.name}
                                  </h4>

                                  <p className="text-[10px] sm:text-xs text-slate-500 line-clamp-2 leading-snug">
                                    {product.description || 'Premium rental product with high quality guarantee.'}
                                  </p>

                                  {product.termsAndCare && (
                                    <div className="hidden sm:flex p-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600 items-start gap-1">
                                      <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                                      <span className="line-clamp-2">{product.termsAndCare}</span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="p-2.5 sm:p-4 pt-2 sm:pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="text-[9px] sm:text-[10px] font-bold text-purple-700 uppercase">Rental Rate</div>
                                  <div className="text-sm sm:text-base font-black text-slate-950 font-mono truncate">
                                    {product.providerCurrencySymbol || '₹'}{rentalRate.toLocaleString()}{' '}
                                    <span className="text-[10px] sm:text-xs font-normal text-slate-500">{unitLabel}</span>
                                  </div>
                                  <span className="text-[9px] sm:text-[10px] text-slate-500 font-medium block truncate">
                                    {Number(product.securityDeposit || 0) > 0
                                      ? `Suggested deposit: ${product.providerCurrencySymbol || '₹'}${Number(product.securityDeposit).toLocaleString()}`
                                      : 'No deposit required'}
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => startRentalBooking(product)}
                                  className="w-full sm:w-auto px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition shadow-sm shadow-purple-600/20 cursor-pointer shrink-0"
                                >
                                  <CalendarRange className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                                  <span className="sm:hidden">Book</span>
                                  <span className="hidden sm:inline">Book Rental</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )
                  ) : (
                    /* Regular Services & Packages View — Always 2 Columns */
                    modalServicesList.length === 0 ? (
                      <div className="py-12 text-center text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
                        <Briefcase className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-xs font-bold text-slate-600">No services configured by this provider yet.</p>
                        <p className="text-[11px] text-slate-400 mt-1">This provider hasn&apos;t added any service packages to their catalog yet.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                        {modalServicesList.map((service) => {
                          const priceToCompare = service.startingPriceAt || service.basePrice;
                          const discount = service.originalPrice && service.originalPrice > priceToCompare
                            ? Math.round(((service.originalPrice - priceToCompare) / service.originalPrice) * 100)
                            : null;

                          return (
                            <div
                              key={service.id}
                              className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200 hover:border-orange-300 hover:shadow-xs transition-all flex flex-col justify-between gap-2.5 sm:gap-3 min-w-0"
                            >
                              <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-1">
                                  <span className="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 truncate max-w-[110px] sm:max-w-none">
                                    {service.category || 'Service'}
                                  </span>
                                  <span className="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-700 shrink-0">
                                    {service.durationMinutes || 60}m
                                  </span>
                                </div>
                                <h4 className="font-black text-xs sm:text-sm text-slate-950 line-clamp-2 leading-snug">
                                  {service.name}
                                </h4>
                                <p className="text-[10px] sm:text-xs text-slate-500 leading-snug line-clamp-2">
                                  {service.description}
                                </p>
                                {service.serviceDeliverables && service.serviceDeliverables.length > 0 && (
                                  <div className="hidden sm:flex flex-wrap items-center gap-1 pt-0.5">
                                    {service.serviceDeliverables.slice(0, 3).map((del, idx) => (
                                      <span key={idx} className="text-[10px] font-semibold text-orange-700">
                                        ✓ {del}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                                <div className="min-w-0">
                                  <span className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-400 block">Starting at</span>
                                  <div className="flex items-baseline gap-1 flex-wrap">
                                    <span className="text-sm sm:text-lg font-black text-slate-950 font-mono">
                                      {service.providerCurrencySymbol || '₹'}{(service.startingPriceAt || service.basePrice).toLocaleString()}
                                    </span>
                                    {service.originalPrice && service.originalPrice > (service.startingPriceAt || service.basePrice) && (
                                      <span className="text-[10px] sm:text-xs text-slate-400 line-through">
                                        ₹{service.originalPrice.toLocaleString()}
                                      </span>
                                    )}
                                  </div>
                                  {discount && (
                                    <span className="text-[9px] sm:text-[10px] font-bold text-orange-700 block">
                                      Save {discount}%
                                    </span>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedProviderProfile(null);
                                    startBooking(service);
                                  }}
                                  className="w-full sm:w-auto px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition shadow-sm shadow-orange-600/20 cursor-pointer shrink-0"
                                >
                                  <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                                  <span className="sm:hidden">Book</span>
                                  <span className="hidden sm:inline">Book Package</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. E-COMMERCE SERVICE BOOKING DRAWER (WITH CONFLICT GUARD)                */}
      {/* ========================================================================= */}
      {activeBookingService && (
        <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
          {/* Backdrop */}
          <div
            onClick={() => setActiveBookingService(null)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
            <div className="w-screen max-w-xl bg-white shadow-2xl flex flex-col text-slate-900 overflow-hidden border-l border-slate-200">
              {/* Drawer Header */}
              <div className="p-5 bg-gradient-to-r from-orange-600 to-amber-600 text-white flex items-center justify-between shadow-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-200" />
                    <h3 className="text-base font-black">Book Service Appointment</h3>
                  </div>
                  <p className="text-xs text-orange-100 mt-0.5">
                    {activeBookingService.name} • {activeBookingService.providerName}
                  </p>
                </div>
                <button
                  onClick={() => setActiveBookingService(null)}
                  className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Step Navigator (4 Steps) */}
              <div className="bg-slate-50 px-6 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-500">
                <span className={bookingStep === 'SLOT_SELECTION' ? 'text-orange-700 font-black' : ''}>
                  1. Pick Slot
                </span>
                <ChevronRight className="w-3 h-3 text-slate-400" />
                <span className={bookingStep === 'CUSTOMER_DETAILS' ? 'text-orange-700 font-black' : ''}>
                  2. Your Details
                </span>
                <ChevronRight className="w-3 h-3 text-slate-400" />
                <span className={bookingStep === 'PAYMENT' ? 'text-orange-700 font-black' : ''}>
                  3. Payment
                </span>
                <ChevronRight className="w-3 h-3 text-slate-400" />
                <span className={bookingStep === 'CONFIRMATION' ? 'text-orange-700 font-black' : ''}>
                  4. Confirmation
                </span>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {/* Error Banner */}
                {bookingError && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2 animate-fadeIn">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{bookingError}</span>
                  </div>
                )}

                {/* Service Price & Duration Summary Bar */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Service Selected</div>
                    <div className="font-black text-xs text-slate-900">{activeBookingService.name}</div>
                    <div className="text-[11px] text-slate-500">{activeBookingService.durationMinutes || 60} mins consultation</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Base Price</div>
                    <div className="text-base font-black text-orange-600">
                      {activeBookingService.providerCurrencySymbol || '₹'}{activeBookingService.basePrice.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* STEP 1: REAL-TIME SLOT SELECTION & DOUBLE-BOOKING CONFLICT GUARD */}
                {bookingStep === 'SLOT_SELECTION' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-black text-slate-900 mb-1.5">
                        Select Appointment Date
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDateChange(new Date().toISOString().split('T')[0])}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${bookingDate === new Date().toISOString().split('T')[0]
                            ? 'bg-orange-600 text-white border-orange-600'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                        >
                          Today
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const tmrw = new Date();
                            tmrw.setDate(tmrw.getDate() + 1);
                            handleDateChange(tmrw.toISOString().split('T')[0]);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${bookingDate === new Date(Date.now() + 86400000).toISOString().split('T')[0]
                            ? 'bg-orange-600 text-white border-orange-600'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                        >
                          Tomorrow
                        </button>
                        <input
                          type="date"
                          value={bookingDate}
                          onChange={(e) => e.target.value && handleDateChange(e.target.value)}
                          aria-label="Pick date"
                          className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Slot Availability Matrix */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-black text-slate-900">
                          Available Time Slots ({bookingDate})
                        </label>
                        <span className="text-[10px] font-bold text-slate-400">
                          {slotSchedule?.availableSlotsCount ?? slotSchedule?.availableSlots ?? 0} Free Slots
                        </span>
                      </div>

                      {slotsLoading ? (
                        <div className="py-12 text-center text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
                          <RefreshCw className="w-6 h-6 mx-auto animate-spin text-orange-600 mb-2" />
                          <p className="text-xs font-bold">Scanning provider calendar for free slots...</p>
                        </div>
                      ) : !slotSchedule || slotSchedule.slots.length === 0 ? (
                        <div className="py-10 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs font-medium">
                          No open slots for this date. Provider may be fully booked or closed.
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {slotSchedule.slots.map(slot => {
                            const isFree = slot.status === 'FREE';
                            const isSelected = selectedSlot?.slotId === slot.slotId;

                            return (
                              <button
                                key={slot.slotId || slot.id}
                                disabled={!isFree}
                                onClick={() => setSelectedSlot(slot)}
                                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${!isFree
                                  ? 'bg-rose-50/50 border-rose-200 text-rose-400 cursor-not-allowed opacity-70'
                                  : isSelected
                                    ? 'bg-orange-600 text-white border-orange-600 shadow-md ring-2 ring-orange-500/30'
                                    : 'bg-white border-slate-200 hover:border-orange-400 text-slate-800'
                                  }`}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="text-xs font-black">
                                    {slot.startTime} - {slot.endTime}
                                  </div>
                                  <span className={`w-2 h-2 rounded-full ${isFree ? (isSelected ? 'bg-white' : 'bg-orange-500') : 'bg-rose-400'}`}></span>
                                </div>
                                <div className={`text-[10px] font-bold mt-1 ${isSelected ? 'text-orange-100' : isFree ? 'text-orange-700' : 'text-rose-500'}`}>
                                  {isFree ? 'AVAILABLE' : 'BOOKED'}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Prominent Double-Booking Conflict Alert Box */}
                    {doubleBookingConflict && (
                      <div className="p-4 bg-amber-50 border-2 border-amber-400 rounded-2xl space-y-2 animate-fadeIn text-amber-950 shadow-sm">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                          <span className="text-xs font-black text-amber-900">
                            ⚠️ Double-Booking Conflict Alert
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-800 leading-snug">
                          You already have an active appointment scheduled on <strong>{bookingDate}</strong> from <strong>{doubleBookingConflict.startTime} to {doubleBookingConflict.endTime}</strong>:
                        </p>
                        <div className="p-2.5 bg-white rounded-xl border border-amber-300 text-xs space-y-0.5">
                          <div className="font-bold text-slate-900">{doubleBookingConflict.title || doubleBookingConflict.serviceName}</div>
                          <div className="text-[10px] text-slate-500">Provider: {doubleBookingConflict.providerName}</div>
                          <div className="text-[10px] text-amber-700 font-mono">Ref: {doubleBookingConflict.bookingReference}</div>
                        </div>
                        <p className="text-[10px] text-amber-900 font-bold">
                          Please select an alternate time slot or different date to avoid overlapping appointments.
                        </p>
                      </div>
                    )}

                    {/* Next step button */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div className="text-xs font-medium text-slate-500">
                        {selectedSlot ? (
                          <span className={doubleBookingConflict ? 'text-amber-700 font-bold' : 'text-orange-700 font-bold'}>
                            Selected: {bookingDate} at {selectedSlot.startTime}
                          </span>
                        ) : (
                          'Please select a free slot to proceed'
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={!selectedSlot || !!doubleBookingConflict}
                        onClick={() => setBookingStep('CUSTOMER_DETAILS')}
                        className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${selectedSlot && !doubleBookingConflict
                          ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-md shadow-orange-600/20'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                          }`}
                      >
                        <span>Next: Customer Info</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: CUSTOMER DETAILS FORM */}
                {bookingStep === 'CUSTOMER_DETAILS' && (
                  <div className="space-y-4">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 flex items-center justify-between">
                      <span>Appointment: <strong>{bookingDate}</strong> at <strong>{selectedSlot?.startTime}</strong></span>
                      <button
                        onClick={() => setBookingStep('SLOT_SELECTION')}
                        className="text-orange-700 underline font-bold"
                      >
                        Change
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name *</label>
                        <input
                          type="text"
                          required
                          value={customerForm.name}
                          onChange={(e) => setCustomerForm(p => ({ ...p, name: e.target.value }))}
                          placeholder="e.g. Arun Kumar"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none focus:border-orange-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number (For WhatsApp Updates) *</label>
                        <input
                          type="tel"
                          required
                          value={customerForm.phone}
                          onChange={(e) => setCustomerForm(p => ({ ...p, phone: e.target.value }))}
                          placeholder="+91 98765 43210"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none focus:border-orange-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Email Address (Optional)</label>
                        <input
                          type="email"
                          value={customerForm.email}
                          onChange={(e) => setCustomerForm(p => ({ ...p, email: e.target.value }))}
                          placeholder="arun@example.com"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none focus:border-orange-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Service Address / Location</label>
                        <input
                          type="text"
                          value={customerForm.address}
                          onChange={(e) => setCustomerForm(p => ({ ...p, address: e.target.value }))}
                          placeholder="House/Office No, Street, Landmark, Town"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none focus:border-orange-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Special Notes / Requirements</label>
                        <textarea
                          rows={2}
                          value={customerForm.notes}
                          onChange={(e) => setCustomerForm(p => ({ ...p, notes: e.target.value }))}
                          placeholder="e.g. Specific requirements, tech stack details, appointment notes..."
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none focus:border-orange-500"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setBookingStep('SLOT_SELECTION')}
                        className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!customerForm.name || !customerForm.phone) {
                            setBookingError('Please enter your name and phone number.');
                            return;
                          }
                          setBookingError(null);
                          setBookingStep('PAYMENT');
                        }}
                        className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                      >
                        <span>Next: Payment Mode</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: PAYMENT METHOD */}
                {bookingStep === 'PAYMENT' && (
                  <div className="space-y-4">
                    <label className="block text-xs font-black text-slate-900">Select Preferred Payment Mode</label>
                    <div className="space-y-2.5">
                      <div
                        onClick={() => setCustomerForm(p => ({ ...p, paymentMode: 'PAY_AT_SERVICE' }))}
                        className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between ${customerForm.paymentMode === 'PAY_AT_SERVICE'
                          ? 'bg-orange-50/70 border-orange-500 shadow-sm ring-2 ring-orange-500/20'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-orange-100 flex items-center justify-center text-orange-800 font-bold">
                            💵
                          </div>
                          <div>
                            <div className="text-xs font-black text-slate-900">Pay at Service / After Milestone</div>
                            <div className="text-[11px] text-slate-500">Cash, UPI QR, or Card directly to provider upon completion</div>
                          </div>
                        </div>
                        <input
                          type="radio"
                          name="paymentMode"
                          checked={customerForm.paymentMode === 'PAY_AT_SERVICE'}
                          onChange={() => { }}
                          className="text-orange-600"
                        />
                      </div>

                      <div
                        onClick={() => setCustomerForm(p => ({ ...p, paymentMode: 'ONLINE_UPI' }))}
                        className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between ${customerForm.paymentMode === 'ONLINE_UPI'
                          ? 'bg-orange-50/70 border-orange-500 shadow-sm ring-2 ring-orange-500/20'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800 font-bold">
                            ⚡
                          </div>
                          <div>
                            <div className="text-xs font-black text-slate-900">Instant UPI / NetBanking Advance</div>
                            <div className="text-[11px] text-slate-500">Google Pay, PhonePe, Paytm, BHIM with zero extra fees</div>
                          </div>
                        </div>
                        <input
                          type="radio"
                          name="paymentMode"
                          checked={customerForm.paymentMode === 'ONLINE_UPI'}
                          onChange={() => { }}
                          className="text-orange-600"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setBookingStep('CUSTOMER_DETAILS')}
                        className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        disabled={bookingSubmitting}
                        onClick={handleConfirmBooking}
                        className="px-6 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-orange-600/20 transition cursor-pointer disabled:opacity-50"
                      >
                        {bookingSubmitting ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Confirming Slot...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Request Appointment</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4: CONFIRMATION SUCCESS */}
                {bookingStep === 'CONFIRMATION' && confirmedBooking && (
                  <div className="py-8 text-center space-y-4 animate-fadeIn">
                    <div className="w-16 h-16 rounded-full bg-orange-100 border-2 border-orange-500 flex items-center justify-center mx-auto text-orange-600 shadow-md shadow-orange-500/20">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>

                    <div>
                      <h3 className="text-lg font-black text-slate-900">Appointment Requested Successfully!</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Your appointment has been sent to the provider. It is currently in <strong>Pending Confirmation</strong> status awaiting provider acceptance.
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-2 max-w-sm mx-auto">
                      <div className="flex justify-between pb-1 border-b border-slate-200">
                        <span className="text-slate-500">Booking Ref:</span>
                        <strong className="text-orange-700 font-mono font-bold">{confirmedBooking.bookingReference}</strong>
                      </div>
                      <div className="flex justify-between pb-1 border-b border-slate-200">
                        <span className="text-slate-500">Status:</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-800 border border-amber-300">
                          Pending Confirmation
                        </span>
                      </div>
                      <div className="flex justify-between pb-1 border-b border-slate-200">
                        <span className="text-slate-500">Date & Slot:</span>
                        <strong className="text-slate-900">{bookingDate} ({selectedSlot?.startTime} - {selectedSlot?.endTime})</strong>
                      </div>
                      <div className="flex justify-between pb-1 border-b border-slate-200">
                        <span className="text-slate-500">Provider:</span>
                        <strong className="text-slate-900">{confirmedBooking.providerName || activeBookingService.providerName}</strong>
                      </div>
                      <div className="flex justify-between pb-1 border-b border-slate-200">
                        <span className="text-slate-500">Customer:</span>
                        <strong className="text-slate-900">{customerForm.name} ({customerForm.phone})</strong>
                      </div>
                      <div className="flex justify-between pt-1">
                        <span className="text-slate-500 font-bold">Total Amount:</span>
                        <strong className="text-slate-950 font-black text-sm">₹{activeBookingService.basePrice.toLocaleString()}</strong>
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={openMyBookingsModal}
                        className="px-4 py-2 border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-bold text-slate-700 transition cursor-pointer"
                      >
                        View in My Bookings
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveBookingService(null)}
                        className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                      >
                        Done & Explore More
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. CUSTOMER "MY SERVICE BOOKINGS" SLIDE-OVER DRAWER                       */}
      {/* ========================================================================= */}
      {isMyBookingsOpen && (() => {
        const upcomingBookings = myBookings.filter(b => b.status !== 'COMPLETED' && b.status !== 'CANCELLED');
        const completedBookings = myBookings.filter(b => b.status === 'COMPLETED');
        const cancelledBookings = myBookings.filter(b => b.status === 'CANCELLED');
        const filteredBookings = bookingFilterTab === 'UPCOMING'
          ? upcomingBookings
          : bookingFilterTab === 'COMPLETED'
            ? completedBookings
            : cancelledBookings;

        const upcomingRentals = myRentalBookings.filter(r => r.status === 'PENDING_APPROVAL' || r.status === 'RESERVED' || r.status === 'PICKED_UP');
        const completedRentals = myRentalBookings.filter(r => r.status === 'RETURNED');
        const cancelledRentals = myRentalBookings.filter(r => r.status === 'CANCELLED');
        const filteredRentals = bookingFilterTab === 'UPCOMING'
          ? upcomingRentals
          : bookingFilterTab === 'COMPLETED'
            ? completedRentals
            : cancelledRentals;
        const totalUpcomingCount = upcomingBookings.length + upcomingRentals.length;
        const totalCompletedCount = completedBookings.length + completedRentals.length;
        const totalCancelledCount = cancelledBookings.length + cancelledRentals.length;
        const rentalStatusBadge = (s?: string) => {
          if (s === 'PENDING_APPROVAL') return { label: 'Pending Approval', cls: 'bg-[#FFF7ED] text-[#D97706] border-[#FED7AA]' };
          if (s === 'RESERVED') return { label: 'Confirmed', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
          if (s === 'PICKED_UP') return { label: 'Out on Rent', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
          if (s === 'RETURNED') return { label: 'Returned', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
          if (s === 'CANCELLED') return { label: 'Rejected / Cancelled', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
          return { label: s || 'Pending', cls: 'bg-slate-50 text-slate-600 border-slate-200' };
        };

        const statusStyleMap = (status?: string) => {
          const s = (status || '').toUpperCase();
          if (s === 'CONFIRMED') return { label: 'Confirmed', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
          if (s === 'PENDING_CONFIRMATION' || s === 'PENDING') return { label: 'Pending', cls: 'bg-[#FFF7ED] text-[#D97706] border-[#FED7AA]' };
          if (s === 'COMPLETED') return { label: 'Completed', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
          if (s === 'CANCELLED') return { label: 'Cancelled', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
          if (s === 'RESCHEDULED') return { label: 'Rescheduled', cls: 'bg-sky-50 text-sky-700 border-sky-200' };
          return { label: status ? status.replace(/_/g, ' ') : 'Scheduled', cls: 'bg-[#F8F9FA] text-[#4B5563] border-[#E5E7EB]' };
        };

        return (
          <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop Blur Overlay */}
            <div
              onClick={() => setIsMyBookingsOpen(false)}
              className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity duration-300 animate-fadeIn"
            />

            {/* Right Slide-Over Panel (Full-width on mobile, max-w-[440px] on desktop) */}
            <div className="fixed inset-0 sm:inset-y-0 sm:left-auto sm:right-0 w-full sm:max-w-[440px] flex pointer-events-none">
              <div className="pointer-events-auto w-full h-full bg-white shadow-2xl border-l border-[#E5E7EB] flex flex-col text-[#111827] overflow-hidden animate-slideInRight">
                {/* Sticky Brand Header + Filter Tabs */}
                <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB] px-4 py-3.5 sm:px-5 sm:py-4 space-y-3 shrink-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] text-[#C2410C] flex items-center justify-center shrink-0 mt-0.5">
                        <CalendarCheck2 className="w-4.5 h-4.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm sm:text-base font-black text-[#111827] tracking-tight">My Service Bookings</h3>
                          <span className="px-2 py-0.5 rounded-full bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA] text-[10px] font-bold shrink-0">
                            {totalUpcomingCount} {totalUpcomingCount === 1 ? 'Active' : 'Upcoming'}
                          </span>
                        </div>
                        <p className="text-[11px] sm:text-xs text-[#6B7280] mt-0.5 leading-snug">
                          Manage, reschedule, or chat with your service providers.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsMyBookingsOpen(false)}
                      aria-label="Close bookings drawer"
                      className="w-8 h-8 rounded-full bg-[#F8F9FA] hover:bg-gray-200 border border-[#E5E7EB] text-[#4B5563] hover:text-[#111827] flex items-center justify-center transition cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Segmented Pill Filter Tabs */}
                  <div className="grid grid-cols-3 gap-1 bg-[#F8F9FA] p-1 rounded-xl border border-[#E5E7EB]">
                    {[
                      { id: 'UPCOMING' as const, label: 'Upcoming', count: totalUpcomingCount },
                      { id: 'COMPLETED' as const, label: 'Completed', count: totalCompletedCount },
                      { id: 'CANCELLED' as const, label: 'Cancelled', count: totalCancelledCount }
                    ].map(tab => {
                      const active = bookingFilterTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setBookingFilterTab(tab.id)}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer truncate ${
                            active
                              ? 'bg-white text-[#C2410C] shadow-[0_1px_2px_rgba(17,24,39,0.04)] border border-[#FED7AA]'
                              : 'text-[#4B5563] hover:text-[#111827]'
                          }`}
                        >
                          <span>{tab.label}</span>
                          {tab.count > 0 && (
                            <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-bold ${active ? 'bg-[#FFF3E8] text-[#C2410C]' : 'bg-gray-200/80 text-[#4B5563]'}`}>
                              {tab.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Drawer Body */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#FAFAFA] space-y-3">
                  {loadingBookings ? (
                    <div className="py-16 text-center text-[#6B7280]">
                      <RefreshCw className="w-6 h-6 mx-auto animate-spin text-[#D97706] mb-2.5" />
                      <p className="text-xs font-bold text-[#4B5563]">Loading your bookings...</p>
                    </div>
                  ) : filteredBookings.length === 0 && filteredRentals.length === 0 ? (
                    <div className="py-10 px-4 text-center flex flex-col items-center justify-center bg-white rounded-2xl border border-[#E5E7EB]">
                      <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#FFF7ED] via-[#FFF3E8] to-white border border-[#FED7AA] flex items-center justify-center mb-4">
                        <Calendar className="w-7 h-7 text-[#C2410C]" />
                        <span className="absolute -top-0.5 -right-0.5 w-6 h-6 rounded-full bg-white border border-[#FED7AA] flex items-center justify-center">
                          <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                        </span>
                      </div>

                      <h4 className="font-bold text-sm sm:text-base text-[#111827]">
                        {bookingFilterTab === 'UPCOMING'
                          ? 'No bookings yet'
                          : bookingFilterTab === 'COMPLETED'
                            ? 'No completed bookings yet'
                            : 'No cancelled bookings'}
                      </h4>
                      <p className="text-xs text-[#6B7280] max-w-[260px] mt-1.5 leading-relaxed">
                        Book your first doorstep or in-office service and track everything right here.
                      </p>

                      <button
                        type="button"
                        onClick={() => navigateFromBookingsToCatalog('ALL', 'ALL')}
                        className="mt-5 px-5 py-2.5 bg-[#FFF3E8] hover:bg-[#FFEDD5] text-[#C2410C] border border-[#FED7AA] font-bold text-xs rounded-xl inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <span>Explore Services</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {/* Quick-Pick Service Chips */}
                      <div className="mt-5 pt-4 border-t border-[#E5E7EB] w-full">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-2">
                          Quick Categories
                        </span>
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => navigateFromBookingsToCatalog('ELECTRONICS_APPLIANCE', 'ALL')}
                            className="px-3 py-1 rounded-full bg-[#F8F9FA] hover:bg-[#FFF7ED] border border-[#E5E7EB] hover:border-[#FED7AA] text-[11px] font-semibold text-[#4B5563] hover:text-[#C2410C] transition cursor-pointer"
                          >
                            Home Repair
                          </button>
                          <button
                            type="button"
                            onClick={() => navigateFromBookingsToCatalog('SALON_SPA', 'ALL')}
                            className="px-3 py-1 rounded-full bg-[#F8F9FA] hover:bg-[#FFF7ED] border border-[#E5E7EB] hover:border-[#FED7AA] text-[11px] font-semibold text-[#4B5563] hover:text-[#C2410C] transition cursor-pointer"
                          >
                            Salon &amp; Spa
                          </button>
                          <button
                            type="button"
                            onClick={() => navigateFromBookingsToCatalog('SALON_SPA', 'Bridal & Groom Makeup')}
                            className="px-3 py-1 rounded-full bg-[#F8F9FA] hover:bg-[#FFF7ED] border border-[#E5E7EB] hover:border-[#FED7AA] text-[11px] font-semibold text-[#4B5563] hover:text-[#C2410C] transition cursor-pointer"
                          >
                            Bridal
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                    {filteredRentals.map((r: any) => {
                      const rBadge = rentalStatusBadge(r.status);
                      return (
                        <div key={`rnt-${r.id}`} className="p-3.5 sm:p-4 rounded-2xl border border-purple-200 bg-white space-y-2.5 shadow-[0_1px_4px_rgba(17,24,39,0.04)]">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-[9px] font-black uppercase text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">
                                Rental • {r.quantity} pc{r.quantity > 1 ? 's' : ''}
                              </span>
                              <h4 className="font-bold text-xs sm:text-sm text-[#111827] mt-1 truncate">{r.productTitle}</h4>
                              <p className="text-[11px] text-[#6B7280] font-medium truncate">{r.providerName}</p>
                            </div>
                            <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${rBadge.cls}`}>
                              {rBadge.label}
                            </span>
                          </div>
                          <div className="bg-[#F8F9FA] border border-[#E5E7EB] rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1 font-semibold text-[#4B5563]">
                              <Calendar className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                              <span className="font-mono">{r.pickupDate} → {r.returnDate}</span>
                            </span>
                            <span className="font-mono font-black text-[#111827]">
                              ₹{Number(r.rentalAmount || 0).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-[#6B7280]">
                            <span>Refundable Deposit: <strong className="font-mono text-[#111827]">₹{Number(r.securityDeposit || 0).toLocaleString('en-IN')}</strong></span>
                            {r.status === 'PENDING_APPROVAL' && (
                              <span className="text-[#D97706] font-bold">Awaiting provider acceptance</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {filteredBookings.map((bkg) => {
                      const statusMeta = statusStyleMap(bkg.status);
                      const matchedProvider = providers.find(p => p.id === bkg.organizationId);
                      const providerInitial = (bkg.providerName || bkg.title || 'S').trim().charAt(0).toUpperCase();
                      const locUpper = (bkg.locationType || '').toUpperCase();
                      const isDoorstep = locUpper === 'DOORSTEP' || locUpper === 'AT_HOME' || (!locUpper.includes('OFFICE') && !locUpper.includes('STORE') && Boolean(bkg.address));
                      const isActionable = bkg.status !== 'CANCELLED' && bkg.status !== 'COMPLETED';

                      return (
                        <div
                          key={bkg.id}
                          onClick={() => setSelectedBookingDetail(bkg)}
                          className="p-3.5 sm:p-4 rounded-2xl border border-[#E5E7EB] bg-white hover:border-[#FED7AA] hover:shadow-[0_4px_12px_rgba(17,24,39,0.06)] transition-all cursor-pointer space-y-3"
                        >
                          {/* Top Row: Provider Avatar, Service Name & Status Pill */}
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#FFF7ED] border border-[#FED7AA] flex items-center justify-center shrink-0">
                                {matchedProvider?.logoUrl ? (
                                  <img
                                    src={matchedProvider.logoUrl}
                                    alt={bkg.providerName || 'Provider'}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="text-xs font-bold text-[#C2410C]">{providerInitial}</span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <h4 className="font-bold text-xs sm:text-sm text-[#111827] truncate">
                                  {bkg.title || bkg.serviceName}
                                </h4>
                                <p className="text-[11px] text-[#6B7280] font-medium truncate">
                                  {bkg.providerName || 'Verified Provider'}
                                </p>
                              </div>
                            </div>

                            <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusMeta.cls}`}>
                              {statusMeta.label}
                            </span>
                          </div>

                          {/* Middle Row: Date, Time Slot, Mode Badge & Price */}
                          <div className="bg-[#F8F9FA] border border-[#E5E7EB] rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#4B5563] font-semibold min-w-0">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                                <span>{bkg.date}</span>
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                                <span>{bkg.startTime} - {bkg.endTime}</span>
                              </span>
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${isDoorstep
                                ? 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]'
                                : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                                }`}>
                                {isDoorstep ? <Home className="w-3 h-3 shrink-0" /> : <Building className="w-3 h-3 shrink-0" />}
                                <span>{isDoorstep ? 'Doorstep' : 'In-Office'}</span>
                              </span>
                            </div>

                            <div className="font-mono font-black text-xs sm:text-sm text-[#111827] shrink-0 ml-auto">
                              {bkg.bookingPrice ? `₹${bkg.bookingPrice.toLocaleString()}` : 'Free'}
                            </div>
                          </div>

                          {/* Bottom Action Row */}
                          <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between gap-1.5">
                            {isActionable ? (
                              <>
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedBookingDetail(bkg);
                                      startRescheduleFlow(bkg);
                                    }}
                                    className="px-2.5 py-1.5 bg-[#FFF7ED] hover:bg-[#FFF3E8] text-[#C2410C] border border-[#FED7AA] rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer"
                                  >
                                    <CalendarCheck2 className="w-3 h-3 shrink-0" />
                                    <span>Reschedule</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedBookingDetail(bkg);
                                    }}
                                    className="px-2.5 py-1.5 bg-[#F8F9FA] hover:bg-gray-100 text-[#4B5563] border border-[#E5E7EB] rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer"
                                  >
                                    <MessageSquare className="w-3 h-3 shrink-0" />
                                    <span>Chat</span>
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBookingDetail(bkg);
                                    setCancelReasonInput('');
                                    setCancelReasonError(null);
                                    setIsCancelModalOpen(true);
                                  }}
                                  className="px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg text-[11px] font-bold transition cursor-pointer shrink-0"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBookingDetail(bkg);
                                  }}
                                  className="px-2.5 py-1.5 bg-[#F8F9FA] hover:bg-gray-100 text-[#4B5563] border border-[#E5E7EB] rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer"
                                >
                                  <MessageSquare className="w-3 h-3 shrink-0" />
                                  <span>Chat / History</span>
                                </button>
                                <span className="text-[11px] font-bold text-[#C2410C] inline-flex items-center gap-0.5">
                                  <span>View Details</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* 10. DETAILED BOOKING MANAGEMENT MODAL (POSTPONE, CANCEL, CHAT THREAD)     */}
      {/* ========================================================================= */}
      {selectedBookingDetail && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl relative text-slate-900 flex flex-col max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                  selectedBookingDetail.status === 'PENDING_CONFIRMATION'
                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                    : selectedBookingDetail.status === 'CONFIRMED'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : selectedBookingDetail.status === 'CANCELLED'
                        ? 'bg-rose-100 text-rose-800 border-rose-300'
                        : 'bg-sky-100 text-sky-800 border-sky-300'
                }`}>
                  {selectedBookingDetail.status.replace(/_/g, ' ')}
                </span>
                <span className="text-[11px] font-mono font-bold text-slate-400">
                  {selectedBookingDetail.bookingReference}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBookingDetail(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-200/60 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto flex-1 p-6 space-y-4">
              <div>
                <h3 className="text-lg font-black text-slate-950">
                  {selectedBookingDetail.title || selectedBookingDetail.serviceName}
                </h3>
                <p className="text-xs text-slate-500">{selectedBookingDetail.providerName}</p>
              </div>

              {/* Status Explanation Box */}
              {selectedBookingDetail.status === 'PENDING_CONFIRMATION' && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>Awaiting Service Provider Confirmation</span>
                  </div>
                  <p className="text-[11px] text-amber-800">
                    The service provider has received your appointment request and will confirm shortly.
                  </p>
                </div>
              )}

              {/* Cancellation Reason Box */}
              {selectedBookingDetail.status === 'CANCELLED' && selectedBookingDetail.cancellationReason && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 space-y-1">
                  <div className="font-bold flex items-center gap-1 text-rose-800">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>Cancellation Reason ({selectedBookingDetail.cancelledBy === 'CUSTOMER' ? 'by Customer' : 'by Provider'}):</span>
                  </div>
                  <p className="italic font-medium text-[11px] text-rose-700 pl-5">
                    "{selectedBookingDetail.cancellationReason}"
                  </p>
                </div>
              )}

              {/* Appointment Schedule Info */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-bold">Appointment Date:</span>
                  <strong className="text-slate-900">{selectedBookingDetail.date}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-bold">Time Slot:</span>
                  <strong className="text-orange-700">{selectedBookingDetail.startTime} - {selectedBookingDetail.endTime}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-bold">Payment Mode:</span>
                  <span className="text-slate-800">{selectedBookingDetail.paymentMode === 'ONLINE_UPI' ? 'Instant Online UPI' : 'Pay at Service'}</span>
                </div>
                {selectedBookingDetail.bookingPrice !== undefined && selectedBookingDetail.bookingPrice > 0 && (
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                    <span className="text-slate-500 font-bold">Total Amount:</span>
                    <strong className="text-slate-950 font-black text-sm">₹{selectedBookingDetail.bookingPrice.toLocaleString()}</strong>
                  </div>
                )}
              </div>

              {/* Actions: Postpone & Cancel */}
              {selectedBookingDetail.status !== 'CANCELLED' && (
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => startRescheduleFlow(selectedBookingDetail)}
                    className="flex-1 py-2 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CalendarCheck2 className="w-3.5 h-3.5 text-orange-600" />
                    <span>Postpone / Reschedule</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCancelReasonInput('');
                      setCancelReasonError(null);
                      setIsCancelModalOpen(true);
                    }}
                    className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Cancel Appointment
                  </button>
                </div>
              )}

              {/* Chat-Style Notes Thread */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-orange-600" />
                    <span>Appointment Notes & Chat</span>
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                    {(selectedBookingDetail.messages || []).length} updates
                  </span>
                </div>

                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {(!selectedBookingDetail.messages || selectedBookingDetail.messages.length === 0) ? (
                    <p className="text-[11px] text-slate-400 italic py-2 text-center">No notes or updates posted yet.</p>
                  ) : (
                    selectedBookingDetail.messages.map((m) => {
                      const isCustomer = m.senderRole === 'CUSTOMER';
                      return (
                        <div
                          key={m.id}
                          className={`p-2.5 rounded-xl text-xs space-y-1 ${
                            isCustomer
                              ? 'bg-orange-50 border border-orange-200 mr-4 text-orange-950'
                              : 'bg-white border border-slate-200 ml-4 text-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold opacity-80">
                            <span className={isCustomer ? 'text-orange-700' : 'text-slate-600'}>
                              {m.senderName} ({m.senderRole})
                            </span>
                            <span className="text-slate-400">
                              {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-[11px] leading-relaxed">{m.message}</p>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Reply Form */}
                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    placeholder="Type a note or query for the provider..."
                    value={chatMessageInput}
                    onChange={(e) => setChatMessageInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handlePostChatMessage();
                      }
                    }}
                    className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-orange-500"
                  />
                  <button
                    type="button"
                    disabled={!chatMessageInput.trim() || chatSubmitting}
                    onClick={handlePostChatMessage}
                    className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    Send
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedBookingDetail(null)}
                className="px-4 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 11. RESCHEDULE MODAL (POSTPONE APPOINTMENT)                                */}
      {/* ========================================================================= */}
      {isRescheduleModalOpen && selectedBookingDetail && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <CalendarCheck2 className="w-4 h-4 text-orange-600" />
                <span>Reschedule Appointment</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsRescheduleModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {rescheduleError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{rescheduleError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pick New Date</label>
              <input
                type="date"
                value={rescheduleDate}
                onChange={(e) => {
                  setRescheduleDate(e.target.value);
                  fetchRescheduleAvailability(selectedBookingDetail.organizationId || 'org-nearlook-01', e.target.value);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Choose Open Slot</label>
              {rescheduleSlotLoading ? (
                <div className="py-6 text-center text-slate-400 text-xs font-bold">
                  <RefreshCw className="w-5 h-5 mx-auto animate-spin text-orange-600 mb-1" />
                  Scanning available slots...
                </div>
              ) : rescheduleSlots.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">No available slots for this date.</p>
              ) : (
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                  {rescheduleSlots.map((slot) => {
                    const isFree = slot.status === 'FREE';
                    const isSelected = selectedRescheduleSlot?.slotId === slot.slotId;
                    return (
                      <button
                        key={slot.slotId || slot.id}
                        type="button"
                        disabled={!isFree}
                        onClick={() => setSelectedRescheduleSlot(slot)}
                        className={`p-2 rounded-xl border text-xs font-bold text-left transition cursor-pointer ${
                          !isFree
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60'
                            : isSelected
                              ? 'bg-orange-600 text-white border-orange-600'
                              : 'bg-white text-slate-800 border-slate-200 hover:border-orange-400'
                        }`}
                      >
                        {slot.startTime} - {slot.endTime}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason / Note (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Schedule clash, emergency postpone..."
                value={rescheduleNotes}
                onChange={(e) => setRescheduleNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none focus:border-orange-500"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsRescheduleModalOpen(false)}
                className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="button"
                disabled={!selectedRescheduleSlot || rescheduleSubmitting}
                onClick={handleConfirmReschedule}
                className="px-5 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
              >
                {rescheduleSubmitting ? 'Rescheduling...' : 'Confirm Reschedule'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 12. MANDATORY CANCELLATION REASON MODAL                                    */}
      {/* ========================================================================= */}
      {isCancelModalOpen && selectedBookingDetail && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-black text-rose-700 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <span>Cancel Appointment</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to cancel your appointment with <strong>{selectedBookingDetail.providerName}</strong> on <strong>{selectedBookingDetail.date} ({selectedBookingDetail.startTime})</strong>?
            </p>

            {cancelReasonError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl flex items-center gap-1.5 animate-fadeIn">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{cancelReasonError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-black text-slate-900 mb-1">
                Mandatory Cancellation Reason *
              </label>
              <textarea
                rows={3}
                required
                placeholder="Please state why you are cancelling this appointment (required by provider policy)..."
                value={cancelReasonInput}
                onChange={(e) => {
                  setCancelReasonInput(e.target.value);
                  if (cancelReasonError) setCancelReasonError(null);
                }}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/10 font-medium"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                This reason will be recorded on the appointment record and delivered to the provider.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={cancelSubmitting}
                onClick={handleConfirmCancellation}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
              >
                {cancelSubmitting ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MULTI-IMAGE GALLERY LIGHTBOX MODAL */}
      {/* ========================================================================= */}
      {lightboxItem && (() => {
        const images = lightboxItem.galleryImages && lightboxItem.galleryImages.length > 0
          ? lightboxItem.galleryImages
          : (lightboxItem.coverImage || lightboxItem.imageUrl ? [lightboxItem.coverImage || lightboxItem.imageUrl!] : []);
        const currentImg = images[lightboxActiveIdx] || images[0] || '';
        const isRental = lightboxItem.itemType === 'RENTAL_PRODUCT';
        const rentalRate = lightboxItem.rentalRate ?? lightboxItem.basePrice ?? 0;
        const unitText = formatRentalUnitLabel(lightboxItem);
        const lbTotalStock = Math.max(1, Number(lightboxItem.availableStock || 1));
        const lbRemStock = lightboxItem.remainingStockToday !== undefined ? lightboxItem.remainingStockToday : lbTotalStock;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fadeIn">
            <div className="relative max-w-4xl w-full flex flex-col items-center max-h-[95vh]">
              {/* Top Navigation & Info Bar */}
              <div className="w-full flex items-center justify-between text-white pb-3 border-b border-white/10 px-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    {isRental && (
                      <span className="px-2 py-0.5 bg-purple-600 text-white text-[10px] font-black rounded uppercase tracking-wider">
                        Rental Product
                      </span>
                    )}
                    <h3 className="font-bold text-sm sm:text-base text-white truncate max-w-md">
                      {lightboxItem.name}
                    </h3>
                    {lightboxItem.sku && (
                      <span className="text-[10px] font-mono text-purple-300 bg-white/10 px-1.5 py-0.5 rounded">
                        #{lightboxItem.sku}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-300">
                    By {lightboxItem.providerName} • Photo {lightboxActiveIdx + 1} of {images.length}
                    {isRental ? ` • ${lbRemStock > 0 ? `${lbRemStock}/${lbTotalStock} left` : `0/${lbTotalStock} available today`}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {isRental && (
                    <button
                      type="button"
                      onClick={() => {
                        const prod = lightboxItem;
                        setLightboxItem(null);
                        startRentalBooking(prod);
                      }}
                      className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-purple-600/30 cursor-pointer"
                    >
                      <CalendarRange className="w-3.5 h-3.5" />
                      <span>Book Rental (₹{rentalRate.toLocaleString()}{unitText})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxItem(null)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Main Photo View Area */}
              <div className="relative w-full flex items-center justify-center py-4 my-auto">
                {images.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setLightboxActiveIdx((prev) => (prev > 0 ? prev - 1 : images.length - 1))}
                    className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-sm transition cursor-pointer"
                    title="Previous Photo"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                )}

                <div className="max-h-[60vh] sm:max-h-[68vh] rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-black flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentImg}
                    alt={lightboxItem.name}
                    className="max-h-[60vh] sm:max-h-[68vh] w-auto max-w-full object-contain"
                  />
                </div>

                {images.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setLightboxActiveIdx((prev) => (prev < images.length - 1 ? prev + 1 : 0))}
                    className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-sm transition cursor-pointer"
                    title="Next Photo"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                )}
              </div>

              {/* Bottom Thumbnail Strip */}
              {images.length > 1 && (
                <div className="w-full flex items-center justify-center gap-2 overflow-x-auto py-2 px-2">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setLightboxActiveIdx(idx)}
                      className={`h-14 w-14 sm:h-16 sm:w-16 rounded-xl overflow-hidden border-2 shrink-0 transition cursor-pointer ${
                        idx === lightboxActiveIdx
                          ? 'border-purple-500 scale-105 ring-2 ring-purple-400'
                          : 'border-white/20 opacity-60 hover:opacity-100'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Mobile Booking CTA button */}
              {isRental && (
                <div className="w-full pt-2 sm:hidden flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      const prod = lightboxItem;
                      setLightboxItem(null);
                      startRentalBooking(prod);
                    }}
                    className="w-full py-2.5 bg-purple-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg"
                  >
                    <CalendarRange className="w-4 h-4" />
                    <span>Book Rental ({lightboxItem.providerCurrencySymbol || '₹'}{rentalRate.toLocaleString()}{unitText})</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* RENTAL RESERVATION & REAL-TIME DATE CALCULATOR MODAL */}
      {/* ========================================================================= */}
      {activeRentalProduct && (() => {
        const product = activeRentalProduct;
        const unitLabel = formatRentalUnitLabel(product);
        const totalStock = Math.max(1, rentalAvailabilityTotal || Number(product.availableStock || 1));
        const calc = calculateRentalCharge(
          product,
          rentalPickupDate,
          rentalReturnDate,
          rentalPickupTime,
          rentalReturnTime,
          product.providerCurrencySymbol || '₹'
        );
        const rangeCheck = getRentalRemainingForRange(
          rentalAvailability,
          totalStock,
          rentalPickupDate,
          rentalReturnDate,
          rentalPickupTime,
          rentalReturnTime
        );
        const qty = Math.max(1, Math.min(Math.max(1, rangeCheck.remainingQty), Math.floor(Number(rentalQuantity) || 1)));
        const isRangeUnavailable = rentalQuantity > rangeCheck.remainingQty || rangeCheck.remainingQty === 0;
        const dailyRate = calc.rate;
        const unitDeposit = calc.securityDeposit;
        const securityDeposit = unitDeposit * qty;
        const daysCount = calc.daysCount;
        const rentalFee = calc.rentalAmount * qty;
        const totalPayable = rentalFee + securityDeposit;

        const handleRentalSubmit = async (e: React.FormEvent) => {
          e.preventDefault();
          if (!rentalCustomerName.trim() || !rentalCustomerPhone.trim()) {
            setRentalBookingError('Please enter your Name and WhatsApp phone number.');
            return;
          }
          if (isRangeUnavailable) {
            setRentalBookingError(
              rangeCheck.remainingQty === 0
                ? `Selected dates are fully booked (0 of ${totalStock} left). Please choose green available dates.`
                : `Only ${rangeCheck.remainingQty} of ${totalStock} left for these dates. Please reduce quantity.`
            );
            return;
          }
          if (calc.isHourly) {
            const sMs = new Date(`${rentalPickupDate}T${rentalPickupTime}`).getTime();
            const eMs = new Date(`${rentalReturnDate}T${rentalReturnTime}`).getTime();
            if (eMs <= sMs) {
              setRentalBookingError('Return time must be after pickup time.');
              return;
            }
          } else if (new Date(rentalReturnDate) < new Date(rentalPickupDate)) {
            setRentalBookingError('Return date must be on or after the pickup date.');
            return;
          }

          try {
            setRentalBookingSubmitting(true);
            setRentalBookingError(null);
            const res = await fetch('/api/rentals/book', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                productId: product.id,
                organizationId: product.organizationId,
                customerName: rentalCustomerName.trim(),
                customerPhone: rentalCustomerPhone.trim(),
                customerEmail: rentalCustomerEmail.trim(),
                pickupDate: rentalPickupDate,
                pickupTime: rentalPickupTime,
                returnDate: rentalReturnDate,
                returnTime: rentalReturnTime,
                quantity: qty,
                source: 'MARKETPLACE',
                notes: rentalCustomerNotes.trim()
              })
            });
            const data = await res.json();
            if (data.success) {
              setConfirmedRentalReservation(data.data);
              fetchMyBookings();
            } else {
              setRentalBookingError(data.error || 'Failed to send rental booking request.');
            }
          } catch (err: any) {
            setRentalBookingError(err.message || 'Error communicating with server.');
          } finally {
            setRentalBookingSubmitting(false);
          }
        };

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto flex flex-col space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-purple-100 text-purple-700 rounded-xl">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-base text-slate-900">
                      {confirmedRentalReservation ? 'Booking Request Sent!' : 'Request Rental / Check Dates'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {confirmedRentalReservation
                        ? 'Awaiting provider acceptance — track live status in My Bookings.'
                        : `Check live availability & send a request to ${product.providerName}.`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRentalProduct(null);
                    setConfirmedRentalReservation(null);
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Confirmation View (Receipt) */}
              {confirmedRentalReservation ? (
                <div className="space-y-4 text-center py-2">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-black shadow-inner">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-200">
                      Request ID: {confirmedRentalReservation.id} • Pending Approval
                    </span>
                    <h4 className="text-lg font-black text-slate-900 pt-1">
                      {confirmedRentalReservation.productTitle}
                    </h4>
                    <p className="text-xs text-slate-500">
                      Requested by <strong>{confirmedRentalReservation.customerName}</strong> ({confirmedRentalReservation.customerPhone}) • Qty: <strong>{confirmedRentalReservation.quantity || qty}</strong>
                    </p>
                  </div>

                  {/* Summary Breakdown Card */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs space-y-2 text-left">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200 font-bold text-slate-700">
                      <span>Requested Dates</span>
                      <span className="text-purple-700 font-mono">
                        {confirmedRentalReservation.pickupDate} → {confirmedRentalReservation.returnDate} ({calc.durationLabel})
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Rental Fee ({calc.durationLabel}{(confirmedRentalReservation.quantity || qty) > 1 ? ` × ${confirmedRentalReservation.quantity || qty}` : ''})</span>
                      <span className="font-mono font-bold">₹{confirmedRentalReservation.rentalAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Suggested Refundable Deposit (Provider may adjust/waive)</span>
                      <span className="font-mono font-bold">₹{confirmedRentalReservation.securityDeposit.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 font-black text-sm text-slate-900">
                      <span>Estimated Total Payable</span>
                      <span className="font-mono text-purple-700">₹{confirmedRentalReservation.totalPayable.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-left text-xs text-amber-900 space-y-1">
                    <div className="font-bold text-amber-950">⏳ Waiting for Provider Confirmation</div>
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                      <strong>{product.providerName}</strong> has received your request as a lead with your selected dates &amp; quantity. Dates lock only after they accept. Check <strong>My Bookings</strong> for live status.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveRentalProduct(null);
                      setConfirmedRentalReservation(null);
                    }}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition cursor-pointer shadow"
                  >
                    Done / Close
                  </button>
                </div>
              ) : (
                /* Interactive Date Selection & Booking Form */
                <form onSubmit={handleRentalSubmit} className="space-y-4 text-xs">
                  {/* Selected Product Banner */}
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-2xl flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-white border border-purple-200 shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.coverImage || product.imageUrl || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800'}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wider">{product.category}</span>
                        {product.sku && (
                          <span className="text-[10px] font-mono font-bold text-purple-600 bg-white px-1.5 py-0.2 rounded border border-purple-200">
                            #{product.sku}
                          </span>
                        )}
                      </div>
                      <h4 className="font-black text-sm text-slate-900 truncate">{product.name}</h4>
                      <p className="text-[11px] text-purple-700 font-bold font-mono">
                        ₹{dailyRate.toLocaleString()} {unitLabel} • ₹{securityDeposit.toLocaleString()} refundable deposit
                      </p>
                    </div>
                  </div>

                  {/* Live Availability Calendar */}
                  {rentalAvailabilityLoading ? (
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-center text-[11px] text-slate-500">
                      Checking live availability...
                    </div>
                  ) : (
                    <RentalAvailabilityCalendar
                      reservations={rentalAvailability}
                      totalStock={totalStock}
                      pickupDate={rentalPickupDate}
                      returnDate={rentalReturnDate}
                      pickupTime={rentalPickupTime}
                      returnTime={rentalReturnTime}
                      defaultDurationDays={calc.packageSize || 1}
                      requestedQuantity={rentalQuantity}
                      disablePastDates={true}
                      onSelectPickupDate={(dStr, suggestedRet) => {
                        setRentalPickupDate(dStr);
                        if (suggestedRet) setRentalReturnDate(suggestedRet);
                      }}
                    />
                  )}

                  {/* Quantity Selector (shown when multiple pcs exist) */}
                  {totalStock > 1 && (
                    <div className="flex items-center justify-between gap-3 p-3 bg-purple-50/70 border border-purple-200 rounded-2xl">
                      <div>
                        <label className="font-bold text-purple-950 block">Quantity Needed *</label>
                        <span className="text-[10px] text-purple-700">
                          {rangeCheck.remainingQty} of {totalStock} available for selected dates
                        </span>
                      </div>
                      <input
                        type="number"
                        min={1}
                        max={Math.max(1, rangeCheck.remainingQty)}
                        value={rentalQuantity}
                        onChange={(e) => setRentalQuantity(Math.max(1, Math.min(Math.max(1, rangeCheck.remainingQty), Number(e.target.value) || 1)))}
                        className="w-20 bg-white border border-purple-300 rounded-xl px-2.5 py-1.5 text-center font-mono font-black text-slate-900"
                      />
                    </div>
                  )}

                  {/* Interactive Date Pickers */}
                  <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 block">Pickup Date (From) *</label>
                      <input
                        type="date"
                        value={rentalPickupDate}
                        onChange={(e) => {
                          setRentalPickupDate(e.target.value);
                          if (rentalReturnDate < e.target.value) setRentalReturnDate(e.target.value);
                        }}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 block">Return Date (To) *</label>
                      <input
                        type="date"
                        value={rentalReturnDate}
                        onChange={(e) => setRentalReturnDate(e.target.value)}
                        min={rentalPickupDate || new Date().toISOString().split('T')[0]}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                        required
                      />
                    </div>

                    {calc.isHourly && (
                      <>
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700 block">Pickup Time *</label>
                          <input
                            type="time"
                            value={rentalPickupTime}
                            onChange={(e) => setRentalPickupTime(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700 block">Return Time *</label>
                          <input
                            type="time"
                            value={rentalReturnTime}
                            onChange={(e) => setRentalReturnTime(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                            required
                          />
                        </div>
                      </>
                    )}
                  </div>

                  {/* Live Auto-Calculation Breakdown Card */}
                  <div className="p-4 bg-gradient-to-br from-purple-50 via-indigo-50 to-purple-100/60 border-2 border-purple-200 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between text-slate-700 font-bold">
                      <span>Rental Duration</span>
                      <span className="font-black text-purple-800">{calc.durationLabel}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-slate-600">
                      <span>Rental Fee ({calc.breakdownText}{qty > 1 ? ` × ${qty} pcs` : ''})</span>
                      <span className="font-mono font-bold shrink-0">₹{rentalFee.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>
                        Suggested Refundable Deposit{' '}
                        <span className="text-[10px] text-slate-400">(provider may reduce or waive)</span>
                      </span>
                      <span className="font-mono font-bold">₹{securityDeposit.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-purple-200 font-black text-sm text-slate-950">
                      <span>Estimated Total Payable</span>
                      <span className="text-base font-mono text-purple-800">₹{totalPayable.toLocaleString()}</span>
                    </div>
                    <p className="text-[10px] text-purple-700 pt-0.5">
                      Booking is sent as a <strong>request</strong>. It is confirmed only after <strong>{product.providerName}</strong> accepts.
                    </p>
                  </div>

                  {/* Customer Information Inputs */}
                  <div className="space-y-3 pt-1">
                    <h5 className="font-bold text-slate-800">Your Contact Details</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Full Name *</label>
                        <input
                          type="text"
                          value={rentalCustomerName}
                          onChange={(e) => setRentalCustomerName(e.target.value)}
                          placeholder="e.g. Priya Sharma"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Phone / WhatsApp Number *</label>
                        <input
                          type="tel"
                          value={rentalCustomerPhone}
                          onChange={(e) => setRentalCustomerPhone(e.target.value)}
                          placeholder="e.g. +91 98765 43210"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-purple-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Email Address (Optional)</label>
                      <input
                        type="email"
                        value={rentalCustomerEmail}
                        onChange={(e) => setRentalCustomerEmail(e.target.value)}
                        placeholder="e.g. priya@example.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Event Notes / Pickup Request (Optional)</label>
                      <textarea
                        rows={2}
                        value={rentalCustomerNotes}
                        onChange={(e) => setRentalCustomerNotes(e.target.value)}
                        placeholder="e.g. Need by 10 AM for wedding ceremony; will bring ID proof."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                      />
                    </div>
                  </div>

                  {rentalBookingError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{rentalBookingError}</span>
                    </div>
                  )}

                  {/* Submit Action */}
                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setActiveRentalProduct(null)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={rentalBookingSubmitting || rentalAvailabilityLoading || isRangeUnavailable}
                      className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-black rounded-xl shadow-lg shadow-purple-600/20 flex items-center gap-1.5 cursor-pointer"
                    >
                      <CalendarRange className="w-4 h-4" />
                      <span>
                        {rentalBookingSubmitting
                          ? 'Sending Request...'
                          : isRangeUnavailable
                            ? 'Dates Unavailable'
                            : `Send Booking Request (₹${totalPayable.toLocaleString()})`}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        );
      })()}

      {/* CUSTOMER EDIT PROFILE MODAL */}
      {isEditProfileOpen && currentCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-md w-full border border-slate-200 p-4 sm:p-6 shadow-2xl relative text-slate-900 max-h-[92vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-orange-500 to-amber-600 border border-orange-400 flex items-center justify-center shrink-0 text-white font-black text-xs">
                  {profileForm.avatar ? (
                    <img src={profileForm.avatar} alt={profileForm.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{getCustomerInitial(profileForm.name || currentCustomer.name)}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900">Edit Your Profile</h3>
                  <p className="text-[10px] text-slate-500">Update contact details &amp; photo</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomerProfile} className="overflow-y-auto py-3.5 space-y-3 text-xs flex-1">
              {/* Profile Photo Upload + First-Letter Built-in Fallback */}
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-11 h-11 rounded-full overflow-hidden bg-gradient-to-br from-orange-500 to-amber-600 border-2 border-orange-400 flex items-center justify-center shrink-0 text-white font-black text-base shadow-xs">
                    {profileForm.avatar ? (
                      <img src={profileForm.avatar} alt={profileForm.name} className="w-full h-full object-cover" />
                    ) : (
                      <span>{getCustomerInitial(profileForm.name || currentCustomer.name)}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-800 text-xs">Profile Photo</div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {profileForm.avatar ? 'Custom photo uploaded' : `Default initial "${getCustomerInitial(profileForm.name || currentCustomer.name)}" active`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <label className="px-2.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer shadow-xs whitespace-nowrap">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileUpload}
                      className="hidden"
                    />
                  </label>
                  {profileForm.avatar && (
                    <button
                      type="button"
                      onClick={() => setProfileForm(prev => ({ ...prev, avatar: '' }))}
                      className="px-2 py-1.5 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 rounded-lg text-[10px] font-bold cursor-pointer whitespace-nowrap"
                      title="Remove photo and use name initial"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Full Name</label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    required
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">City / Location</label>
                  <input
                    type="text"
                    value={profileForm.city}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, city: e.target.value }))}
                    placeholder="e.g. Theni, Bengaluru"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Email Address</label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {profileSaveMsg && (
                <div className={`p-2.5 rounded-xl text-xs font-bold ${profileSaveMsg.includes('success') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                  {profileSaveMsg}
                </div>
              )}

              <div className="flex items-center justify-between gap-1.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditProfileOpen(false);
                    logout();
                  }}
                  className="px-2.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsEditProfileOpen(false)}
                    className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-xl font-black shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    {savingProfile ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 13. MARKETPLACE FOOTER */}
      <footer className="bg-white border-t border-[#E5E7EB] py-8 px-4 sm:px-6 lg:px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-[#6B7280]">
          <div>
            <span className="font-bold text-[#111827]">Nearlook Global Services Platform</span> • Connects verified service providers with end customers worldwide.
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-[#C2410C] font-semibold transition">
              Provider CRM Portal
            </Link>
            <Link href="/login" className="hover:text-[#C2410C] font-semibold transition">
              Universal Sign In
            </Link>
            <Link href="/admin/login" className="hover:text-[#C2410C] font-semibold transition">
              SuperAdmin Console
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
