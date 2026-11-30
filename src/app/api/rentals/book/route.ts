import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      productId,
      organizationId,
      customerName,
      customerPhone,
      customerEmail,
      pickupDate,
      returnDate,
      notes
    } = body;

    if (!productId) {
      return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
    }
    if (!customerName || !customerPhone) {
      return NextResponse.json({ success: false, error: 'Customer Name and Phone number are required' }, { status: 400 });
    }
    if (!pickupDate || !returnDate) {
      return NextResponse.json({ success: false, error: 'Pickup date and return date are required' }, { status: 400 });
    }

    const product = DataService.getServiceById(productId);
    if (!product) {
      return NextResponse.json({ success: false, error: 'Rental product not found' }, { status: 404 });
    }

    const targetOrgId = organizationId || product.organizationId || getRequestOrgId(request);

    // Calculate days count
    const pDate = new Date(pickupDate);
    const rDate = new Date(returnDate);
    const diffMs = rDate.getTime() - pDate.getTime();
    const daysCount = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));

    const dailyRate = Number(product.rentalRate ?? product.basePrice ?? 0);
    const rentalAmount = daysCount * dailyRate;
    const securityDeposit = Number(product.securityDeposit ?? 0);
    const totalPayable = rentalAmount + securityDeposit;

    // 1. Create Rental Reservation record
    const reservation = DataService.createRentalReservation({
      organizationId: targetOrgId,
      productId: product.id,
      productTitle: product.name,
      sku: product.sku || '',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: (customerEmail || '').trim(),
      pickupDate,
      returnDate,
      daysCount,
      dailyRate,
      rentalAmount,
      securityDeposit,
      totalPayable,
      status: 'RESERVED',
      depositStatus: 'HELD',
      notes: notes || ''
    });

    // 2. Automatically create Lead in CRM for the provider
    try {
      DataService.addLead({
        leadName: customerName.trim(),
        whatsappNumber: customerPhone.trim(),
        email: (customerEmail || '').trim() || `${customerPhone.trim()}@rental-lead.in`,
        businessName: customerName.trim(),
        serviceType: 'RENTAL' as any,
        servicesInterested: [`Rental: ${product.name} (SKU: ${product.sku || 'N/A'})`],
        estimatedDealValue: totalPayable,
        leadStage: 'NEW',
        assignedTeam: 'CLIENT_SERVICING',
        source: 'MARKETPLACE' as any,
        organizationId: targetOrgId,
        notes: `Rental Reservation #${reservation.id} for "${product.name}" (${daysCount} day${daysCount > 1 ? 's' : ''}: ${pickupDate} to ${returnDate}). Daily Rate: ₹${dailyRate.toLocaleString('en-IN')}, Rent: ₹${rentalAmount.toLocaleString('en-IN')}, Refundable Deposit: ₹${securityDeposit.toLocaleString('en-IN')}, Total Payable: ₹${totalPayable.toLocaleString('en-IN')}. Notes: ${notes || 'None'}`
      });
    } catch (leadErr) {
      console.warn('Could not auto-create lead for rental reservation:', leadErr);
    }

    return NextResponse.json({
      success: true,
      data: reservation,
      message: `Reservation confirmed for ${product.name} from ${pickupDate} to ${returnDate}`
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
