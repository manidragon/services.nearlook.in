import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const targetOrgId = searchParams.get('organizationId') || searchParams.get('orgId') || getRequestOrgId(req);
    const services = DataService.getServices(targetOrgId);
    return NextResponse.json({ success: true, data: services });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { label } = body;
    const targetOrgId = body.organizationId || getRequestOrgId(req);
    if (!label || !label.trim()) {
      return NextResponse.json({ success: false, error: 'Service label is required' }, { status: 400 });
    }

    const newService = DataService.addService(label, targetOrgId);
    return NextResponse.json({ success: true, data: newService });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
