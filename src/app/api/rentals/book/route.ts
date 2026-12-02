import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';
import { getRentalUnitDays } from '@/lib/types';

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

    // Check date+time-wise stock availability against active reservations
    const reqStart = `${pickupDate}T${pickupTime || '10:00'}`;
    const reqEnd = `${returnDate}T${returnTime || '18:00'}`;
    const totalStock = Math.max(1, Number(product.availableStock || 1));
    const existingReservations = DataService.getRentalReservations(targetOrgId);
    const overlapping = existingReservations.filter((r: any) => {
      if (r.productId !== product.id || (r.status !== 'RESERVED' && r.status !== 'PICKED_UP')) return false;
      const exStart = `${r.pickupDate}T${r.pickupTime || '10:00'}`;
      const exEnd = `${r.returnDate}T${r.returnTime || '18:00'}`;
      return exStart < reqEnd && exEnd > reqStart;
    });
    if (overlapping.length >= totalStock) {
      const conflictDates = overlapping.map((r: any) => `${r.pickupDate} to ${r.returnDate}`).join(', ');
      return NextResponse.json(
        {
          success: false,
          error: `Fully booked on selected dates (${conflictDates}). All ${totalStock} unit(s) are already reserved or out on rent.`
        },
        { status: 400 }
      );
    }

    // Calculate days count
    const pDate = new Date(pickupDate);
    const rDate = new Date(returnDate);
    const diffMs = rDate.getTime() - pDate.getTime();
    const daysCount = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));

    const dailyRate = Number(product.rentalRate ?? product.basePrice ?? 0);
    const unitDays = getRentalUnitDays(product);
    const unitsCharged = Math.max(1, Math.ceil(daysCount / unitDays));
    const rentalAmount = rentalAmountOverride !== undefined && rentalAmountOverride !== '' ? Number(rentalAmountOverride) : unitsCharged * dailyRate;
    const securityDeposit = securityDepositOverride !== undefined && securityDepositOverride !== '' ? Number(securityDepositOverride) : Number(product.securityDeposit ?? 0);
    const totalPayable = rentalAmount + securityDeposit;
    const advPaid = Number(advancePaid || 0);
    const balanceDue = Math.max(0, totalPayable - advPaid);

    // 1. Create Rental Reservation record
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
      daysCount,
      dailyRate,
      rentalAmount,
      securityDeposit,
      totalPayable,
      advancePaid: advPaid,
      balanceDue,
      status: status || (source === 'MARKETPLACE' ? 'PENDING_APPROVAL' : 'RESERVED'),
      depositStatus: 'HELD',
      notes: notes || ''
    });

    // 2. Automatically create Master Invoice (Rental Amount ONLY, excluding refundable deposit) & Receipt if paid
    try {
      const allClients = DataService.getClients(targetOrgId);
      let matchedClient: any = allClients.find(
        (c: any) => (clientId && c.id === clientId) || (c.businessName && c.businessName.toLowerCase() === customerName.trim().toLowerCase())
      );
      if (!matchedClient) {
        matchedClient = DataService.addClient({
          organizationId: targetOrgId,
          businessName: customerName.trim(),
          contactName: customerName.trim(),
          whatsappNumber: customerPhone.trim() || '9999999999',
          email: (customerEmail || '').trim() || `${customerName.trim().toLowerCase().replace(/[^a-z0-9]/g, '')}@client.local`,
          clientType: 'ONE_TIME_PROJECT',
          status: 'ACTIVE',
          monthlyRetainerAmount: 0,
          billingCycleDay: 1
        });
      }
      const inv = DataService.createInvoice({
        organizationId: targetOrgId,
        projectId: projectId || reservation.id,
        clientId: matchedClient.id,
        projectTitle: `Rental: ${product.name} (${pickupDate} → ${returnDate})`,
        type: 'MILESTONE_WEB_DEV',
        totalAmount: rentalAmount,
        paidAmount: Math.min(advPaid, rentalAmount),
        gstType: 'NO_GST',
        dueDate: returnDate,
        status: advPaid >= rentalAmount ? 'PAID' : advPaid > 0 ? 'PARTIALLY_PAID' : 'PENDING',
        installments: [
          {
            id: `inst-${Date.now()}`,
            label: `Rental Charge (${daysCount} day${daysCount > 1 ? 's' : ''})`,
            amount: rentalAmount,
            paidAmount: Math.min(advPaid, rentalAmount),
            dueDate: returnDate,
            status: advPaid >= rentalAmount ? 'PAID' : 'PENDING'
          }
        ]
      } as any);

      if (advPaid > 0) {
        await DataService.recordClientPayment({
          organizationId: targetOrgId,
          invoiceId: inv?.id || reservation.id,
          projectId: projectId || reservation.id,
          clientId: matchedClient.id,
          milestoneLabel: securityDeposit > 0 && advPaid <= securityDeposit ? 'Refundable Security Deposit' : 'Rental Advance / Deposit',
          amount: advPaid,
          paymentMethod: 'UPI / Cash',
          paymentDate: new Date().toISOString().split('T')[0],
          notes: `Rental ${pickupDate} to ${returnDate} (Deposit: ₹${securityDeposit})`
        });
      }
    } catch (invErr) {
      console.warn('Could not auto-create rental invoice/receipt:', invErr);
    }

    // 3. Automatically create Lead in CRM for the provider unless skipped
    if (!skipLeadCreation) {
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
          notes: `Rental Reservation #${reservation.id} for "${product.name}" (${daysCount} day${daysCount > 1 ? 's' : ''}: ${pickupDate} to ${returnDate}). Daily Rate: ₹${dailyRate.toLocaleString('en-IN')}, Rent: ₹${rentalAmount.toLocaleString('en-IN')}, Refundable Deposit: ₹${securityDeposit.toLocaleString('en-IN')}, Advance Paid: ₹${advPaid.toLocaleString('en-IN')}, Balance Due: ₹${balanceDue.toLocaleString('en-IN')}. Notes: ${notes || 'None'}`
        });
      } catch (leadErr) {
        console.warn('Could not auto-create lead for rental reservation:', leadErr);
      }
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
