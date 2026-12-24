'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  FileSpreadsheet,
  Plus,
  Trash2,
  Send,
  CheckCircle2,
  Printer,
  ExternalLink,
  Clock,
  DollarSign,
  ShieldCheck,
  AlertCircle,
  Building,
  Phone,
  Percent,
  Receipt,
  Eye,
  Lock,
  Pencil,
  FolderKanban,
  Download,
  Search,
  Check
} from 'lucide-react';
import { Quotation, QuotationLineItem, GSTType, Lead, Client, ServiceCatalogueItem } from '@/lib/types';
import { getWhatsAppDirectUrl } from '@/lib/whatsappService';
import { useAuth } from '@/lib/AuthContext';
import UniversalDocumentHeader from '@/components/documents/UniversalDocumentHeader';
import UniversalDocumentFooter from '@/components/documents/UniversalDocumentFooter';
import { formatCurrency } from '@/lib/currency';

const PAYMENT_TERM_PRESETS = [
  '100% Upfront Payment',
  '50% Advance / 50% On Completion',
  '50% Advance / 30% Review / 20% Completion',
  '40% Advance / 60% On Delivery'
];

const SUGGESTED_LATE_FEE = 'Payments delayed beyond the due date will incur a 2% compound late penalty fee per week.';

function QuotationContent() {
  const searchParams = useSearchParams();
  const { currentUser, canViewFinancials, activeOrganization } = useAuth();

  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [serviceCatalog, setServiceCatalog] = useState<ServiceCatalogueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionAlert, setActionAlert] = useState<string | null>(null);

  // Catalogue Picker & Custom Add-on State (shared across Create & Edit Quotation)
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogTypeFilter, setCatalogTypeFilter] = useState<'ALL' | 'SERVICE' | 'RENTAL_PRODUCT'>('ALL');
  const [isAddingCustomItem, setIsAddingCustomItem] = useState(false);
  const [customAddonDesc, setCustomAddonDesc] = useState('');
  const [customAddonQty, setCustomAddonQty] = useState('1');
  const [customAddonPrice, setCustomAddonPrice] = useState('');
  const [saveCustomToCatalog, setSaveCustomToCatalog] = useState(false);
  const [isSavingCustomCatalog, setIsSavingCustomCatalog] = useState(false);

  // Auto Convert to Project Modal
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [quotationToConvert, setQuotationToConvert] = useState<Quotation | null>(null);
  const [isConverting, setIsConverting] = useState(false);

  // View Modal State
  const [previewQuotation, setPreviewQuotation] = useState<Quotation | null>(null);

  // Form State
  const [selectedLeadId, setSelectedLeadId] = useState(searchParams.get('leadId') || '');
  const [clientType, setClientType] = useState<'B2C' | 'B2B'>('B2C');
  const [clientGstin, setClientGstin] = useState('');
  const [clientBusiness, setClientBusiness] = useState(searchParams.get('businessName') || '');
  const [clientContact, setClientContact] = useState(searchParams.get('leadName') || '');
  const [clientPhone, setClientPhone] = useState(searchParams.get('phone') || '');
  const [clientEmail, setClientEmail] = useState('');

  const [lineItems, setLineItems] = useState<QuotationLineItem[]>([
    {
      id: 'item-1',
      description: '',
      quantity: 1,
      unitPrice: Number(searchParams.get('dealValue')) || 0,
      amount: Number(searchParams.get('dealValue')) || 0
    }
  ]);

  const [gstType, setGstType] = useState<GSTType>('ADDITIONAL_18');
  const [paymentTerms, setPaymentTerms] = useState('');
  const [lateFeeTerms, setLateFeeTerms] = useState('');

  // Custom Milestone Payment Terms (optional, persisted per organization)
  const [customPaymentTermsList, setCustomPaymentTermsList] = useState<string[]>([]);
  const [isAddingCustomTerm, setIsAddingCustomTerm] = useState(false);
  const [newCustomTermText, setNewCustomTermText] = useState('');

  // Edit Quotation State
  const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editClientBusiness, setEditClientBusiness] = useState('');
  const [editClientContact, setEditClientContact] = useState('');
  const [editClientPhone, setEditClientPhone] = useState('');
  const [editClientEmail, setEditClientEmail] = useState('');
  const [editLineItems, setEditLineItems] = useState<QuotationLineItem[]>([]);
  const [editGstType, setEditGstType] = useState<GSTType>('ADDITIONAL_18');
  const [editPaymentTerms, setEditPaymentTerms] = useState('');
  const [editLateFeeTerms, setEditLateFeeTerms] = useState('');
  const [editStatus, setEditStatus] = useState<'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED'>('DRAFT');

  const resolveOrgId = () => {
    const savedOrgId = typeof window !== 'undefined' ? (localStorage.getItem('nearlook_active_org_id') || '') : '';
    return activeOrganization?.id || savedOrgId || '';
  };

  const loadData = async () => {
    try {
      const orgId = resolveOrgId();
      if (!orgId) {
        setQuotations([]);
        setLeads([]);
        setClients([]);
        setServiceCatalog([]);
        setLoading(false);
        return;
      }
      const query = `?organizationId=${encodeURIComponent(orgId)}`;
      const reqHeaders: HeadersInit = { 'x-organization-id': orgId };

      const [quotesRes, leadsRes, clientsRes, srvRes] = await Promise.all([
        fetch(`/api/quotations${query}`, { headers: reqHeaders }).then(r => r.json()),
        fetch(`/api/leads${query}`, { headers: reqHeaders }).then(r => r.json()),
        fetch(`/api/clients${query}`, { headers: reqHeaders }).then(r => r.json()),
        fetch(`/api/services/catalog${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false }))
      ]);

      if (quotesRes.success && Array.isArray(quotesRes.data)) setQuotations(quotesRes.data);
      if (leadsRes.success && Array.isArray(leadsRes.data)) setLeads(leadsRes.data);
      if (clientsRes.success && Array.isArray(clientsRes.data)) setClients(clientsRes.data);
      if (srvRes.success && Array.isArray(srvRes.data)) {
        setServiceCatalog(srvRes.data.filter((s: ServiceCatalogueItem) => s.organizationId === orgId));
      } else {
        setServiceCatalog([]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeOrganization?.id]);

  useEffect(() => {
    try {
      const key = activeOrganization?.id ? `nearlook_custom_payment_terms_${activeOrganization.id}` : 'nearlook_custom_payment_terms';
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCustomPaymentTermsList(parsed);
      }
    } catch { /* ignore */ }
  }, [activeOrganization?.id]);

  const allPaymentTermOptions = React.useMemo(() => {
    const merged = [...customPaymentTermsList, ...PAYMENT_TERM_PRESETS];
    return Array.from(new Set(merged.filter(Boolean)));
  }, [customPaymentTermsList]);

  const handleSaveCustomPaymentTerm = (mode: 'create' | 'edit') => {
    const trimmed = newCustomTermText.trim();
    if (!trimmed) return;
    const updated = Array.from(new Set([trimmed, ...customPaymentTermsList]));
    setCustomPaymentTermsList(updated);
    try {
      const key = activeOrganization?.id ? `nearlook_custom_payment_terms_${activeOrganization.id}` : 'nearlook_custom_payment_terms';
      localStorage.setItem(key, JSON.stringify(updated));
    } catch { /* ignore */ }
    if (mode === 'create') setPaymentTerms(trimmed);
    else setEditPaymentTerms(trimmed);
    setNewCustomTermText('');
    setIsAddingCustomTerm(false);
  };

  // Sync if query params exist (Once only to prevent duplicate modals and submissions)
  const hasInitializedFromQuery = React.useRef(false);

  const buildLineItemsFromLead = (lead: Lead, catalog: ServiceCatalogueItem[]): QuotationLineItem[] => {
    const items: QuotationLineItem[] = [];
    const svcIds = (lead.servicesInterested && lead.servicesInterested.length > 0
      ? lead.servicesInterested
      : (lead.serviceType && lead.serviceType !== 'CUSTOM_ADDON' && lead.serviceType !== 'GENERAL_SERVICE' ? [lead.serviceType] : [])
    ).filter(Boolean);

    svcIds.forEach((svcId, idx) => {
      if (svcId === 'CUSTOM_ADDON' || svcId === 'GENERAL_SERVICE') return;
      const srv = catalog.find(c => c.id === svcId);
      if (srv) {
        const isRental = srv.itemType === 'RENTAL_PRODUCT';
        const price = isRental
          ? Number(srv.rentalRate ?? srv.basePrice ?? srv.startingPriceAt ?? 0)
          : Number(srv.startingPriceAt ?? srv.basePrice ?? 0);
        const rentalSuffix = isRental && srv.rentalBillingLabel ? ` (${srv.rentalBillingLabel})` : '';
        items.push({
          id: `item-lead-${Date.now()}-${idx}`,
          description: `${srv.name}${srv.sku ? ` [${srv.sku}]` : ''}${rentalSuffix}${srv.description ? ` - ${srv.description}` : ''}`,
          quantity: 1,
          unitPrice: price,
          amount: price,
          catalogItemId: srv.id,
          itemSource: isRental ? 'CATALOGUE_RENTAL' : 'CATALOGUE_SERVICE',
          sku: srv.sku
        });
      } else {
        items.push({
          id: `item-lead-${Date.now()}-${idx}`,
          description: svcId.replace(/_/g, ' '),
          quantity: 1,
          unitPrice: 0,
          amount: 0,
          itemSource: 'CUSTOM_ADDON'
        });
      }
    });

    (lead.customServiceAddons || []).forEach((addon, idx) => {
      const price = Number(addon.price) || 0;
      items.push({
        id: `item-addon-${Date.now()}-${idx}`,
        description: addon.notes ? `${addon.name} - ${addon.notes}` : addon.name,
        quantity: 1,
        unitPrice: price,
        amount: price,
        itemSource: 'CUSTOM_ADDON'
      });
    });

    if (items.length === 0) {
      if (lead.estimatedDealValue > 0) {
        items.push({
          id: 'item-1',
          description: `${(lead.serviceType || 'Service').replace(/_/g, ' ')} Scope Deliverables`,
          quantity: 1,
          unitPrice: lead.estimatedDealValue,
          amount: lead.estimatedDealValue,
          itemSource: 'CUSTOM_ADDON'
        });
      } else {
        items.push({ id: 'item-1', description: '', quantity: 1, unitPrice: 0, amount: 0 });
      }
    } else if (lead.estimatedDealValue > 0 && items.every(i => i.unitPrice === 0)) {
      items[0].unitPrice = lead.estimatedDealValue;
      items[0].amount = lead.estimatedDealValue * (items[0].quantity || 1);
    }

    return items;
  };

  useEffect(() => {
    if (hasInitializedFromQuery.current) return;

    const qEditId = searchParams.get('editId');
    if (qEditId && quotations.length > 0) {
      const quote = quotations.find(q => q.id === qEditId);
      if (quote) {
        hasInitializedFromQuery.current = true;
        openEditQuotation(quote);
        setIsEditModalOpen(true);
        return;
      }
    }

    const qLeadId = searchParams.get('leadId');
    if (qLeadId && leads.length > 0) {
      const lead = leads.find(l => l.id === qLeadId);
      if (lead) {
        hasInitializedFromQuery.current = true;
        setSelectedLeadId(lead.id);
        setClientType(lead.clientType === 'B2B' || lead.customerType === 'BUSINESS' ? 'B2B' : 'B2C');
        setClientBusiness(lead.businessName);
        setClientContact(lead.leadName);
        setClientPhone(lead.whatsappNumber);
        setClientEmail(lead.email || '');
        setLineItems(buildLineItemsFromLead(lead, serviceCatalog));
        setIsModalOpen(true);
      }
    }
  }, [searchParams, leads, quotations, serviceCatalog]);

  // Real-time synchronization across CRM pages & AI Copilot
  useEffect(() => {
    const handleCrmUpdate = () => {
      loadData();
    };
    window.addEventListener('crm-data-updated', handleCrmUpdate);
    return () => window.removeEventListener('crm-data-updated', handleCrmUpdate);
  }, [activeOrganization?.id]);

  const handleSelectLeadChange = (leadId: string) => {
    setSelectedLeadId(leadId);
    const lead = leads.find(l => l.id === leadId);
    if (lead) {
      setClientType(lead.clientType === 'B2B' || lead.customerType === 'BUSINESS' ? 'B2B' : 'B2C');
      setClientBusiness(lead.businessName);
      setClientContact(lead.leadName);
      setClientPhone(lead.whatsappNumber);
      setClientEmail(lead.email || '');
      setLineItems(buildLineItemsFromLead(lead, serviceCatalog));
    }
  };

  // Line Item Calculations
  const handleItemChange = (index: number, field: keyof QuotationLineItem, value: any) => {
    const updated = [...lineItems];
    const item = { ...updated[index], [field]: value };
    if (field === 'quantity' || field === 'unitPrice') {
      const qty = field === 'quantity' ? Number(value) || 0 : item.quantity;
      const price = field === 'unitPrice' ? Number(value) || 0 : item.unitPrice;
      item.amount = qty * price;
    }
    updated[index] = item;
    setLineItems(updated);
  };

  const addLineItem = () => {
    setLineItems([
      ...lineItems,
      {
        id: `item-${Date.now()}`,
        description: '',
        quantity: 1,
        unitPrice: 0,
        amount: 0
      }
    ]);
  };

  const removeLineItem = (index: number) => {
    if (lineItems.length === 1) return;
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const addCatalogueLineItem = (mode: 'create' | 'edit', srv: ServiceCatalogueItem) => {
    const isRental = srv.itemType === 'RENTAL_PRODUCT';
    const price = isRental
      ? Number(srv.rentalRate ?? srv.basePrice ?? srv.startingPriceAt ?? 0)
      : Number(srv.startingPriceAt ?? srv.basePrice ?? 0);
    const rentalSuffix = isRental && srv.rentalBillingLabel ? ` (${srv.rentalBillingLabel})` : '';
    const newItem: QuotationLineItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      description: `${srv.name}${srv.sku ? ` [${srv.sku}]` : ''}${rentalSuffix}${srv.description ? ` - ${srv.description}` : ''}`,
      quantity: 1,
      unitPrice: price,
      amount: price,
      catalogItemId: srv.id,
      itemSource: isRental ? 'CATALOGUE_RENTAL' : 'CATALOGUE_SERVICE',
      sku: srv.sku
    };
    const setter = mode === 'create' ? setLineItems : setEditLineItems;
    setter(prev => {
      if (prev.length === 1 && !prev[0].description.trim() && Number(prev[0].unitPrice || 0) === 0) {
        return [newItem];
      }
      return [...prev, newItem];
    });
  };

  const handleAddCustomAddonItem = async (mode: 'create' | 'edit') => {
    const desc = customAddonDesc.trim();
    if (!desc) return;
    const qty = Math.max(1, Number(customAddonQty) || 1);
    const price = Math.max(0, Number(customAddonPrice) || 0);
    const setter = mode === 'create' ? setLineItems : setEditLineItems;

    let savedCatalogId: string | undefined;
    if (saveCustomToCatalog) {
      const orgId = resolveOrgId();
      if (orgId) {
        setIsSavingCustomCatalog(true);
        try {
          const res = await fetch('/api/services/catalog', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-organization-id': orgId
            },
            body: JSON.stringify({
              organizationId: orgId,
              name: desc,
              category: 'Custom Services',
              description: desc,
              pricingType: 'FIXED',
              basePrice: price,
              startingPriceAt: price,
              requiresAppointmentSlot: false,
              taxRatePercent: 18,
              status: 'ACTIVE'
            })
          });
          const data = await res.json();
          if (data.success && data.data) {
            savedCatalogId = data.data.id;
            setServiceCatalog(prev => [...prev, data.data]);
          }
        } catch (e) {
          console.error('Error saving custom item to catalogue:', e);
        } finally {
          setIsSavingCustomCatalog(false);
        }
      }
    }

    const newItem: QuotationLineItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      description: desc,
      quantity: qty,
      unitPrice: price,
      amount: qty * price,
      ...(savedCatalogId ? { catalogItemId: savedCatalogId, itemSource: 'CATALOGUE_SERVICE' as const } : { itemSource: 'CUSTOM_ADDON' as const })
    };

    setter(prev => {
      if (prev.length === 1 && !prev[0].description.trim() && Number(prev[0].unitPrice || 0) === 0) {
        return [newItem];
      }
      return [...prev, newItem];
    });

    setIsAddingCustomItem(false);
    setCustomAddonDesc('');
    setCustomAddonQty('1');
    setCustomAddonPrice('');
    setSaveCustomToCatalog(false);
  };

  const renderLineItemsBuilder = (mode: 'create' | 'edit') => {
    const items = mode === 'create' ? lineItems : editLineItems;
    const onItemChange = mode === 'create' ? handleItemChange : handleEditItemChange;
    const onRemoveItem = mode === 'create' ? removeLineItem : removeEditLineItem;
    const currency = activeOrganization?.currencySymbol || '₹';

    const activeOrgId = resolveOrgId();
    const activeCatalog = activeOrgId
      ? serviceCatalog.filter(s => s.organizationId === activeOrgId && s.status !== 'INACTIVE')
      : [];
    const filteredCatalog = activeCatalog.filter(s => {
      const isRental = s.itemType === 'RENTAL_PRODUCT';
      const matchesType =
        catalogTypeFilter === 'ALL' ||
        (catalogTypeFilter === 'RENTAL_PRODUCT' && isRental) ||
        (catalogTypeFilter === 'SERVICE' && !isRental);
      const q = catalogSearch.trim().toLowerCase();
      const matchesQ = !q ||
        s.name.toLowerCase().includes(q) ||
        (s.category || '').toLowerCase().includes(q) ||
        (s.sku || '').toLowerCase().includes(q);
      return matchesType && matchesQ;
    });

    return (
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-slate-700">
            2. Services / Rentals &amp; Pricing ({currency}):
          </div>
          <button
            type="button"
            onClick={() => setIsAddingCustomItem(prev => !prev)}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-200 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add-on / Custom Service</span>
          </button>
        </div>

        {/* Catalogue Quick-Picker (Search + Services / Rentals Filter) */}
        {activeCatalog.length > 0 && (
          <div className="p-2.5 bg-orange-50/50 border border-orange-200/80 rounded-xl space-y-2">
            <div className="flex flex-col sm:flex-row gap-1.5">
              <div className="relative flex-1 min-w-0">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Pick from Service / Rental Catalogue..."
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  className="w-full bg-white border border-orange-200 rounded-lg pl-8 pr-2.5 py-1.5 text-[11px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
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
                    onClick={() => setCatalogTypeFilter(tab.k)}
                    className={`px-2 py-1 rounded-md transition cursor-pointer ${catalogTypeFilter === tab.k
                      ? 'bg-orange-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    {tab.l}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-0.5">
              {filteredCatalog.length === 0 ? (
                <div className="col-span-full text-center text-[11px] text-slate-500 py-2">
                  No matching catalogue entry. Click &quot;+ Add-on / Custom Service&quot; above.
                </div>
              ) : filteredCatalog.map(srv => {
                const isRental = srv.itemType === 'RENTAL_PRODUCT';
                const price = isRental
                  ? Number(srv.rentalRate ?? srv.basePrice ?? srv.startingPriceAt ?? 0)
                  : Number(srv.startingPriceAt ?? srv.basePrice ?? 0);
                const addedCount = items.filter(li => li.catalogItemId === srv.id).length;

                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => addCatalogueLineItem(mode, srv)}
                    className={`px-2.5 py-1.5 rounded-lg border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${addedCount > 0
                      ? 'bg-white border-orange-400 ring-1 ring-orange-200'
                      : 'bg-white border-slate-200 hover:border-orange-300 hover:bg-orange-50/40'
                      }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className={`text-[9px] font-black uppercase px-1 rounded shrink-0 ${isRental ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'}`}>
                          {isRental ? 'Rental' : 'Service'}
                        </span>
                        <span className="text-[11px] font-bold text-slate-900 truncate">{srv.name}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 truncate mt-0.5">
                        {currency}{price.toLocaleString('en-IN')}
                        {isRental && srv.rentalBillingLabel ? ` ${srv.rentalBillingLabel}` : ''}
                        {srv.sku ? ` · ${srv.sku}` : ''}
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 inline-flex items-center gap-0.5 ${addedCount > 0
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-orange-50 text-orange-700 border border-orange-200'
                      }`}>
                      {addedCount > 0 ? <><Check className="w-2.5 h-2.5" /> +1</> : '+ Add'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Inline Custom / Add-on Entry Box */}
        {isAddingCustomItem && (
          <div className="p-2.5 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-2 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-indigo-950">Add Custom Service / Additional Work</span>
              <button
                type="button"
                onClick={() => setIsAddingCustomItem(false)}
                className="text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <input
                type="text"
                autoFocus
                placeholder="e.g. Extra Saree Draping / On-site Touchup"
                value={customAddonDesc}
                onChange={(e) => setCustomAddonDesc(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomAddonItem(mode);
                  }
                }}
                className="col-span-12 sm:col-span-6 bg-white border border-indigo-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="number"
                min="1"
                placeholder="Qty"
                value={customAddonQty}
                onChange={(e) => setCustomAddonQty(e.target.value)}
                className="col-span-4 sm:col-span-2 bg-white border border-indigo-200 rounded-lg px-2 py-1.5 text-xs text-center font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="number"
                min="0"
                placeholder={`Rate (${currency})`}
                value={customAddonPrice}
                onChange={(e) => setCustomAddonPrice(e.target.value)}
                className="col-span-8 sm:col-span-4 bg-white border border-indigo-200 rounded-lg px-2.5 py-1.5 text-xs text-right font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveCustomToCatalog}
                  onChange={(e) => setSaveCustomToCatalog(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <span>Also save to Service Catalogue (reusable)</span>
              </label>
              <button
                type="button"
                onClick={() => handleAddCustomAddonItem(mode)}
                disabled={!customAddonDesc.trim() || isSavingCustomCatalog}
                className="ml-auto px-3 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-[11px] font-bold cursor-pointer"
              >
                {isSavingCustomCatalog ? 'Saving...' : 'Add to Quotation'}
              </button>
            </div>
          </div>
        )}

        {/* Mobile Card View (< 640px) - Zero Overflow */}
        <div className="space-y-2 sm:hidden">
          {items.map((item, idx) => (
            <div key={item.id || idx} className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${item.itemSource === 'CATALOGUE_RENTAL'
                  ? 'bg-purple-100 text-purple-700'
                  : item.itemSource === 'CATALOGUE_SERVICE'
                    ? 'bg-orange-100 text-orange-700'
                    : 'bg-slate-100 text-slate-600'
                  }`}>
                  {item.itemSource === 'CATALOGUE_RENTAL' ? 'Catalogue Rental' : item.itemSource === 'CATALOGUE_SERVICE' ? 'Catalogue Service' : 'Add-on / Custom'}
                </span>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveItem(idx)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <input
                type="text"
                required
                placeholder="Service / add-on description..."
                value={item.description}
                onChange={(e) => onItemChange(idx, 'description', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              <div className="grid grid-cols-12 gap-1.5 items-center">
                <div className="col-span-3">
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Qty</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => onItemChange(idx, 'quantity', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-1 text-xs text-center font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div className="col-span-5">
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Rate ({currency})</label>
                  <input
                    type="number"
                    min="0"
                    value={item.unitPrice}
                    onChange={(e) => onItemChange(idx, 'unitPrice', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-right font-mono font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div className="col-span-4 text-right">
                  <span className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Amount</span>
                  <span className="font-mono font-black text-xs text-slate-900">
                    {currency}{(item.amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View (>= 640px) */}
        <div className="hidden sm:block border border-slate-200 rounded-xl overflow-hidden bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
              <tr>
                <th className="p-2.5">Scope / Item Description</th>
                <th className="p-2.5 w-20 text-center">Qty</th>
                <th className="p-2.5 w-32 text-right">Unit Price ({currency})</th>
                <th className="p-2.5 w-32 text-right">Amount ({currency})</th>
                <th className="p-2.5 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item, idx) => (
                <tr key={item.id || idx}>
                  <td className="p-2">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded shrink-0 ${item.itemSource === 'CATALOGUE_RENTAL'
                        ? 'bg-purple-100 text-purple-700'
                        : item.itemSource === 'CATALOGUE_SERVICE'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-slate-100 text-slate-600'
                        }`}>
                        {item.itemSource === 'CATALOGUE_RENTAL' ? 'Rental' : item.itemSource === 'CATALOGUE_SERVICE' ? 'Catalogue' : 'Add-on'}
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="Service or custom add-on description..."
                        value={item.description}
                        onChange={(e) => onItemChange(idx, 'description', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                    </div>
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => onItemChange(idx, 'quantity', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-900 text-center font-mono focus:outline-none focus:ring-1 focus:ring-orange-500"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      min="0"
                      value={item.unitPrice}
                      onChange={(e) => onItemChange(idx, 'unitPrice', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 text-right font-mono font-bold focus:outline-none focus:ring-1 focus:ring-orange-500"
                    />
                  </td>
                  <td className="p-2 text-right font-mono font-black text-slate-900">
                    {currency}{(item.amount || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="p-2 text-center">
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveItem(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // Grand totals
  const subtotal = lineItems.reduce((sum, item) => sum + (item.amount || 0), 0);
  let taxAmount = 0;
  let grandTotal = subtotal;
  let internalTax = 0;

  if (gstType === 'ADDITIONAL_18') {
    taxAmount = Math.round(subtotal * 0.18);
    grandTotal = subtotal + taxAmount;
    internalTax = taxAmount;
  } else if (gstType === 'INCLUSIVE_18') {
    taxAmount = 0;
    grandTotal = subtotal;
    internalTax = Math.round((subtotal * 18) / 118);
  } else {
    taxAmount = 0;
    grandTotal = subtotal;
    internalTax = Math.round((subtotal * 18) / 118);
  }

  const renderBillingSummaryCard = (
    subVal: number,
    taxVal: number,
    internalTaxVal: number,
    totalVal: number,
    activeGst: GSTType
  ) => {
    const currency = activeOrganization?.currencySymbol || '₹';
    return (
      <div className="p-3.5 bg-orange-50/50 border border-orange-200 rounded-xl space-y-2">
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 font-medium">Items Subtotal</span>
            <span className="font-mono font-bold text-slate-900 tabular-nums">
              {currency}{subVal.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 font-medium">
              {activeGst === 'ADDITIONAL_18'
                ? 'GST (18% Additional)'
                : activeGst === 'INCLUSIVE_18'
                  ? 'GST (18% Included)'
                  : 'Tax (No GST / 0%)'}
            </span>
            <span className="font-mono font-semibold text-slate-800 tabular-nums">
              {activeGst === 'ADDITIONAL_18'
                ? `+${currency}${taxVal.toLocaleString('en-IN')}`
                : activeGst === 'INCLUSIVE_18'
                  ? `${currency}${internalTaxVal.toLocaleString('en-IN')} (incl.)`
                  : `${currency}0`}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 text-[11px]">
            <span className="text-emerald-700 font-semibold">Tax Liability Reserved</span>
            <span className="font-mono font-bold text-emerald-700 tabular-nums">
              {currency}{internalTaxVal.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="pt-2.5 border-t border-orange-200/80 flex items-baseline justify-between gap-3">
          <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
            Quotation Grand Total
          </span>
          <span className="text-xl sm:text-2xl font-black text-orange-600 font-mono tabular-nums">
            {currency}{totalVal.toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    );
  };

  const handleCreateQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return; // Prevent double-clicking / duplicate submissions
    const effectiveBusiness = clientType === 'B2C' ? (clientContact || clientBusiness).trim() : clientBusiness.trim();
    const effectiveContact = (clientContact || clientBusiness).trim();
    if (!effectiveBusiness || !effectiveContact || !clientPhone.trim()) {
      alert('Please enter Customer Name and WhatsApp Phone.');
      return;
    }

    setSubmitting(true);
    try {
      const orgId = resolveOrgId();
      const res = await fetch('/api/quotations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(orgId ? { 'x-organization-id': orgId } : {})
        },
        body: JSON.stringify({
          organizationId: orgId || undefined,
          leadId: selectedLeadId || undefined,
          clientType,
          clientGstin: clientType === 'B2B' ? clientGstin : undefined,
          clientBusiness: effectiveBusiness,
          clientContact: effectiveContact,
          clientPhone,
          clientEmail,
          lineItems,
          gstType,
          paymentTerms,
          lateFeeTerms
        })
      });

      const data = await res.json();
      if (data.success && data.data) {
        // Clear search params so modal does not pop up again on refresh
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, '', window.location.pathname);
        }
        hasInitializedFromQuery.current = true;
        setIsModalOpen(false);
        await loadData();
        setActionAlert(`✅ ${data.data.quotationNumber} generated and dispatched via WhatsApp to ${clientContact}!`);
        setTimeout(() => setActionAlert(null), 5000);

        // Notify other CRM views
        window.dispatchEvent(new CustomEvent('crm-data-updated', { detail: { type: 'QUOTATION_CREATED' } }));

        // Open WhatsApp direct link
        const termsLine = paymentTerms ? `\n*Payment Milestones:* ${paymentTerms}` : '';
        const lateLine = lateFeeTerms ? `\n*Late Penalty:* ${lateFeeTerms}` : '';
        const quoteText = `📄 *QUOTATION PROPOSAL: ${data.data.quotationNumber}*\n\nDear ${clientContact},\nThank you for considering ${activeOrganization?.name || 'us'} for ${clientBusiness}.\n\n*Amount Due:* ₹${data.data.totalAmount.toLocaleString('en-IN')}\n*Tax Structure:* ${gstType === 'ADDITIONAL_18' ? '+18% GST breakdown' : gstType === 'INCLUSIVE_18' ? '18% GST Inclusive' : 'No GST'}${termsLine}${lateLine}\n\nPlease review our proposal. Reply YES to confirm!`;
        const waUrl = getWhatsAppDirectUrl(clientPhone, quoteText);
        window.open(waUrl, '_blank');

        // Prompt to automatically convert to active Project
        setQuotationToConvert(data.data);
        setShowConvertModal(true);
      } else {
        alert(data.error || 'Failed to create quotation');
      }
    } catch (e) {
      console.error(e);
      alert('Error creating quotation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendWhatsApp = (quote: Quotation) => {
    const termsLine = quote.paymentTerms ? `\n*Milestone Terms:* ${quote.paymentTerms}` : '';
    const lateLine = quote.lateFeeTerms ? `\n*Terms:* ${quote.lateFeeTerms}` : '';
    const quoteText = `📄 *OFFICIAL QUOTATION: ${quote.quotationNumber}*\n\nDear ${quote.clientContact},\nHere is your quotation proposal for ${quote.clientBusiness}:\n\n*Total Amount:* ₹${quote.totalAmount.toLocaleString('en-IN')}${termsLine}${lateLine}\n\nLet us know if you have questions!`;
    const waUrl = getWhatsAppDirectUrl(quote.clientPhone, quoteText);
    window.open(waUrl, '_blank');
  };

  // Edit Quotation Handlers
  const openEditQuotation = (quote: Quotation) => {
    setEditingQuotation(quote);
    setEditClientBusiness(quote.clientBusiness);
    setEditClientContact(quote.clientContact);
    setEditClientPhone(quote.clientPhone);
    setEditClientEmail(quote.clientEmail || '');
    setEditLineItems(quote.lineItems ? JSON.parse(JSON.stringify(quote.lineItems)) : []);
    setEditGstType(quote.gstType || 'ADDITIONAL_18');
    setEditPaymentTerms(quote.paymentTerms || '');
    setEditLateFeeTerms(quote.lateFeeTerms || '');
    setEditStatus(quote.status as any || 'DRAFT');
    setIsAddingCustomTerm(false);
    setIsEditModalOpen(true);
  };

  const handleEditItemChange = (index: number, field: keyof QuotationLineItem, value: any) => {
    const updated = [...editLineItems];
    const item = { ...updated[index], [field]: value };
    if (field === 'quantity' || field === 'unitPrice') {
      const qty = field === 'quantity' ? Number(value) || 0 : item.quantity;
      const price = field === 'unitPrice' ? Number(value) || 0 : item.unitPrice;
      item.amount = qty * price;
    }
    updated[index] = item;
    setEditLineItems(updated);
  };

  const addEditLineItem = () => {
    setEditLineItems([
      ...editLineItems,
      {
        id: `item-${Date.now()}`,
        description: '',
        quantity: 1,
        unitPrice: 0,
        amount: 0
      }
    ]);
  };

  const removeEditLineItem = (index: number) => {
    if (editLineItems.length <= 1) return;
    setEditLineItems(editLineItems.filter((_, i) => i !== index));
  };

  const editSubtotal = editLineItems.reduce((sum, item) => sum + (item.amount || 0), 0);
  let editTaxAmount = 0;
  let editGrandTotal = editSubtotal;
  let editInternalTax = 0;
  if (editGstType === 'ADDITIONAL_18') {
    editTaxAmount = Math.round(editSubtotal * 0.18);
    editGrandTotal = editSubtotal + editTaxAmount;
    editInternalTax = editTaxAmount;
  } else if (editGstType === 'INCLUSIVE_18') {
    editTaxAmount = 0;
    editGrandTotal = editSubtotal;
    editInternalTax = Math.round((editSubtotal * 18) / 118);
  } else {
    editTaxAmount = 0;
    editGrandTotal = editSubtotal;
    editInternalTax = Math.round((editSubtotal * 18) / 118);
  }

  const handleUpdateQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuotation) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/quotations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingQuotation.id,
          clientBusiness: editClientBusiness,
          clientContact: editClientContact,
          clientPhone: editClientPhone,
          clientEmail: editClientEmail,
          lineItems: editLineItems,
          gstType: editGstType,
          paymentTerms: editPaymentTerms,
          lateFeeTerms: editLateFeeTerms,
          status: editStatus
        })
      });
      const data = await res.json();
      if (data.success) {
        setQuotations(prev => prev.map(q => q.id === editingQuotation.id ? data.data : q));
        setIsEditModalOpen(false);
        setEditingQuotation(null);
        setActionAlert(`Quotation ${data.data.quotationNumber} updated successfully!`);
        setTimeout(() => setActionAlert(null), 3500);

        if (editStatus === 'ACCEPTED') {
          setQuotationToConvert(data.data);
          setShowConvertModal(true);
        }
      } else {
        alert(data.error || 'Failed to update quotation');
      }
    } catch (e) {
      console.error(e);
      alert('Error updating quotation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmConvertToProject = async () => {
    if (!quotationToConvert) return;
    setIsConverting(true);
    try {
      let targetClientId = '';
      const existingClient = clients.find(c =>
        c.businessName.toLowerCase() === quotationToConvert.clientBusiness.toLowerCase() ||
        c.whatsappNumber === quotationToConvert.clientPhone
      );

      if (existingClient) {
        targetClientId = existingClient.id;
      } else {
        const clientRes = await fetch('/api/clients', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            businessName: quotationToConvert.clientBusiness,
            contactName: quotationToConvert.clientContact,
            whatsappNumber: quotationToConvert.clientPhone,
            email: quotationToConvert.clientEmail || `${quotationToConvert.clientContact.toLowerCase().replace(/\s+/g, '')}@client.com`,
            clientType: 'ONE_TIME_PROJECT'
          })
        });
        const clientData = await clientRes.json();
        if (clientData.success) {
          targetClientId = clientData.data.id;
        }
      }

      const milestones = (quotationToConvert.lineItems || []).map((li, idx) => ({
        id: `ms-${Date.now()}-${idx}`,
        title: li.description || `Milestone ${idx + 1}`,
        deliverable: `Scope item from ${quotationToConvert.quotationNumber}`,
        amount: li.amount,
        status: 'PENDING'
      }));

      const projRes = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `${quotationToConvert.clientBusiness} Delivery Project`,
          clientId: targetClientId,
          domain: 'SOFTWARE',
          techStack: '',
          totalValue: quotationToConvert.totalAmount,
          advanceRequired: Math.round(quotationToConvert.totalAmount * 0.4),
          status: 'IN_PROGRESS',
          description: `Auto-converted from Quotation ${quotationToConvert.quotationNumber}. Milestone terms: ${quotationToConvert.paymentTerms}`,
          milestones
        })
      });

      const projData = await projRes.json();
      if (projData.success) {
        setShowConvertModal(false);
        window.dispatchEvent(new CustomEvent('crm-data-updated'));
        window.location.href = `/projects?viewProjectId=${projData.data.id}`;
      } else {
        alert(projData.error || 'Failed to convert project');
      }
    } catch (err) {
      console.error(err);
      alert('Error converting quotation to project');
    } finally {
      setIsConverting(false);
    }
  };

  const handleDeleteQuotation = async (quote: Quotation) => {
    if (!confirm(`Are you sure you want to delete quotation "${quote.quotationNumber}" for ${quote.clientBusiness}? This action cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/quotations?id=${quote.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setQuotations(prev => prev.filter(q => q.id !== quote.id));
        setActionAlert(`Quotation ${quote.quotationNumber} deleted.`);
        setTimeout(() => setActionAlert(null), 3500);
      } else {
        alert(data.error || 'Failed to delete quotation');
      }
    } catch (e) {
      console.error(e);
      alert('Error deleting quotation');
    }
  };

  if (!canViewFinancials) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-4 max-w-xl mx-auto my-12 shadow-sm">
        <div className="w-14 h-14 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-black text-slate-900">Restricted Module: Quotations & Commercials</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Quotation generation, pricing structures, and commercial deal values are restricted to Admin/Owner and Account Managers under Phase 1 RBAC isolation rules.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-5 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
        <h1 className="text-base sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-1.5 sm:gap-2">
          <FileSpreadsheet className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 shrink-0" />
          <span>Quotations</span>
        </h1>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-[11px] sm:text-xs font-bold shadow-md shadow-orange-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Quotation</span>
        </button>
      </div>

      {/* Action Banner */}
      {actionAlert && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{actionAlert}</span>
        </div>
      )}

      {/* Engine Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
        <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm min-w-0">
          <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block truncate">Quotations Issued</span>
          <div className="mt-1 text-base sm:text-2xl font-black text-slate-900">
            {quotations.length} Proposals
          </div>
          <span className="text-[10px] sm:text-[11px] text-orange-600 font-bold block truncate">Auto-increment active</span>
        </div>

        <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm min-w-0">
          <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block truncate">Quoted Pipeline</span>
          <div className="mt-1 text-base sm:text-2xl font-black text-slate-900">
            ₹{quotations.reduce((sum, q) => sum + q.totalAmount, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium block truncate">Active proposals in INR</span>
        </div>

        <div className="col-span-2 sm:col-span-1 p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm min-w-0">
          <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block truncate">GST Liability Reserved</span>
          <div className="mt-1 text-base sm:text-2xl font-black text-emerald-600">
            ₹{quotations.reduce((sum, q) => sum + (q.internalTaxCalculated || 0), 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[10px] sm:text-[11px] text-emerald-700 font-bold block truncate">18% GST tax liability component</span>
        </div>
      </div>

      {/* Quotations List Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Receipt className="w-5 h-5 text-orange-600" />
              Issued Quotation Directory
            </h2>
            <p className="text-xs text-slate-500">
              Complete history of client proposals, milestone terms, and WhatsApp dispatch logs.
            </p>
          </div>
        </div>

        {/* Mobile Card View (No Horizontal Scroll) */}
        <div className="md:hidden divide-y divide-slate-100">
          {quotations.map((quote) => (
            <div key={`mob-${quote.id}`} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono font-black text-orange-600 text-xs">{quote.quotationNumber}</span>
                  <div className="font-bold text-slate-900 text-sm truncate">{quote.clientBusiness}</div>
                  <div className="text-[11px] text-slate-500">{quote.clientContact} • {quote.clientPhone}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono font-black text-slate-900 text-sm">{formatCurrency(quote.totalAmount, activeOrganization)}</div>
                  <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded border ${quote.status === 'ACCEPTED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                    {quote.status}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                <span className="text-[10px] text-slate-500 truncate max-w-[160px]">{quote.paymentTerms || 'No milestone terms'}</span>
                <div className="flex items-center gap-1.5 ml-auto">
                  <button onClick={() => setPreviewQuotation(quote)} className="p-1.5 rounded-lg bg-slate-100 text-slate-700" title="View"><Eye className="w-3.5 h-3.5" /></button>
                  <button onClick={() => openEditQuotation(quote)} className="p-1.5 rounded-lg bg-orange-50 text-orange-700 border border-orange-200" title="Edit"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleSendWhatsApp(quote)} className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200" title="WhatsApp"><Send className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleDeleteQuotation(quote)} className="p-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
              <tr>
                <th className="py-3 px-4">Quote #</th>
                <th className="py-3 px-4">Client / Brand</th>
                <th className="py-3 px-4">Tax Structure</th>
                <th className="py-3 px-4 text-right">Subtotal (₹)</th>
                <th className="py-3 px-4 text-right">Grand Total (₹)</th>
                <th className="py-3 px-4">Payment Milestones</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quotations.map((quote) => (
                <tr key={quote.id} className="hover:bg-orange-50/30 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-orange-600 whitespace-nowrap">
                    {quote.quotationNumber}
                    {quote.recoveredFrom && (
                      <span className="block text-[10px] text-emerald-600 font-sans font-semibold">
                        Recovered from {quote.recoveredFrom}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{quote.clientBusiness}</div>
                    <div className="text-[11px] text-slate-500">{quote.clientContact} • {quote.clientPhone}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    {quote.gstType === 'ADDITIONAL_18' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                        +18% GST (₹{quote.taxAmount.toLocaleString('en-IN')})
                      </span>
                    )}
                    {quote.gstType === 'INCLUSIVE_18' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                        18% GST Inclusive ({formatCurrency(quote.internalTaxCalculated, activeOrganization)} tax)
                      </span>
                    )}
                    {quote.gstType === 'NO_GST' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        No GST (0%)
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-700">
                    {formatCurrency(quote.subtotal, activeOrganization)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-black text-slate-900 text-sm">
                    {formatCurrency(quote.totalAmount, activeOrganization)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="text-[11px] font-medium text-slate-700 block max-w-xs truncate" title={quote.paymentTerms || 'No milestone terms'}>
                      {quote.paymentTerms || <span className="text-slate-400">No milestone terms</span>}
                    </span>
                    {quote.lateFeeTerms && (
                      <span className="text-[10px] text-amber-600 font-bold block max-w-xs truncate" title={quote.lateFeeTerms}>
                        {quote.lateFeeTerms}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${quote.status === 'ACCEPTED'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                      {quote.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => setPreviewQuotation(quote)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                        title="View Quotation Preview"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => openEditQuotation(quote)}
                        className="p-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 transition-colors"
                        title="Edit Quotation"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteQuotation(quote)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors"
                        title="Delete Quotation"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleSendWhatsApp(quote)}
                        className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
                        title="Send via WhatsApp"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quotation Preview Modal */}
      {previewQuotation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-1.5 sm:p-4 overflow-hidden animate-fadeIn">
          <div id="printable-document" className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl text-slate-900 flex flex-col max-h-[94vh] overflow-hidden printable-document">
            {/* Top Control Bar (Hidden when printed) */}
            <div className="flex justify-between items-center px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 bg-slate-50 shrink-0 no-print">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 truncate">
                <FileSpreadsheet className="w-4 h-4 text-orange-600 shrink-0" />
                Quotation Preview
              </span>
              <button
                type="button"
                onClick={() => setPreviewQuotation(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 text-sm font-bold shrink-0"
                title="Close"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Document Container */}
            <div className="overflow-y-auto flex-1 p-3 sm:p-5 space-y-4 text-xs bg-white">
              {/* Dynamic Multi-Tenant Provider Header */}
              <UniversalDocumentHeader
                org={activeOrganization}
                documentTitle="COMMERCIAL QUOTATION"
                documentNumber={previewQuotation.quotationNumber}
                documentDate={new Date(previewQuotation.createdAt).toLocaleDateString()}
                validityNotice="Valid for 30 calendar days from issue date"
                statusLabel={previewQuotation.status}
                statusType={previewQuotation.status === 'ACCEPTED' ? 'success' : 'warning'}
                recoveredFrom={previewQuotation.recoveredFrom}
              />

              {/* Client Bill-To & Commercial Term Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/70 p-4 rounded-2xl border border-slate-200">
                <div>
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block">
                    Billed To / Client Recipient
                  </span>
                  <div className="font-black text-slate-900 text-sm mt-0.5">{previewQuotation.clientBusiness}</div>
                  <div className="text-slate-600 font-medium mt-0.5">{previewQuotation.clientContact}</div>
                  <div className="text-slate-600 font-mono">{previewQuotation.clientPhone}</div>
                  {previewQuotation.clientEmail && <div className="text-slate-500">{previewQuotation.clientEmail}</div>}
                </div>

                <div>
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block">
                    Commercial & Payment Milestones
                  </span>
                  <div className="font-bold text-slate-800 mt-0.5">
                    {previewQuotation.paymentTerms || <span className="text-slate-400 font-normal">Standard / No milestone schedule specified</span>}
                  </div>
                  {previewQuotation.lateFeeTerms && (
                    <div className="font-medium text-amber-700 mt-1 text-[11px]">
                      {previewQuotation.lateFeeTerms}
                    </div>
                  )}
                </div>
              </div>

              {/* Line Items Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[10px] tracking-wider">
                    <tr>
                      <th className="p-3">Deliverable / Scope Description</th>
                      <th className="p-3 text-center w-16">Qty</th>
                      <th className="p-3 text-right w-32">Rate ({activeOrganization?.currencySymbol || '₹'})</th>
                      <th className="p-3 text-right w-36">Amount ({activeOrganization?.currencySymbol || '₹'})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {previewQuotation.lineItems.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-800">{item.description}</td>
                        <td className="p-3 text-center font-mono">{item.quantity}</td>
                        <td className="p-3 text-right font-mono text-slate-700">{formatCurrency(item.unitPrice, activeOrganization)}</td>
                        <td className="p-3 text-right font-mono font-bold text-slate-900">{formatCurrency(item.amount, activeOrganization)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Financial Calculation Breakdown */}
              <div className="flex justify-end">
                <div className="w-72 space-y-2 text-xs font-mono bg-slate-50/60 p-4 rounded-xl border border-slate-200">
                  <div className="flex justify-between text-slate-600">
                    <span>Deliverables Subtotal:</span>
                    <span className="font-bold text-slate-900">{formatCurrency(previewQuotation.subtotal, activeOrganization)}</span>
                  </div>

                  {previewQuotation.gstType === 'ADDITIONAL_18' && (
                    <div className="flex justify-between text-blue-700 font-medium">
                      <span>{activeOrganization?.taxLabel || 'GST'} (+18%):</span>
                      <span className="font-bold">+{formatCurrency(previewQuotation.taxAmount, activeOrganization)}</span>
                    </div>
                  )}

                  {previewQuotation.gstType === 'INCLUSIVE_18' && (
                    <div className="flex justify-between text-purple-700 font-sans text-[11px]">
                      <span>{activeOrganization?.taxLabel || 'GST'} (18% Flat Included):</span>
                      <span className="font-bold">{formatCurrency(previewQuotation.internalTaxCalculated, activeOrganization)}</span>
                    </div>
                  )}

                  {previewQuotation.gstType === 'NO_GST' && (
                    <div className="flex justify-between text-slate-500 font-sans text-[11px]">
                      <span>Tax / Levy (0%):</span>
                      <span className="font-mono">{formatCurrency(0, activeOrganization)}</span>
                    </div>
                  )}

                  <div className="flex justify-between font-black text-slate-900 text-base pt-2.5 border-t border-slate-200 font-sans">
                    <span>Grand Total:</span>
                    <span className="text-orange-600 font-mono">{formatCurrency(previewQuotation.totalAmount, activeOrganization)}</span>
                  </div>
                </div>
              </div>

              {/* Dynamic Footer with Bank Details, Terms, and Dual Signatures */}
              <UniversalDocumentFooter
                org={activeOrganization}
                customTerms={previewQuotation.paymentTerms || ''}
                lateFeeClause={previewQuotation.lateFeeTerms || ''}
                clientName={previewQuotation.clientBusiness}
              />
            </div>

            {/* Bottom Actions Bar (no-print) */}
            <div className="flex flex-wrap justify-between items-center gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-200 bg-slate-50 shrink-0 no-print">
              <button
                type="button"
                onClick={() => setPreviewQuotation(null)}
                className="px-3 py-1.5 border border-slate-200 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-100 transition"
              >
                Close
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-bold transition flex items-center gap-1 border border-slate-300 whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-600" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[11px] font-bold transition flex items-center gap-1 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSendWhatsApp(previewQuotation)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Quotation Modal (Phase 3) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-1.5 sm:p-4 overflow-hidden animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl text-slate-900 flex flex-col max-h-[94vh] overflow-hidden">
            <form onSubmit={handleCreateQuotation} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              {/* Fixed Header */}
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 bg-white shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">New Quotation</h2>
                    <p className="hidden sm:block text-[11px] text-slate-500">
                      Auto-numbered (`Quotation - 0{quotations.length + 1}`)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 text-sm font-bold transition-colors cursor-pointer shrink-0"
                  title="Close"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="overflow-y-auto flex-1 p-3 sm:p-4 space-y-3">
                {/* Client & Lead Selection */}
                <div className="p-2.5 sm:p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-bold text-slate-700">1. Client Details</div>
                    <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5 text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => setClientType('B2C')}
                        className={`px-3 py-1 rounded-lg transition cursor-pointer ${clientType === 'B2C' ? 'bg-orange-500 text-white' : 'text-slate-600 hover:text-slate-900'}`}
                      >
                        Individual (B2C)
                      </button>
                      <button
                        type="button"
                        onClick={() => setClientType('B2B')}
                        className={`px-3 py-1 rounded-lg transition cursor-pointer ${clientType === 'B2B' ? 'bg-orange-500 text-white' : 'text-slate-600 hover:text-slate-900'}`}
                      >
                        Business (B2B)
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">Import from Lead (Optional)</label>
                      <select
                        value={selectedLeadId}
                        onChange={(e) => handleSelectLeadChange(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-semibold"
                      >
                        <option value="">-- Direct Entry (No Lead Required) --</option>
                        {leads.map(l => (
                          <option key={l.id} value={l.id}>[{l.leadStage}] {l.businessName} - {l.leadName}</option>
                        ))}
                      </select>
                    </div>

                    {clientType === 'B2B' ? (
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">Company / Business Name *</label>
                        <input
                          type="text"
                          required
                          value={clientBusiness}
                          onChange={(e) => setClientBusiness(e.target.value)}
                          placeholder="e.g. Acme Events Pvt Ltd"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">Customer Full Name *</label>
                        <input
                          type="text"
                          required
                          value={clientContact}
                          onChange={(e) => {
                            setClientContact(e.target.value);
                            setClientBusiness(e.target.value);
                          }}
                          placeholder="e.g. Hema / Ananya Sharma"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {clientType === 'B2B' && (
                      <>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Contact Person *</label>
                          <input
                            type="text"
                            required
                            value={clientContact}
                            onChange={(e) => setClientContact(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">GSTIN / GST Number (Optional)</label>
                          <input
                            type="text"
                            value={clientGstin}
                            onChange={(e) => setClientGstin(e.target.value)}
                            placeholder="e.g. 33AABCU9603R1ZM"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>
                      </>
                    )}

                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">WhatsApp Phone *</label>
                      <input
                        type="tel"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">Email</label>
                      <input
                        type="email"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Line Items & Catalogue Picker */}
                {renderLineItemsBuilder('create')}

                {/* Dynamic GST Selector (Phase 3 Core) */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    3. Dynamic GST Rate Configuration:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label
                      onClick={() => setGstType('ADDITIONAL_18')}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${gstType === 'ADDITIONAL_18'
                        ? 'border-orange-500 bg-orange-50/70 ring-2 ring-orange-400/30'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                        }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-slate-900">+18% Additional GST</span>
                        <input
                          type="radio"
                          checked={gstType === 'ADDITIONAL_18'}
                          onChange={() => setGstType('ADDITIONAL_18')}
                          className="text-orange-600"
                        />
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Subtotal + 18% Tax = Grand Total (transparent tax breakdown displayed to client).
                      </p>
                    </label>

                    <label
                      onClick={() => setGstType('INCLUSIVE_18')}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${gstType === 'INCLUSIVE_18'
                        ? 'border-orange-500 bg-orange-50/70 ring-2 ring-orange-400/30'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                        }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-slate-900">18% Inclusive GST</span>
                        <input
                          type="radio"
                          checked={gstType === 'INCLUSIVE_18'}
                          onChange={() => setGstType('INCLUSIVE_18')}
                          className="text-orange-600"
                        />
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Flat rate shown to client. Internal tax (18/118) tracked for government compliance.
                      </p>
                    </label>

                    <label
                      onClick={() => setGstType('NO_GST')}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${gstType === 'NO_GST'
                        ? 'border-orange-500 bg-orange-50/70 ring-2 ring-orange-400/30'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                        }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-slate-900">No GST (0%)</span>
                        <input
                          type="radio"
                          checked={gstType === 'NO_GST'}
                          onChange={() => setGstType('NO_GST')}
                          className="text-orange-600"
                        />
                      </div>
                      <p className="text-[11px] text-slate-500">
                        No GST line item shown/charged to client. Internal 18% GST (18/118) tracked for company accounting.
                      </p>
                    </label>
                  </div>
                </div>

                {/* Payment Milestones & 2% Late Fee Terms */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className="text-xs font-bold text-slate-700">Milestone Payment Terms (Optional)</label>
                      <button
                        type="button"
                        onClick={() => setIsAddingCustomTerm(prev => !prev)}
                        className="text-[10px] font-bold text-orange-700 hover:text-orange-900 bg-orange-50 hover:bg-orange-100 px-2 py-0.5 rounded-md border border-orange-200 cursor-pointer shrink-0"
                      >
                        {isAddingCustomTerm ? 'Cancel' : '+ Customisable Term'}
                      </button>
                    </div>
                    {isAddingCustomTerm ? (
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          autoFocus
                          placeholder="e.g. 25% Booking / 75% On Event Day"
                          value={newCustomTermText}
                          onChange={(e) => setNewCustomTermText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveCustomPaymentTerm('create');
                            }
                          }}
                          className="flex-1 min-w-0 bg-white border border-orange-300 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveCustomPaymentTerm('create')}
                          disabled={!newCustomTermText.trim()}
                          className="px-3 py-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    ) : (
                      <select
                        value={paymentTerms}
                        onChange={(e) => setPaymentTerms(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-semibold"
                      >
                        <option value="">-- None / Not Applicable (Optional) --</option>
                        {allPaymentTermOptions.map((p, idx) => (
                          <option key={idx} value={p}>{p}</option>
                        ))}
                        {paymentTerms && !allPaymentTermOptions.includes(paymentTerms) && (
                          <option value={paymentTerms}>{paymentTerms}</option>
                        )}
                      </select>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className="text-xs font-bold text-slate-700">Late Penalty Clause (Optional)</label>
                      {lateFeeTerms ? (
                        <button
                          type="button"
                          onClick={() => setLateFeeTerms('')}
                          className="text-[10px] font-bold text-slate-500 hover:text-rose-600 cursor-pointer"
                        >
                          Clear
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setLateFeeTerms(SUGGESTED_LATE_FEE)}
                          className="text-[10px] font-bold text-orange-700 hover:text-orange-900 bg-orange-50 hover:bg-orange-100 px-2 py-0.5 rounded-md border border-orange-200 cursor-pointer shrink-0"
                        >
                          + 2%/wk Preset
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="Optional — leave blank if not needed"
                      value={lateFeeTerms}
                      onChange={(e) => setLateFeeTerms(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                {/* Live Totals Card */}
                {renderBillingSummaryCard(subtotal, taxAmount, internalTax, grandTotal, gstType)}
              </div>

              {/* Fixed Footer */}
              <div className="flex items-center justify-end gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-200 bg-slate-50 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-xs font-bold shadow-sm transition-all disabled:opacity-60 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5 shrink-0" />
                  <span>{submitting ? 'Saving...' : 'Create Quotation'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Quotation Modal */}
      {isEditModalOpen && editingQuotation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-1.5 sm:p-4 overflow-hidden animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl text-slate-900 flex flex-col max-h-[94vh] overflow-hidden">
            <form onSubmit={handleUpdateQuotation} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              {/* Fixed Header */}
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 bg-white shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                    <Pencil className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">Edit {editingQuotation.quotationNumber}</h2>
                    <p className="hidden sm:block text-[11px] text-slate-500">
                      Update deliverables, GST calculation, and status.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setIsEditModalOpen(false); setEditingQuotation(null); }}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 text-sm font-bold transition-colors cursor-pointer shrink-0"
                  title="Close"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="overflow-y-auto flex-1 p-3 sm:p-4 space-y-3">
                {/* Client Info */}
                <div className="p-2.5 sm:p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-slate-700">1. Customer / Client Contact & Status:</div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                      {editClientBusiness && editClientContact && editClientBusiness.trim().toLowerCase() !== editClientContact.trim().toLowerCase() ? 'B2B Business' : 'B2C Individual'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {editClientBusiness && editClientContact && editClientBusiness.trim().toLowerCase() !== editClientContact.trim().toLowerCase() ? (
                      <>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Company / Business Name *</label>
                          <input
                            type="text"
                            required
                            value={editClientBusiness}
                            onChange={(e) => setEditClientBusiness(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-semibold"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Contact Person *</label>
                          <input
                            type="text"
                            required
                            value={editClientContact}
                            onChange={(e) => setEditClientContact(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">Customer Full Name *</label>
                        <input
                          type="text"
                          required
                          value={editClientContact || editClientBusiness}
                          onChange={(e) => {
                            setEditClientContact(e.target.value);
                            setEditClientBusiness(e.target.value);
                          }}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-semibold"
                        />
                      </div>
                    )}
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">Quotation Status</label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as any)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="DRAFT">DRAFT</option>
                        <option value="SENT">SENT</option>
                        <option value="ACCEPTED">ACCEPTED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">WhatsApp Phone *</label>
                      <input
                        type="tel"
                        required
                        value={editClientPhone}
                        onChange={(e) => setEditClientPhone(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">Email Address</label>
                      <input
                        type="email"
                        value={editClientEmail}
                        onChange={(e) => setEditClientEmail(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Line Items & Catalogue Picker */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  {renderLineItemsBuilder('edit')}
                </div>

                {/* GST & Terms */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">3. Indian GST Tax Structure</label>
                    <select
                      value={editGstType}
                      onChange={(e) => setEditGstType(e.target.value as GSTType)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="ADDITIONAL_18">+18% Additional GST (Added on top of deliverables)</option>
                      <option value="INCLUSIVE_18">18% Inclusive GST (Included in total quotation amount)</option>
                      <option value="NO_GST">No GST (0% Client Billed • 18% Internal Statutory Tax Tracked)</option>
                    </select>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold text-slate-700">4. Milestone Payment Terms (Optional)</label>
                      <button
                        type="button"
                        onClick={() => setIsAddingCustomTerm(prev => !prev)}
                        className="text-[10px] font-bold text-orange-700 hover:text-orange-900 bg-orange-50 hover:bg-orange-100 px-2 py-0.5 rounded-md border border-orange-200 cursor-pointer shrink-0"
                      >
                        {isAddingCustomTerm ? 'Cancel' : '+ Customisable Term'}
                      </button>
                    </div>
                    {isAddingCustomTerm ? (
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          autoFocus
                          placeholder="e.g. 25% Booking / 75% On Event Day"
                          value={newCustomTermText}
                          onChange={(e) => setNewCustomTermText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveCustomPaymentTerm('edit');
                            }
                          }}
                          className="flex-1 min-w-0 bg-white border border-orange-300 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveCustomPaymentTerm('edit')}
                          disabled={!newCustomTermText.trim()}
                          className="px-3 py-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    ) : (
                      <select
                        value={editPaymentTerms}
                        onChange={(e) => setEditPaymentTerms(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="">-- None / Not Applicable (Optional) --</option>
                        {allPaymentTermOptions.map((t, i) => (
                          <option key={i} value={t}>{t}</option>
                        ))}
                        {editPaymentTerms && !allPaymentTermOptions.includes(editPaymentTerms) && (
                          <option value={editPaymentTerms}>{editPaymentTerms}</option>
                        )}
                      </select>
                    )}

                    <div className="pt-1 border-t border-slate-200/70">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="text-[11px] font-bold text-slate-600">Late Penalty Clause (Optional)</label>
                        {editLateFeeTerms ? (
                          <button
                            type="button"
                            onClick={() => setEditLateFeeTerms('')}
                            className="text-[10px] font-bold text-slate-500 hover:text-rose-600 cursor-pointer"
                          >
                            Clear
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setEditLateFeeTerms(SUGGESTED_LATE_FEE)}
                            className="text-[10px] font-bold text-orange-700 hover:text-orange-900 bg-orange-50 hover:bg-orange-100 px-2 py-0.5 rounded-md border border-orange-200 cursor-pointer shrink-0"
                          >
                            + 2%/wk Preset
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Optional — leave blank if not needed"
                        value={editLateFeeTerms}
                        onChange={(e) => setEditLateFeeTerms(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Financial Summary */}
                {renderBillingSummaryCard(editSubtotal, editTaxAmount, editInternalTax, editGrandTotal, editGstType)}

              </div>

              {/* Fixed Footer */}
              <div className="flex items-center justify-end gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-200 bg-slate-50 shrink-0">
                <button
                  type="button"
                  onClick={() => { setIsEditModalOpen(false); setEditingQuotation(null); }}
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-xs font-bold shadow-sm transition-all disabled:opacity-60 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5 shrink-0" />
                  <span>{submitting ? 'Updating...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          AUTO CONVERT TO PROJECT MODAL (When Quotation is created / accepted)
         ========================================================================= */}
      {showConvertModal && quotationToConvert && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-1.5 sm:p-4 backdrop-blur-sm overflow-hidden animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl flex flex-col max-h-[94vh] overflow-hidden text-slate-900">
            {/* Fixed Header */}
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 bg-white shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <FolderKanban className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">Add to Projects?</h3>
                  <p className="hidden sm:block text-[11px] text-slate-400">Convert quotation into active project</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setShowConvertModal(false); setQuotationToConvert(null); }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 text-sm font-bold transition-colors cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto flex-1 p-3 sm:p-4 space-y-2.5 text-xs">
              <p className="text-xs text-slate-600 leading-snug">
                Convert <strong className="text-slate-800">{quotationToConvert.quotationNumber}</strong> for <strong className="text-slate-800">{quotationToConvert.clientBusiness}</strong> into an active Project?
              </p>

              <div className="bg-slate-50 p-2.5 sm:p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Total Contract:</span>
                  <span className="font-mono font-black text-slate-900">₹{quotationToConvert.totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Advance (40%):</span>
                  <span className="font-mono font-bold text-amber-700">₹{Math.round(quotationToConvert.totalAmount * 0.4).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Milestones:</span>
                  <span className="font-bold text-slate-800">{(quotationToConvert.lineItems || []).length} items</span>
                </div>
              </div>
            </div>

            {/* Fixed Footer */}
            <div className="flex items-center justify-end gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-200 bg-slate-50 shrink-0">
              <button
                type="button"
                onClick={() => { setShowConvertModal(false); setQuotationToConvert(null); }}
                className="px-3 py-1.5 border border-slate-200 text-slate-700 font-bold text-xs rounded-lg hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                Keep Here
              </button>
              <button
                type="button"
                onClick={handleConfirmConvertToProject}
                disabled={isConverting}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg shadow-sm disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {isConverting ? 'Creating...' : 'Yes, Add Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function QuotationsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading Quotations Engine...</div>}>
      <QuotationContent />
    </Suspense>
  );
}
