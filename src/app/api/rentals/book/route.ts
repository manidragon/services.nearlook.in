import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';
import { calculateRentalCharge, getRentalRemainingForRange } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      productId,
      organizationId,
      clientId,
      projectId,
      customerName,
      customerPhone,
      customerEmail,
      pickupDate,
      pickupTime,
      returnDate,
      returnTime,
      quantity,
      advancePaid,
      rentalAmountOverride,
      securityDepositOverride,
      status,
      source,
      skipLeadCreation,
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
    const requestedQty = Math.max(1, Math.floor(Number(quantity) || 1));
    const totalStock = Math.max(1, Number(product.availableStock || 1));

    // Peak concurrent stock availability check across active (RESERVED / PICKED_UP) bookings
    const existingReservations = DataService.getRentalReservations(targetOrgId).filter(
      r => r.productId === product.id
    );
    const rangeCheck = getRentalRemainingForRange(
      existingReservations,
      totalStock,
      pickupDate,
      returnDate,
      pickupTime || '10:00',
      returnTime || '18:00'
    );

    if (requestedQty > rangeCheck.remainingQty) {
      const conflictDates = rangeCheck.conflicts
        .map(r => `${r.pickupDate} → ${r.returnDate} (${Math.max(1, Number(r.quantity) || 1)} pc)`)
        .join(', ');
      return NextResponse.json(
        {
          success: false,
          error:
            rangeCheck.remainingQty === 0
              ? `Fully booked on selected dates${conflictDates ? ` (${conflictDates})` : ''}. All ${totalStock} pc(s) are already reserved or out on rent.`
              : `Only ${rangeCheck.remainingQty} of ${totalStock} pc(s) available on selected dates. Please reduce quantity or choose other dates.`
        },
        { status: 400 }
      );
    }

    // Calculate adaptive rental fee (hourly, single-day, or multi-day/event package) × quantity
    const calc = calculateRentalCharge(product, pickupDate, returnDate, pickupTime, returnTime);
    const daysCount = calc.daysCount;
    const dailyRate = calc.rate;
    const computedRentalForQty = calc.rentalAmount * requestedQty;
    const computedDepositForQty = calc.securityDeposit * requestedQty;

    const rentalAmount =
      rentalAmountOverride !== undefined && rentalAmountOverride !== '' && rentalAmountOverride !== null
        ? Math.max(0, Number(rentalAmountOverride))
        : computedRentalForQty;

    // Deposit is optional and customizable by provider (0 = waived for known/regular customers)
    const securityDeposit =
      securityDepositOverride !== undefined && securityDepositOverride !== '' && securityDepositOverride !== null
        ? Math.max(0, Number(securityDepositOverride))
        : computedDepositForQty;

    const totalPayable = rentalAmount + securityDeposit;
    const targetStatus = status || (source === 'MARKETPLACE' ? 'PENDING_APPROVAL' : 'RESERVED');
    const isPendingRequest = targetStatus === 'PENDING_APPROVAL';
    const advPaid = isPendingRequest ? 0 : Math.max(0, Number(advancePaid || 0));
    const balanceDue = Math.max(0, totalPayable - advPaid);

    // 1. Create Rental Reservation record (Request if from Marketplace; Reserved if provider-created)
    const reservation = DataService.createRentalReservation({
      organizationId: targetOrgId,
      productId: product.id,
      productTitle: product.name,
      sku: product.sku || '',
      clientId: clientId || '',
      projectId: projectId || '',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: (customerEmail || '').trim(),
      pickupDate,
      pickupTime,
      returnDate,
      returnTime,
      quantity: requestedQty,
      daysCount,
      dailyRate,
      rentalAmount,
      securityDeposit,
      totalPayable,
      advancePaid: advPaid,
      balanceDue,
      status: targetStatus,
      depositStatus: securityDeposit > 0 ? 'HELD' : 'REFUNDED',
      notes: notes || ''
    });

    // 2. For confirmed/direct provider bookings ONLY, auto-create Master Invoice & Receipt.
    //    For Marketplace PENDING_APPROVAL requests, invoice & calendar return task are created ONLY when provider accepts!
    if (!isPendingRequest) {
      try {
        const allClients = DataService.getClients(targetOrgId);
        let matchedClient: any = allClients.find(
          (c: any) =>
            (clientId && c.id === clientId) ||
            (c.businessName && c.businessName.toLowerCase() === customerName.trim().toLowerCase())
        );
        if (!matchedClient) {
          matchedClient = DataService.addClient({
            organizationId: targetOrgId,
            businessName: customerName.trim(),
            contactName: customerName.trim(),
            whatsappNumber: customerPhone.trim() || '9999999999',
            email:
              (customerEmail || '').trim() ||
              `${customerName.trim().toLowerCase().replace(/[^a-z0-9]/g, '')}@client.local`,
            clientType: 'ONE_TIME_PROJECT',
            status: 'ACTIVE',
            monthlyRetainerAmount: 0,
            billingCycleDay: 1
          });
        }
        const qtySuffix = requestedQty > 1 ? ` × ${requestedQty} pcs` : '';
        const inv = DataService.createInvoice({
          organizationId: targetOrgId,
          projectId: projectId || reservation.id,
          clientId: matchedClient.id,
          projectTitle: `Rental: ${product.name}${qtySuffix} (${pickupDate} → ${returnDate})`,
          type: 'RENTAL_BOOKING',
          subtotal: rentalAmount,
          securityDeposit,
          gstType: 'NO_GST',
          dueDate: returnDate,
          installments: [
            {
              id: `inst-${Date.now()}`,
              label: `Rental Charge (${calc.durationLabel}${qtySuffix} • ${calc.breakdownText})`,
              amount: rentalAmount,
              paidAmount: Math.min(advPaid, rentalAmount),
              dueDate: returnDate,
              status: advPaid >= rentalAmount ? 'PAID' : 'PENDING'
            }
          ]
        });

        if (advPaid > 0) {
          await DataService.recordClientPayment({
            organizationId: targetOrgId,
            invoiceId: inv?.id || reservation.id,
            projectId: projectId || reservation.id,
            clientId: matchedClient.id,
            milestoneLabel:
              securityDeposit > 0 && advPaid <= securityDeposit
                ? 'Refundable Security Deposit'
                : 'Rental Advance Payment',
            amount: Math.min(advPaid, rentalAmount || advPaid),
            paymentMethod: 'UPI / Cash',
            paymentDate: new Date().toISOString().split('T')[0],
            notes: `Rental ${pickupDate} to ${returnDate} (${requestedQty} pc${requestedQty > 1 ? 's' : ''}, Deposit: ₹${securityDeposit})`
          });
        }
      } catch (invErr) {
        console.warn('Could not auto-create rental invoice/receipt:', invErr);
      }
    }

    // 3. Always create Lead for Marketplace requests (so provider receives it in Leads and can Accept/Reject);
    //    for direct provider bookings, create lead unless skipLeadCreation is true.
    let createdLeadId = '';
    if (isPendingRequest || !skipLeadCreation) {
      try {
        const qtySuffix = requestedQty > 1 ? ` × ${requestedQty} pcs` : ' (1 pc)';
        const lead = await DataService.addLead({
          leadName: customerName.trim(),
          whatsappNumber: customerPhone.trim(),
          email: (customerEmail || '').trim() || `${customerPhone.trim()}@rental-lead.in`,
          businessName: customerName.trim(),
          customerType: 'INDIVIDUAL',
          clientType: 'B2C',
          serviceType: 'RENTAL' as any,
          servicesInterested: [`Rental: ${product.name}${qtySuffix}${product.sku ? ` (SKU: ${product.sku})` : ''}`],
          estimatedDealValue: rentalAmount,
          leadStage: isPendingRequest ? 'NEW' : 'WON',
          assignedTeam: 'CLIENT_SERVICING',
          source: 'MARKETPLACE' as any,
          organizationId: targetOrgId,
          rentalReservationId: reservation.id,
          rentalRequest: {
            productId: product.id,
            productTitle: product.name,
            pickupDate,
            pickupTime: pickupTime || '10:00',
            returnDate,
            returnTime: returnTime || '18:00',
            quantity: requestedQty,
            rentalAmount,
            securityDeposit,
            status: targetStatus
          },
          notes: `${isPendingRequest ? 'RENTAL REQUEST (Pending Approval)' : 'Confirmed Rental'} #${reservation.id} for "${product.name}"${qtySuffix} — ${pickupDate} (${pickupTime || '10:00'}) to ${returnDate} (${returnTime || '18:00'}). Rental Fee: ₹${rentalAmount.toLocaleString('en-IN')}, Suggested Refundable Deposit: ₹${securityDeposit.toLocaleString('en-IN')} (customizable on approval).${notes ? ` Notes: ${notes}` : ''}`
        });
        if (lead?.id) {
          createdLeadId = lead.id;
          DataService.updateRentalReservationStatus(reservation.id, { leadId: lead.id });
        }
      } catch (leadErr) {
        console.warn('Could not auto-create lead for rental reservation:', leadErr);
      }
    }

    return NextResponse.json({
      success: true,
      data: { ...reservation, leadId: createdLeadId || reservation.leadId },
      message: isPendingRequest
        ? `Rental request sent to provider for ${product.name} (${pickupDate} → ${returnDate}). It will be confirmed once the provider approves.`
        : `Reservation confirmed for ${product.name} from ${pickupDate} to ${returnDate}`
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
