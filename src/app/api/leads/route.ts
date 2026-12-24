import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const orgId = getRequestOrgId(req);
    const leads = DataService.getLeads(orgId);
    return NextResponse.json({ success: true, data: leads, organizationId: orgId });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const targetOrgId = body.organizationId || getRequestOrgId(req);
    const { 
      clientId, leadName, businessName, businessCategory, address, city, whatsappNumber, email, serviceType, 
      leadStage, estimatedDealValue, notes, assignedTeam, assignedManagerId,
      source, referrerName, leadGeneratedDate, contactedDate, nextFollowUpDate, followUpNotes, convertedDate,
      servicesInterested, customServiceAddons, isGreetingSent, greetingSentAt,
      customerType, clientType, client_type
    } = body;

    const isB2C = customerType === 'INDIVIDUAL' || clientType === 'B2C' || client_type === 'B2C';
    const cleanLeadName = (leadName || '').trim();
    const cleanPhone = (whatsappNumber || '').trim();

    if (!cleanLeadName) {
      return NextResponse.json({ success: false, error: 'Customer / Lead name is required' }, { status: 400 });
    }
    if (!cleanPhone) {
      return NextResponse.json({ success: false, error: 'WhatsApp phone number is required' }, { status: 400 });
    }

    // When client_type === 'B2C', businessName & businessCategory are optional and auto-fallback
    const resolvedBusinessName = (businessName || '').trim() || cleanLeadName || 'Individual (B2C)';
    const resolvedBusinessCategory = (businessCategory || '').trim() || (isB2C ? 'Individual / B2C' : 'Retail & E-Commerce');

    const multiServices: string[] = Array.isArray(servicesInterested) && servicesInterested.length > 0
      ? servicesInterested
      : (serviceType ? [serviceType] : []);

    const newLead = await DataService.addLead({
      organizationId: targetOrgId,
      clientId: clientId || undefined,
      leadName: cleanLeadName,
      businessName: resolvedBusinessName,
      businessCategory: resolvedBusinessCategory,
      customerType: isB2C ? 'INDIVIDUAL' : 'BUSINESS',
      clientType: isB2C ? 'B2C' : 'B2B',
      address: address || '',
      city: city || '',
      whatsappNumber: cleanPhone,
      email: email || undefined,
      serviceType: (multiServices[0] as any) || serviceType || '',
      servicesInterested: multiServices,
      customServiceAddons: Array.isArray(customServiceAddons) ? customServiceAddons : undefined,
      leadStage: leadStage || 'NEW',
      source: source || 'WORD_OF_MOUTH',
      referrerName: referrerName || undefined,
      estimatedDealValue: Number(estimatedDealValue) || 0,
      leadGeneratedDate: leadGeneratedDate || new Date().toISOString().split('T')[0],
      contactedDate: contactedDate || undefined,
      nextFollowUpDate: nextFollowUpDate || undefined,
      followUpNotes: followUpNotes || undefined,
      convertedDate: convertedDate || undefined,
      isGreetingSent: Boolean(isGreetingSent),
      greetingSentAt: greetingSentAt || undefined,
      notes: notes || '',
      assignedTeam: assignedTeam || 'FIELD_STAFF',
      assignedManagerId: assignedManagerId || undefined
    });

    return NextResponse.json({ success: true, data: newLead });
  } catch (error: any) {
    console.error('Error in POST /api/leads:', error);
    return NextResponse.json({ success: false, error: error.message || 'Failed to save lead' }, { status: 500 });
  }
}
