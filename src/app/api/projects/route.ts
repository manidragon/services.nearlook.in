import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const orgId = getRequestOrgId(req);
    const projects = DataService.getProjects(orgId);
    return NextResponse.json({ success: true, data: projects, organizationId: orgId });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const targetOrgId = body.organizationId || getRequestOrgId(req);
    const { title, clientId, domain, techStack, totalValue, advanceRequired, securityDeposit, dueDate, startDate, description, assignedLeadName, status, milestones, contractType, location, category, budget, gstAmount } = body;

    if (!title || !clientId || totalValue === undefined || totalValue === '') {
      return NextResponse.json({ success: false, error: 'Project Title, Client, and Total Value are required' }, { status: 400 });
    }

    const newProject = DataService.addProject({
      organizationId: targetOrgId,
      title,
      clientId,
      domain: domain || 'SERVICE',
      techStack: techStack || '',
      totalValue: Number(totalValue),
      advanceRequired: advanceRequired !== undefined && advanceRequired !== '' ? Number(advanceRequired) : undefined,
      securityDeposit: securityDeposit !== undefined && securityDeposit !== '' ? Number(securityDeposit) : 0,
      dueDate,
      startDate,
      description,
      assignedLeadName,
      status: status || 'PLANNING',
      milestones,
      contractType,
      location,
      category,
      budget: budget ? Number(budget) : undefined,
      gstAmount: gstAmount ? Number(gstAmount) : undefined
    });

    return NextResponse.json({ success: true, data: newProject });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Project ID is required' }, { status: 400 });
    }

    const updated = DataService.updateProject(id, updates);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const deletedBy = searchParams.get('deletedBy') || 'Owner / Admin';

    if (!id) {
      return NextResponse.json({ success: false, error: 'Project ID is required' }, { status: 400 });
    }

    const success = DataService.deleteProject(id, deletedBy);
    if (!success) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Project moved to Recycle Bin' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
