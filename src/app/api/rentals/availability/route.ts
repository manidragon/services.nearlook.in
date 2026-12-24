import { NextResponse } from 'next/server';
import { DataService } from '@/lib/dataService';
import { getRentalDayAvailability, isActiveBlockingReservation } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Anonymized public availability endpoint — exposes NO customer PII
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return NextResponse.json({ success: false, error: 'productId is required' }, { status: 400 });
    }

    const product = DataService.getServiceById(productId);
    if (!product) {
      return NextResponse.json({ success: false, error: 'Rental product not found' }, { status: 404 });
    }

    const totalStock = Math.max(1, Number(product.availableStock || 1));
    const orgReservations = DataService.getRentalReservations(product.organizationId);
    const relevant = orgReservations
      .filter(r => r.productId === productId && (isActiveBlockingReservation(r.status) || r.status === 'PENDING_APPROVAL'))
      .map(r => ({
        pickupDate: r.pickupDate,
        pickupTime: r.pickupTime || '10:00',
        returnDate: r.returnDate,
        returnTime: r.returnTime || '18:00',
        quantity: Math.max(1, Number(r.quantity) || 1),
        status: r.status
      }));

    const todayStr = new Date().toISOString().split('T')[0];
    const todayAvail = getRentalDayAvailability(relevant, totalStock, todayStr);

    return NextResponse.json({
      success: true,
      data: {
        productId,
        totalStock,
        remainingToday: todayAvail.remainingQty,
        bookedToday: todayAvail.bookedQty,
        pendingToday: todayAvail.pendingQty,
        reservations: relevant
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
