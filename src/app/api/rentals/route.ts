import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const targetOrgId = searchParams.get('organizationId') || getRequestOrgId(request);
    const reservations = DataService.getRentalReservations(targetOrgId);
    return NextResponse.json({ success: true, data: reservations });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, status, depositStatus, notes } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Reservation ID is required' }, { status: 400 });
    }
    const updated = DataService.updateRentalReservationStatus(id, {
      ...(status ? { status } : {}),
      ...(depositStatus ? { depositStatus } : {}),
      ...(notes !== undefined ? { notes } : {})
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
