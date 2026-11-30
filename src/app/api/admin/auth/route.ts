import { NextResponse } from 'next/server';
import { DataService } from '@/lib/dataService';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, password, mfaPin } = body;

    if (!username || !password) {
      return NextResponse.json({ success: false, error: 'Username and password required' }, { status: 400 });
    }

    const result = DataService.authenticateSuperAdmin(username, password, mfaPin);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: result.user?.id,
        username: result.user?.username,
        name: result.user?.name,
        email: result.user?.email,
        role: result.user?.role,
        lastLogin: result.user?.lastLogin
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
