import { NextResponse } from 'next/server';
import { DataService } from '@/lib/dataService';
import { MARKETPLACE_CATEGORIES, MARKETPLACE_ZONES } from '@/lib/marketplaceCategories';
import { getRentalDayAvailability, isActiveBlockingReservation } from '@/lib/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;
    const subcategory = searchParams.get('subcategory') || undefined;
    const zone = searchParams.get('zone') || searchParams.get('city') || undefined;
    const query = searchParams.get('query')?.toLowerCase().trim() || undefined;
    const domain = searchParams.get('domain') || undefined;
    const orgId = searchParams.get('orgId') || undefined;
    const minPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined;
    const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;

    // Get all organizations, service catalog items, and anonymized rental occupancy
    const allOrgs = DataService.getOrganizations();
    const allServices = DataService.getAllServiceCatalog();
    const allReservations = DataService.getRentalReservations();
    const todayStr = new Date().toISOString().split('T')[0];

    // Map organization details for fast lookup
    const orgMap = new Map(allOrgs.map(o => [o.id, o]));

    // Enrich services with provider details + live remaining stock (zero customer PII)
    let enrichedServices = allServices.map(srv => {
      const org = orgMap.get(srv.organizationId);
      const orgRating = org?.rating || 4.85;
      const orgReviews = org?.reviewsCount || 42;
      let rentalStockMeta = {};
      if (srv.itemType === 'RENTAL_PRODUCT') {
        const totalStock = Math.max(1, Number(srv.availableStock || 1));
        const prodRes = allReservations
          .filter(r => r.productId === srv.id && (isActiveBlockingReservation(r.status) || r.status === 'PENDING_APPROVAL'))
          .map(r => ({
            pickupDate: r.pickupDate,
            pickupTime: r.pickupTime || '10:00',
            returnDate: r.returnDate,
            returnTime: r.returnTime || '18:00',
            quantity: Math.max(1, Number(r.quantity) || 1),
            status: r.status
          }));
        const todayAvail = getRentalDayAvailability(prodRes, totalStock, todayStr);
        rentalStockMeta = {
          availableStock: totalStock,
          remainingStockToday: todayAvail.remainingQty,
          bookedStockToday: todayAvail.bookedQty,
          pendingRequestsToday: todayAvail.pendingQty
        };
      }
      return {
        ...srv,
        ...rentalStockMeta,
        providerName: org?.name || 'Verified Provider',
        providerSlug: org?.slug || 'provider',
        providerBusinessType: org?.businessType || 'GENERAL_SERVICES',
        providerCity: org?.city || 'Theni',
        providerZone: org?.zone || org?.city || 'Theni',
        providerState: org?.state || 'Tamil Nadu',
        providerAddress: org?.address || '',
        providerGoogleMapUrl: org?.googleMapUrl || '',
        providerPhone: org?.phone || '',
        providerEmail: org?.email || '',
        providerLogo: org?.logoUrl || '/logo.png',
        providerCoverUrl: org?.coverUrl || 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1200',
        providerFacilities: org?.facilities || ['AC Waiting Area', 'Card & UPI Accepted', 'Verified Staff'],
        providerAbout: org?.about || org?.tagline || '',
        providerCurrency: org?.currency || 'INR',
        providerCurrencySymbol: org?.currencySymbol || '₹',
        rating: srv.rating || orgRating,
        reviewsCount: srv.reviewsCount || orgReviews,
        originalPrice: srv.originalPrice || (srv.basePrice > 0 ? Math.round(srv.basePrice * 1.35) : undefined),
        serviceMode: srv.serviceMode || (srv.category?.toLowerCase().includes('salon') ? 'IN_STORE' : 'AT_HOME')
      };
    });

    // 1. Filter by specific organization if requested
    if (orgId) {
      enrichedServices = enrichedServices.filter(s => s.organizationId === orgId);
    }

    // 2. Filter by Zone / City
    if (zone && zone !== 'ALL') {
      enrichedServices = enrichedServices.filter(s => 
        s.providerZone?.toLowerCase() === zone.toLowerCase() ||
        s.providerCity?.toLowerCase() === zone.toLowerCase()
      );
    }

    // 3. Filter by Category
    if (category && category !== 'ALL') {
      const matchedCat = MARKETPLACE_CATEGORIES.find(c => c.id === category || c.name.toLowerCase() === category.toLowerCase());
      enrichedServices = enrichedServices.filter(s => {
        if (matchedCat) {
          if (s.category?.toLowerCase() === matchedCat.name.toLowerCase()) return true;
          if (s.providerBusinessType?.toLowerCase() === matchedCat.id.toLowerCase()) return true;
          // check if service subcategory matches any of the category's subcategories
          if (matchedCat.subcategories.some(sub => sub.name.toLowerCase() === s.subcategory?.toLowerCase() || sub.id === s.subcategory)) return true;
        }
        return s.category?.toLowerCase() === category.toLowerCase() ||
               s.providerBusinessType?.toLowerCase() === category.toLowerCase();
      });
    }

    // 4. Filter by Subcategory
    if (subcategory && subcategory !== 'ALL') {
      enrichedServices = enrichedServices.filter(s => 
        s.subcategory?.toLowerCase() === subcategory.toLowerCase() ||
        s.subcategory?.toLowerCase().includes(subcategory.toLowerCase())
      );
    }

    // 5. Search query matching across service name, description, category, subcategory, deliverables, provider name, and keywords
    if (query) {
      enrichedServices = enrichedServices.filter(s => {
        const titleMatch = s.name.toLowerCase().includes(query);
        const descMatch = s.description?.toLowerCase().includes(query);
        const catMatch = s.category?.toLowerCase().includes(query);
        const subcatMatch = s.subcategory?.toLowerCase().includes(query);
        const providerMatch = s.providerName.toLowerCase().includes(query);
        const zoneMatch = s.providerZone?.toLowerCase().includes(query);
        const delivMatch = s.serviceDeliverables && s.serviceDeliverables.some(d => d.toLowerCase().includes(query));
        
        // Also check if query matches keywords in our category taxonomy
        const keywordMatch = MARKETPLACE_CATEGORIES.some(cat => 
          cat.subcategories.some(sub => 
            sub.keywords.some(k => k.includes(query) || query.includes(k)) &&
            (s.subcategory?.toLowerCase() === sub.name.toLowerCase() || s.category?.toLowerCase() === cat.name.toLowerCase())
          )
        );

        return titleMatch || descMatch || catMatch || subcatMatch || providerMatch || zoneMatch || delivMatch || keywordMatch;
      });
    }

    // 6. Price range filtering
    if (minPrice !== undefined && !isNaN(minPrice)) {
      enrichedServices = enrichedServices.filter(s => s.basePrice >= minPrice);
    }
    if (maxPrice !== undefined && !isNaN(maxPrice)) {
      enrichedServices = enrichedServices.filter(s => s.basePrice <= maxPrice);
    }

    // Filter organizations by zone / query
    let filteredOrgs = allOrgs.map(org => {
      const servicesCount = allServices.filter(s => s.organizationId === org.id).length;
      return {
        ...org,
        servicesCount,
        rating: org.rating || 4.9,
        reviewsCount: org.reviewsCount || 42
      };
    });

    if (zone && zone !== 'ALL') {
      filteredOrgs = filteredOrgs.filter(o => 
        o.zone?.toLowerCase() === zone.toLowerCase() ||
        o.city?.toLowerCase() === zone.toLowerCase()
      );
    }

    if (category && category !== 'ALL') {
      filteredOrgs = filteredOrgs.filter(o => o.businessType?.toLowerCase() === category.toLowerCase());
    }

    if (query) {
      filteredOrgs = filteredOrgs.filter(o => 
        o.name.toLowerCase().includes(query) ||
        o.tagline?.toLowerCase().includes(query) ||
        o.about?.toLowerCase().includes(query) ||
        o.city?.toLowerCase().includes(query) ||
        o.zone?.toLowerCase().includes(query)
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        services: enrichedServices,
        organizations: filteredOrgs,
        categories: MARKETPLACE_CATEGORIES,
        zones: MARKETPLACE_ZONES,
        totalServices: enrichedServices.length,
        totalProviders: filteredOrgs.length
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
