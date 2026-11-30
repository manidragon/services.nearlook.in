import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'services.nearlook.in',
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
