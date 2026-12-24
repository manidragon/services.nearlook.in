import { NextResponse } from 'next/server';
import { DataService } from '@/lib/dataService';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const customerUserId = searchParams.get('customerUserId') || undefined;
    const phone = searchParams.get('phone') || undefined;
    const email = searchParams.get('email') || undefined;

    const allAppointments = DataService.getAppointments();
    const allOrgs = DataService.getOrganizations();
    const orgMap = new Map(allOrgs.map(o => [o.id, o]));

    // Filter appointments belonging to this customer
    const customerBookings = allAppointments.filter(apt => {
      if (customerUserId && apt.customerUserId === customerUserId) return true;
      if (phone && apt.clientPhone && apt.clientPhone.replace(/\D/g, '') === phone.replace(/\D/g, '')) return true;
      if (email && apt.clientEmail && apt.clientEmail.toLowerCase() === email.toLowerCase()) return true;
      return false;
    }).map(apt => {
      const org = orgMap.get(apt.organizationId || 'org-nearlook-01');
      return {
        ...apt,
        providerName: org?.name || 'Verified Provider',
        providerAddress: org?.address ? `${org.address}, ${org.city}` : 'Provider Office',
        providerPhone: org?.phone || '',
        providerLogo: org?.logoUrl || '/logo.png',
        messages: apt.messages || []
      };
    });

    // Also include this customer's Rental Requests / Bookings (with approval status)
    const allReservations = DataService.getRentalReservations();
    const cleanPhone = phone ? phone.replace(/\D/g, '') : '';
    const cleanEmail = email ? email.trim().toLowerCase() : '';
    const customerRentals = allReservations
      .filter(r => {
        if (cleanPhone && r.customerPhone && r.customerPhone.replace(/\D/g, '') === cleanPhone) return true;
        if (cleanEmail && r.customerEmail && r.customerEmail.trim().toLowerCase() === cleanEmail) return true;
        return false;
      })
      .map(r => {
        const org = orgMap.get(r.organizationId);
        return {
          ...r,
          isRental: true,
          quantity: Math.max(1, Number(r.quantity) || 1),
          providerName: org?.name || 'Verified Provider',
          providerAddress: org?.address ? `${org.address}, ${org.city}` : 'Provider Office',
          providerPhone: org?.phone || '',
          providerLogo: org?.logoUrl || '/logo.png'
        };
      });

    return NextResponse.json({
      success: true,
      data: customerBookings,
      rentalBookings: customerRentals,
      count: customerBookings.length + customerRentals.length
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.date || !body.startTime || !body.clientName || !body.clientPhone) {
      return NextResponse.json({
        success: false,
        error: 'Date, start time, client name, and contact phone are required for marketplace booking.'
      }, { status: 400 });
    }

    const orgId = body.organizationId || 'org-nearlook-01';
    const allOrgs = DataService.getOrganizations();
    const org = allOrgs.find(o => o.id === orgId) || allOrgs[0];

    // Double-Booking Conflict Alert Check for this Customer
    const allAppointments = DataService.getAppointments();
    const cleanPhone = body.clientPhone.replace(/\D/g, '');
    const cleanEmail = body.clientEmail ? body.clientEmail.trim().toLowerCase() : '';

    const slotDuration = body.slotDurationMinutes || 60;
    const [h, m] = body.startTime.split(':').map(Number);
    const totalM = h * 60 + m + slotDuration;
    const requestedEnd = body.endTime || `${String(Math.floor(totalM / 60)).padStart(2, '0')}:${String(totalM % 60).padStart(2, '0')}`;

    const customerConflict = allAppointments.find(a => {
      if (a.status === 'CANCELLED') return false;
      if (a.date !== body.date) return false;

      const isSameCustomer = (body.customerUserId && a.customerUserId === body.customerUserId) ||
        (a.clientPhone && a.clientPhone.replace(/\D/g, '') === cleanPhone) ||
        (cleanEmail && a.clientEmail && a.clientEmail.trim().toLowerCase() === cleanEmail);

      if (!isSameCustomer) return false;

      return a.startTime < requestedEnd && a.endTime > body.startTime;
    });

    if (customerConflict) {
      return NextResponse.json({
        success: false,
        conflict: true,
        error: `Double-Booking Conflict: You already have an active appointment "${customerConflict.title}" scheduled on ${body.date} from ${customerConflict.startTime} to ${customerConflict.endTime}.`,
        conflictingAppointment: customerConflict
      }, { status: 409 });
    }

    // 1. Book the appointment slot with collision protection
    const bookingPayload = {
      organizationId: orgId,
      serviceId: body.serviceId || undefined,
      serviceName: body.serviceName || 'Custom Service Consultation',
      date: body.date,
      startTime: body.startTime,
      endTime: requestedEnd,
      slotDurationMinutes: slotDuration,
      assignedStaffId: body.assignedStaffId || undefined,
      assignedStaffName: body.assignedStaffName || undefined,
      clientName: body.clientName,
      clientEmail: body.clientEmail || undefined,
      clientPhone: body.clientPhone,
      address: body.address || undefined,
      paymentMode: body.paymentMode || 'PAY_AT_SERVICE',
      customerUserId: body.customerUserId || undefined,
      bookingPrice: Number(body.bookingPrice) || 0,
      notes: body.notes ? `[Online Marketplace Booking] ${body.notes}` : '[Online Marketplace Booking]',
      title: `${body.serviceName || 'Service'} - ${body.clientName}`,
      locationType: body.locationType || 'OFFICE_IN_PERSON',
      status: 'PENDING_CONFIRMATION' as const
    };

    const newAppointment = DataService.bookAppointmentSlot(bookingPayload);

    // 2. Automatically sync customer into Provider CRM as a Client
    const existingClients = DataService.getClients();
    const hasExistingClient = existingClients.some(c => 
      ((c.whatsappNumber && c.whatsappNumber.replace(/\D/g, '') === cleanPhone) ||
       (c.phone && c.phone.replace(/\D/g, '') === cleanPhone)) ||
      (cleanEmail && c.email && c.email.toLowerCase() === cleanEmail)
    );

    if (!hasExistingClient) {
      try {
        DataService.addClient({
          businessName: body.clientName,
          contactName: body.clientName,
          whatsappNumber: body.clientPhone,
          phone: body.clientPhone,
          email: body.clientEmail || `${cleanPhone}@marketplace.nearlook.in`,
          clientType: 'ONE_TIME_PROJECT',
          status: 'ACTIVE',
          monthlyRetainerAmount: 0,
          billingCycleDay: 1,
          notes: `Registered via Online Services Marketplace for ${body.serviceName || 'service'} on ${body.date} ${body.startTime}.`,
          organizationId: orgId
        });
      } catch (err) {
        console.warn('Could not auto-add client to CRM:', err);
      }
    }

    return NextResponse.json({
      success: true,
      bookingReference: newAppointment.bookingReference,
      data: {
        ...newAppointment,
        providerName: org?.name,
        providerAddress: `${org?.address || ''}, ${org?.city || ''}`,
        providerPhone: org?.phone
      }
    });
  } catch (error: any) {
    const isCollision = error.message?.toLowerCase().includes('collision') || error.message?.toLowerCase().includes('already booked');
    return NextResponse.json(
      { success: false, error: error.message },
      { status: isCollision ? 409 : 500 }
    );
  }
}

export async function PATCH(request: Request) {
  return handleBookingUpdate(request);
}

export async function PUT(request: Request) {
  return handleBookingUpdate(request);
}

async function handleBookingUpdate(request: Request) {
  try {
    const body = await request.json();
    const { id, appointmentId, action } = body;
    const targetId = id || appointmentId;

    if (!targetId) {
      return NextResponse.json({ success: false, error: 'Appointment ID is required' }, { status: 400 });
    }

    if (action === 'RESCHEDULE') {
      if (!body.newDate || !body.newStartTime) {
        return NextResponse.json({ success: false, error: 'New date and start time are required for rescheduling' }, { status: 400 });
      }
      const updated = DataService.rescheduleAppointment(
        targetId,
        body.newDate,
        body.newStartTime,
        body.newEndTime,
        body.notes,
        body.rescheduledBy || 'CUSTOMER'
      );
      return NextResponse.json({ success: true, message: 'Appointment rescheduled successfully', data: updated });
    }

    if (action === 'CANCEL') {
      if (!body.reason || !body.reason.trim()) {
        return NextResponse.json({ success: false, error: 'Mandatory cancellation reason must be provided' }, { status: 400 });
      }
      const updated = DataService.cancelAppointment(
        targetId,
        body.reason,
        body.cancelledBy || 'CUSTOMER'
      );
      return NextResponse.json({ success: true, message: 'Appointment cancelled successfully', data: updated });
    }

    if (action === 'ADD_NOTE' || action === 'ADD_MESSAGE') {
      if (!body.message || !body.message.trim()) {
        return NextResponse.json({ success: false, error: 'Message content cannot be empty' }, { status: 400 });
      }
      const msg = DataService.addAppointmentMessage(targetId, {
        senderId: body.senderId,
        senderName: body.senderName,
        senderRole: body.senderRole || 'CUSTOMER',
        message: body.message
      });
      return NextResponse.json({ success: true, message: 'Note added successfully', data: msg });
    }

    if (action === 'APPROVE') {
      const updated = await DataService.approveAppointment(
        targetId,
        body.staffName || 'Provider Admin',
        body.staffId
      );
      return NextResponse.json({ success: true, message: 'Appointment confirmed and lead created', data: updated });
    }

    // Generic partial update
    const updated = DataService.updateAppointment(targetId, body);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
