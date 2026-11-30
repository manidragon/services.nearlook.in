import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const orgId = getRequestOrgId(req);
    const clients = DataService.getClients(orgId);
    return NextResponse.json({ success: true, data: clients, organizationId: orgId });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const targetOrgId = body.organizationId || getRequestOrgId(req);
    const { 
      businessName, contactName, whatsappNumber, email, website, 
      clientType, status, monthlyRetainerAmount, billingCycleDay, 
      retainerStartDate, retainerRenewalDate, assignedManagerId 
    } = body;

    const cleanBusinessName = (businessName || contactName || '').trim();
    const cleanContactName = (contactName || businessName || '').trim();
    const cleanWhatsapp = (whatsappNumber || '').trim();

    if (!cleanBusinessName || !cleanWhatsapp) {
      return NextResponse.json({ success: false, error: 'Business name (or contact name) and WhatsApp number are required' }, { status: 400 });
    }

    const cleanEmail = (email || '').trim() || `${cleanBusinessName.toLowerCase().replace(/[^a-z0-9]/g, '')}@client.local`;

    const newClient = DataService.addClient({
      organizationId: targetOrgId,
      businessName: cleanBusinessName,
      contactName: cleanContactName,
      whatsappNumber: cleanWhatsapp,
      email: cleanEmail,
      website,
      clientType: clientType || 'RECURRING_RETAINER',
      status: status || 'ACTIVE',
      monthlyRetainerAmount: Number(monthlyRetainerAmount) || 0,
      billingCycleDay: Number(billingCycleDay) || 1,
      retainerStartDate: retainerStartDate || undefined,
      retainerRenewalDate: retainerRenewalDate || undefined,
      assignedManagerId: assignedManagerId || undefined
    });

    return NextResponse.json({ success: true, data: newClient });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, ...data } = body;
    if (!id) return NextResponse.json({ success: false, error: 'Client ID required' }, { status: 400 });

    const updated = DataService.updateClient(id, data);
    if (!updated) return NextResponse.json({ success: false, error: 'Client not found' }, { status: 404 });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'Client ID required' }, { status: 400 });

    const deleted = DataService.deleteClient(id);
    return NextResponse.json({ success: deleted, message: deleted ? 'Client deleted successfully' : 'Not found' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
