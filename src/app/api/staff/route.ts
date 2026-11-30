import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope') || searchParams.get('all');
    const orgId = (scope === 'all' || scope === 'true') ? 'ALL' : getRequestOrgId(req);
    const staff = DataService.getStaff(orgId);
    return NextResponse.json({ success: true, data: staff, organizationId: orgId });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Authenticate Provider Staff or Owner (Two-Tier Multi-Tenant Authentication)
    if (body.action === 'authenticate') {
      const { identifier, password, companyCode } = body;
      if (!identifier || !password) {
        return NextResponse.json({ success: false, error: 'User ID / Staff Email and Password are required.' }, { status: 400 });
      }
      const authResult = (DataService as any).authenticateStaff(identifier, password, companyCode);
      if (!authResult.success) {
        return NextResponse.json({ success: false, error: authResult.error }, { status: 401 });
      }
      return NextResponse.json({ 
        success: true, 
        staff: authResult.staff, 
        organization: authResult.organization 
      });
    }

    const targetOrgId = body.organizationId || getRequestOrgId(req);
    const { 
      name, 
      email, 
      phone, 
      address, 
      monthlySalary, 
      role, 
      team, 
      hourlyRate, 
      documents, 
      shiftTiming, 
      shiftStartTime,
      shiftEndTime,
      workingDaysPerMonth,
      deductionsPerAbsence,
      allowedModules,
      canManageUsers,
      userId,
      password
    } = body;

    if (!name || !email || !phone) {
      return NextResponse.json({ success: false, error: 'Name, email, and phone are required' }, { status: 400 });
    }

    const assignedDays = Number(workingDaysPerMonth) || 30;
    const computedDeduction = Number(deductionsPerAbsence) || (Number(monthlySalary) > 0 ? Math.round(Number(monthlySalary) / assignedDays) : 0);

    const newStaff = DataService.addStaff({
      organizationId: targetOrgId,
      userId,
      password,
      name,
      email,
      phone,
      address: address || 'Bangalore, India',
      monthlySalary: Number(monthlySalary) || 0,
      role: role || 'DEVELOPER',
      team: team || 'WEB_DEVELOPMENT',
      hourlyRate: Number(hourlyRate) || 0,
      documents: documents || [],
      shiftTiming: shiftTiming || (shiftStartTime && shiftEndTime ? `${shiftStartTime} - ${shiftEndTime}` : '09:30 AM - 07:30 PM (Standard Slot)'),
      shiftStartTime,
      shiftEndTime,
      workingDaysPerMonth: assignedDays,
      deductionsPerAbsence: computedDeduction,
      allowedModules,
      canManageUsers: Boolean(canManageUsers)
    });

    return NextResponse.json({ success: true, data: newStaff });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, ...data } = body;
    if (!id) return NextResponse.json({ success: false, error: 'Staff ID required' }, { status: 400 });

    const updated = DataService.updateStaff(id, data);
    if (!updated) return NextResponse.json({ success: false, error: 'Staff not found' }, { status: 404 });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'Staff ID required' }, { status: 400 });

    const deleted = DataService.deleteStaff(id);
    return NextResponse.json({ success: deleted, message: deleted ? 'Staff deleted successfully' : 'Not found' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
