import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date');
    const orgId = getRequestOrgId(req);
    const appointments = DataService.getAppointments(date || undefined, orgId);
    return NextResponse.json({ success: true, data: appointments, organizationId: orgId });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const targetOrgId = body.organizationId || getRequestOrgId(req);
    body.organizationId = targetOrgId;
    const {
      title,
      description,
      appointmentType,
      date,
      startTime,
      endTime,
      clientId,
      clientName,
      leadId,
      leadName,
      projectId,
      projectName,
      assignedStaffId,
      assignedStaffName,
      attendees,
      locationType,
      meetingLink,
      status,
      reminderMinutes,
      color
    } = body;

    if (!title || !date || !startTime) {
      return NextResponse.json({ success: false, error: 'Title, date, and start time are required' }, { status: 400 });
    }

    const newAppointment = DataService.createAppointment({
      title,
      description: description || '',
      appointmentType: appointmentType || 'CLIENT_MEETING',
      date,
      startTime,
      endTime: endTime || startTime,
      clientId: clientId || undefined,
      clientName: clientName || undefined,
      leadId: leadId || undefined,
      leadName: leadName || undefined,
      projectId: projectId || undefined,
      projectName: projectName || undefined,
      assignedStaffId: assignedStaffId || undefined,
      assignedStaffName: assignedStaffName || undefined,
      attendees: attendees || [],
      locationType: locationType || 'GOOGLE_MEET',
      meetingLink: meetingLink || undefined,
      status: status || 'SCHEDULED',
      reminderMinutes: Number(reminderMinutes) || 15,
      color: color || undefined
    });

    return NextResponse.json({ success: true, data: newAppointment });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, action, ...updates } = body;
    if (!id) return NextResponse.json({ success: false, error: 'Appointment ID is required' }, { status: 400 });

    if (action === 'APPROVE' || updates.status === 'CONFIRMED') {
      const updated = await DataService.approveAppointment(
        id,
        updates.confirmedByStaffName || updates.staffName || 'Provider Admin',
        updates.confirmedByStaffId || updates.staffId
      );
      return NextResponse.json({ success: true, message: 'Appointment approved and CRM lead synced', data: updated });
    }

    if (action === 'CANCEL' || updates.status === 'CANCELLED') {
      const updated = DataService.cancelAppointment(
        id,
        updates.cancellationReason || updates.reason || 'Cancelled by provider',
        updates.cancelledBy || 'PROVIDER'
      );
      return NextResponse.json({ success: true, message: 'Appointment cancelled', data: updated });
    }

    if (action === 'ADD_MESSAGE' || action === 'ADD_NOTE') {
      const msg = DataService.addAppointmentMessage(id, {
        senderId: updates.senderId || 'staff',
        senderName: updates.senderName || 'Staff Member',
        senderRole: updates.senderRole || 'PROVIDER',
        message: updates.message
      });
      return NextResponse.json({ success: true, message: 'Message added', data: msg });
    }

    const updated = DataService.updateAppointment(id, updates);
    if (!updated) return NextResponse.json({ success: false, error: 'Appointment not found' }, { status: 404 });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const deletedBy = searchParams.get('deletedBy') || 'Arun (Owner)';
    if (!id) return NextResponse.json({ success: false, error: 'Appointment ID is required' }, { status: 400 });

    const deleted = DataService.deleteAppointment(id, deletedBy);
    return NextResponse.json({
      success: deleted,
      message: deleted ? 'Appointment moved to Recycle Bin' : 'Not found'
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
