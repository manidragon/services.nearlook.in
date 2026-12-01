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
    const {
      id,
      status,
      depositStatus,
      notes,
      advancePaid,
      balanceDue,
      deductionAmount,
      refundedAmount,
      paymentMethod,
      settledAt,
      delayReason,
      collectAmount
    } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Reservation ID is required' }, { status: 400 });
    }
    const updated = DataService.updateRentalReservationStatus(id, {
      ...(status ? { status } : {}),
      ...(depositStatus ? { depositStatus } : {}),
      ...(notes !== undefined ? { notes } : {}),
      ...(delayReason !== undefined ? { delayReason } : {}),
      ...(advancePaid !== undefined ? { advancePaid: Number(advancePaid) } : {}),
      ...(balanceDue !== undefined ? { balanceDue: Number(balanceDue) } : {}),
      ...(deductionAmount !== undefined ? { deductionAmount: Number(deductionAmount) } : {}),
      ...(refundedAmount !== undefined ? { refundedAmount: Number(refundedAmount) } : {}),
      ...(paymentMethod !== undefined ? { paymentMethod } : {}),
      ...(settledAt !== undefined ? { settledAt } : {})
    });
    if (collectAmount && Number(collectAmount) > 0 && updated) {
      try {
        DataService.addPaymentReceipt({
          organizationId: updated.organizationId,
          invoiceId: updated.id,
          projectId: updated.projectId || updated.id,
          clientId: updated.clientId || updated.id,
          clientName: updated.customerName,
          projectTitle: `Rental: ${updated.productTitle}`,
          milestoneLabel: 'Rental Balance Collection',
          amount: Number(collectAmount),
          paymentMethod: paymentMethod || 'UPI / Cash',
          paymentDate: new Date().toISOString().split('T')[0],
          notes: `Rental ${updated.pickupDate} to ${updated.returnDate}`
        } as any);
      } catch {}
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
