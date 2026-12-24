import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';
import { calculateRentalCharge, getRentalRemainingForRange } from '@/lib/types';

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
      collectAmount,
      securityDeposit,
      quantity,
      rentalAmount
    } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Reservation ID is required' }, { status: 400 });
    }

    const existing = DataService.getRentalReservations().find(r => r.id === id);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Rental reservation not found' }, { status: 404 });
    }

    const nextQty = quantity !== undefined ? Math.max(1, Math.floor(Number(quantity) || 1)) : Math.max(1, Number(existing.quantity) || 1);
    const nextDeposit = securityDeposit !== undefined && securityDeposit !== '' && securityDeposit !== null
      ? Math.max(0, Number(securityDeposit) || 0)
      : Math.max(0, Number(existing.securityDeposit) || 0);
    const nextRentalAmount = rentalAmount !== undefined && rentalAmount !== '' && rentalAmount !== null
      ? Math.max(0, Number(rentalAmount) || 0)
      : Math.max(0, Number(existing.rentalAmount) || 0);
    const nextTotalPayable = nextRentalAmount + nextDeposit;
    const nextAdvPaid = advancePaid !== undefined ? Math.max(0, Number(advancePaid) || 0) : Math.max(0, Number(existing.advancePaid) || 0);
    const nextBalanceDue = balanceDue !== undefined ? Math.max(0, Number(balanceDue) || 0) : Math.max(0, nextTotalPayable - nextAdvPaid);

    const isApprovingNow = existing.status === 'PENDING_APPROVAL' && status === 'RESERVED';
    const isCancellingNow = status === 'CANCELLED' && existing.status !== 'CANCELLED';

    // Re-validate stock availability before approving a pending request
    if (isApprovingNow) {
      const product = DataService.getServiceById(existing.productId);
      const totalStock = Math.max(1, Number(product?.availableStock || 1));
      const orgReservations = DataService.getRentalReservations(existing.organizationId).filter(
        r => r.productId === existing.productId
      );
      const rangeCheck = getRentalRemainingForRange(
        orgReservations,
        totalStock,
        existing.pickupDate,
        existing.returnDate,
        existing.pickupTime || '10:00',
        existing.returnTime || '18:00',
        existing.id
      );
      if (nextQty > rangeCheck.remainingQty) {
        return NextResponse.json(
          {
            success: false,
            error:
              rangeCheck.remainingQty === 0
                ? `Cannot approve: All ${totalStock} pc(s) are already reserved/out on ${existing.pickupDate} → ${existing.returnDate}.`
                : `Cannot approve ${nextQty} pc(s): Only ${rangeCheck.remainingQty} of ${totalStock} left on ${existing.pickupDate} → ${existing.returnDate}.`
          },
          { status: 400 }
        );
      }
    }

    const updated = DataService.updateRentalReservationStatus(id, {
      ...(status ? { status } : {}),
      ...(depositStatus ? { depositStatus } : (securityDeposit !== undefined && nextDeposit === 0 ? { depositStatus: 'REFUNDED' } : {})),
      ...(notes !== undefined ? { notes } : {}),
      ...(delayReason !== undefined ? { delayReason } : {}),
      ...(quantity !== undefined ? { quantity: nextQty } : {}),
      ...(rentalAmount !== undefined ? { rentalAmount: nextRentalAmount } : {}),
      ...(securityDeposit !== undefined ? { securityDeposit: nextDeposit } : {}),
      ...(securityDeposit !== undefined || rentalAmount !== undefined || quantity !== undefined
        ? { totalPayable: nextTotalPayable, balanceDue: nextBalanceDue }
        : {}),
      ...(advancePaid !== undefined ? { advancePaid: nextAdvPaid } : {}),
      ...(balanceDue !== undefined ? { balanceDue: nextBalanceDue } : {}),
      ...(deductionAmount !== undefined ? { deductionAmount: Number(deductionAmount) } : {}),
      ...(refundedAmount !== undefined ? { refundedAmount: Number(refundedAmount) } : {}),
      ...(paymentMethod !== undefined ? { paymentMethod } : {}),
      ...(settledAt !== undefined ? { settledAt } : {})
    });

    // When provider accepts a PENDING_APPROVAL request, create Master Invoice (revenue + separate deposit liability) & sync client
    if (isApprovingNow && updated) {
      try {
        const allClients = DataService.getClients(updated.organizationId);
        let matchedClient: any = allClients.find(
          (c: any) =>
            (updated.clientId && c.id === updated.clientId) ||
            (c.businessName && c.businessName.toLowerCase() === updated.customerName.toLowerCase())
        );
        if (!matchedClient) {
          matchedClient = DataService.addClient({
            organizationId: updated.organizationId,
            businessName: updated.customerName,
            contactName: updated.customerName,
            whatsappNumber: updated.customerPhone || '9999999999',
            email: updated.customerEmail || `${updated.customerName.toLowerCase().replace(/[^a-z0-9]/g, '')}@client.local`,
            clientType: 'ONE_TIME_PROJECT',
            status: 'ACTIVE',
            monthlyRetainerAmount: 0,
            billingCycleDay: 1
          });
        }

        const product = DataService.getServiceById(updated.productId);
        const calc = product
          ? calculateRentalCharge(product, updated.pickupDate, updated.returnDate, updated.pickupTime, updated.returnTime)
          : null;
        const qtySuffix = nextQty > 1 ? ` × ${nextQty} pcs` : '';

        DataService.createInvoice({
          organizationId: updated.organizationId,
          projectId: updated.projectId || updated.id,
          clientId: matchedClient.id,
          projectTitle: `Rental: ${updated.productTitle}${qtySuffix} (${updated.pickupDate} → ${updated.returnDate})`,
          type: 'RENTAL_BOOKING',
          subtotal: nextRentalAmount,
          securityDeposit: nextDeposit,
          gstType: 'NO_GST',
          dueDate: updated.returnDate,
          installments: [
            {
              id: `inst-${Date.now()}`,
              label: `Rental Charge (${calc ? calc.durationLabel : `${updated.daysCount}d`}${qtySuffix})`,
              amount: nextRentalAmount,
              paidAmount: 0,
              dueDate: updated.returnDate,
              status: 'PENDING'
            }
          ]
        });

        DataService.updateRentalReservationStatus(updated.id, { clientId: matchedClient.id });
      } catch (invErr) {
        console.warn('Could not create invoice upon rental approval:', invErr);
      }
    }

    // Sync linked Lead status on Accept or Reject/Cancel
    try {
      const allLeads = DataService.getLeads(existing.organizationId);
      const linkedLead = allLeads.find(
        l => (existing.leadId && l.id === existing.leadId) || l.rentalReservationId === existing.id
      );
      if (linkedLead) {
        const nextReq = {
          ...(linkedLead.rentalRequest || {
            productId: existing.productId,
            productTitle: existing.productTitle,
            pickupDate: existing.pickupDate,
            pickupTime: existing.pickupTime,
            returnDate: existing.returnDate,
            returnTime: existing.returnTime,
            quantity: nextQty,
            rentalAmount: nextRentalAmount,
            securityDeposit: nextDeposit
          }),
          quantity: nextQty,
          rentalAmount: nextRentalAmount,
          securityDeposit: nextDeposit,
          status: status || existing.status
        };
        if (isApprovingNow) {
          DataService.updateLead(linkedLead.id, {
            leadStage: 'WON',
            estimatedDealValue: nextRentalAmount,
            rentalRequest: nextReq,
            notes: `${linkedLead.notes || ''}\n[APPROVED] Reserved ${nextQty} pc(s) • Deposit set to ₹${nextDeposit.toLocaleString('en-IN')}.`.trim()
          });
        } else if (isCancellingNow) {
          DataService.updateLead(linkedLead.id, {
            leadStage: 'LOST',
            rentalRequest: nextReq,
            notes: `${linkedLead.notes || ''}\n[CANCELLED/REJECTED] Dates ${existing.pickupDate} → ${existing.returnDate} released back to availability.`.trim()
          });
        } else if (securityDeposit !== undefined || quantity !== undefined || rentalAmount !== undefined) {
          DataService.updateLead(linkedLead.id, { rentalRequest: nextReq });
        }
      }
    } catch (leadErr) {
      console.warn('Could not sync linked lead for rental reservation:', leadErr);
    }

    if (collectAmount && Number(collectAmount) > 0 && updated) {
      try {
        const allClients = DataService.getClients(updated.organizationId);
        let matchedClient: any = allClients.find(
          (c: any) =>
            (updated.clientId && c.id === updated.clientId) ||
            (c.businessName && c.businessName.toLowerCase() === updated.customerName.toLowerCase())
        );
        if (!matchedClient) {
          matchedClient = DataService.addClient({
            organizationId: updated.organizationId,
            businessName: updated.customerName,
            contactName: updated.customerName,
            whatsappNumber: updated.customerPhone || '9999999999',
            email: updated.customerEmail || `${updated.customerName.toLowerCase().replace(/[^a-z0-9]/g, '')}@client.local`,
            clientType: 'ONE_TIME_PROJECT',
            status: 'ACTIVE',
            monthlyRetainerAmount: 0,
            billingCycleDay: 1
          });
        }
        await DataService.recordClientPayment({
          organizationId: updated.organizationId,
          invoiceId: updated.id,
          projectId: updated.projectId || updated.id,
          clientId: matchedClient.id,
          milestoneLabel: 'Rental Balance Collection',
          amount: Number(collectAmount),
          paymentMethod: paymentMethod || 'UPI / Cash',
          paymentDate: new Date().toISOString().split('T')[0],
          notes: `Rental ${updated.pickupDate} to ${updated.returnDate}`
        });
      } catch {}
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
