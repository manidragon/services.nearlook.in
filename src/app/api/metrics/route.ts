import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const orgId = getRequestOrgId(req);
    const metrics = DataService.getDashboardMetrics(orgId);
    return NextResponse.json({ success: true, data: metrics, organizationId: orgId });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
