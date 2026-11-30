import { NextResponse } from 'next/server';
import { DataService } from '@/lib/dataService';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const code = searchParams.get('code');

    if (code) {
      const org = (DataService as any).getOrganizationByCode(code);
      if (!org) {
        return NextResponse.json({ success: false, error: 'No workspace found matching code' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: org });
    }

    if (id) {
      const org = DataService.getOrganizationById(id);
      if (!org) {
        return NextResponse.json({ success: false, error: 'Organization not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: org });
    }

    const organizations = DataService.getOrganizations();
    const orgId = searchParams.get('orgId') || request.headers.get('x-organization-id');
    const activeOrganization = (orgId ? DataService.getOrganizationById(orgId) : null) || DataService.getActiveOrganization();

    return NextResponse.json({
      success: true,
      data: organizations,
      activeOrganization
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.action === 'set-active' && body.id) {
      const active = DataService.setActiveOrganization(body.id);
      return NextResponse.json({ success: true, data: active });
    }

    if (body.action === 'self-register-trial') {
      const { name, ownerName, loginId, password } = body;
      if (!name || !ownerName || !loginId || !password) {
        return NextResponse.json({ 
          success: false, 
          error: 'Business Name, Owner Full Name, User ID, and Password are required to start your free trial.' 
        }, { status: 400 });
      }
      const result = (DataService as any).registerSelfServiceTenant(body);
      return NextResponse.json({ success: true, data: result });
    }

    if (body.action === 'create-tenant-with-owner') {
      const { name, ownerName, loginId } = body;
      if (!name || !ownerName || !loginId) {
        return NextResponse.json({ 
          success: false, 
          error: 'Business Name, Owner Full Name, and Login ID are required to deploy a new tenant workspace.' 
        }, { status: 400 });
      }
      const result = (DataService as any).createTenantWithOwner(body);
      return NextResponse.json({ success: true, data: result });
    }

    const newOrg = DataService.createOrganization(body);
    return NextResponse.json({ success: true, data: newOrg });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Organization ID is required' }, { status: 400 });
    }

    const updated = DataService.updateOrganization(id, updates);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Organization ID is required' }, { status: 400 });
    }

    const success = DataService.deleteOrganization(id);
    return NextResponse.json({ success });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
