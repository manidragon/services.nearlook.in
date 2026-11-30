import { NextResponse } from 'next/server';
import { DataService, getRequestOrgId } from '@/lib/dataService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const orgId = getRequestOrgId(req);
    const tasks = DataService.getTasks(orgId);
    return NextResponse.json({ success: true, data: tasks, organizationId: orgId });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const targetOrgId = body.organizationId || getRequestOrgId(req);
    const { 
      clientId, title, description, status, priority, 
      serviceCategory, assignedStaffId, dueDate, estimatedHours, 
      isRecurring, recurringRule, subTasks, taskType, internalDepartment 
    } = body;

    if (!title) {
      return NextResponse.json({ success: false, error: 'Task title is required' }, { status: 400 });
    }

    const clientsList = DataService.getClients(targetOrgId);
    const resolvedClientId = clientId || (clientsList.length > 0 ? clientsList[0].id : 'internal-ops');

    const newTask = await DataService.createTask({
      organizationId: targetOrgId,
      taskType: taskType || 'CLIENT_PROJECT',
      internalDepartment: internalDepartment || undefined,
      clientId: resolvedClientId,
      title,
      description: description || '',
      status: status || 'TO_DO',
      priority: priority || 'MEDIUM',
      serviceCategory: serviceCategory || 'SOFTWARE_DEV',
      assignedStaffId: assignedStaffId || undefined,
      dueDate: dueDate || undefined,
      estimatedHours: Number(estimatedHours) || 2,
      isRecurring: Boolean(isRecurring),
      recurringRule: recurringRule || 'NONE',
      subTasks: subTasks || []
    });

    return NextResponse.json({ success: true, data: newTask });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
