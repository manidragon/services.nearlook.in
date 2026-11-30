import { NextResponse } from 'next/server';
import { DataService } from '@/lib/dataService';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      const customer = DataService.getCustomerById(id);
      if (!customer) {
        return NextResponse.json({ success: false, error: 'Customer not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: customer });
    }

    const customers = DataService.getCustomerUsers();
    return NextResponse.json({ success: true, data: customers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Authenticate / login flow
    if (body.action === 'login') {
      const { identifier, password } = body;
      if (!identifier) {
        return NextResponse.json({ success: false, error: 'Phone or Email is required' }, { status: 400 });
      }
      const customer = DataService.authenticateCustomer(identifier, password);
      if (!customer) {
        return NextResponse.json({ success: false, error: 'Customer profile not found' }, { status: 401 });
      }
      return NextResponse.json({ success: true, data: customer });
    }

    // Register customer
    const newCustomer = DataService.createCustomerUser(body);
    return NextResponse.json({ success: true, data: newCustomer });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
