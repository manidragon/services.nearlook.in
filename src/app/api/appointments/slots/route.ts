import { NextResponse } from 'next/server';
import { DataService } from '@/lib/dataService';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('organizationId') || undefined;
    const date = searchParams.get('date') || undefined;
    const serviceId = searchParams.get('serviceId') || undefined;
    const staffId = searchParams.get('staffId') || undefined;
    const slotDurationMinutes = searchParams.get('slotDurationMinutes') 
      ? Number(searchParams.get('slotDurationMinutes')) 
      : undefined;

    const schedule = DataService.getOrganizationSlots(orgId, date, {
      serviceId,
      staffId,
      slotDurationMinutes
    });

    return NextResponse.json({ success: true, data: schedule });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.date || !body.startTime) {
      return NextResponse.json({ success: false, error: 'Appointment date and startTime are required.' }, { status: 400 });
    }

    const newAppointment = DataService.bookAppointmentSlot(body);
    return NextResponse.json({ success: true, data: newAppointment });
  } catch (error: any) {
    // If collision or validation error, return 409 Conflict
    const isCollision = error.message?.toLowerCase().includes('collision') || error.message?.toLowerCase().includes('already booked');
    return NextResponse.json(
      { success: false, error: error.message },
      { status: isCollision ? 409 : 500 }
    );
  }
}
