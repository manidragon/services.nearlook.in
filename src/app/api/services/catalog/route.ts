import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';
import { getPrebuiltServicesForCategory } from '@/lib/marketplaceCategories';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all');
    const id = searchParams.get('id');
    const suggestions = searchParams.get('suggestions');
    const category = searchParams.get('category');
    const subcategory = searchParams.get('subcategory');

    // Return category-scoped prebuilt service suggestions
    if (suggestions === 'true' && category) {
      const list = getPrebuiltServicesForCategory(category, subcategory || undefined);
      return NextResponse.json({ success: true, data: list });
    }

    if (id) {
      const item = DataService.getServiceById(id);
      if (!item) {
        return NextResponse.json({ success: false, error: 'Service item not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: item });
    }

    if (all === 'true') {
      const allServices = DataService.getAllServiceCatalog();
      return NextResponse.json({ success: true, data: allServices });
    }

    const targetOrgId = searchParams.get('organizationId') || getRequestOrgId(request);
    const services = DataService.getServiceCatalog(targetOrgId);
    return NextResponse.json({ success: true, data: services });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const targetOrgId = body.organizationId || getRequestOrgId(request);
    if (!targetOrgId) {
      return NextResponse.json({ success: false, error: 'Active organization ID is required to save a service.' }, { status: 400 });
    }

    // Support bulk insertion of multiple selected prebuilt services
    if (Array.isArray(body.items)) {
      const createdItems = [];
      for (const item of body.items) {
        if (item.name && item.category) {
          const startingPrice = Number(item.startingPriceAt ?? item.basePrice ?? 0);
          const newItem = DataService.createServiceItem({
            ...item,
            basePrice: startingPrice,
            startingPriceAt: startingPrice,
            organizationId: targetOrgId
          });
          createdItems.push(newItem);
        }
      }
      return NextResponse.json({ success: true, data: createdItems });
    }

    if (!body.name || !body.category) {
      return NextResponse.json({ success: false, error: 'Service name and category are required' }, { status: 400 });
    }

    const startingPrice = Number(body.startingPriceAt ?? body.basePrice ?? body.rentalRate ?? 0);
    const newItem = DataService.createServiceItem({ 
      ...body, 
      basePrice: startingPrice,
      startingPriceAt: startingPrice,
      organizationId: targetOrgId 
    });
    return NextResponse.json({ success: true, data: newItem });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Service item ID is required' }, { status: 400 });
    }

    const updated = DataService.updateServiceItem(id, updates);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Service item ID is required' }, { status: 400 });
    }

    const success = DataService.deleteServiceItem(id);
    return NextResponse.json({ success });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
