import { NextResponse } from 'next/server';
import { DataService } from '@/lib/dataService';

export async function GET(request: Request) {
  try {
    const organizations = DataService.getOrganizations();
    const categories = (DataService as any).getAllMasterCategories();
    const subcategories = (DataService as any).getAllMasterSubcategories();
    const staff = DataService.getStaff();

    // Map each organization with total user count & role breakdown
    const enrichedOrgs = organizations.map(org => {
      const orgStaff = staff.filter(s => s.organizationId === org.id);
      const ownerCount = orgStaff.filter(s => s.role === 'OWNER').length;
      const adminCount = orgStaff.filter(s => s.role === 'ADMIN').length;
      const staffCount = orgStaff.filter(s => s.role !== 'OWNER' && s.role !== 'ADMIN').length;

      return {
        ...org,
        totalUsers: orgStaff.length,
        userBreakdown: {
          owners: ownerCount,
          admins: adminCount,
          staff: staffCount
        },
        users: orgStaff.map(s => ({
          id: s.id,
          userId: s.userId,
          name: s.name,
          role: s.role,
          email: s.email,
          phone: s.phone,
          status: s.status,
          password: s.password || `${s.name.split(' ')[0]}#Nearlook2026!`
        }))
      };
    });

    // Ensure no duplicate organizations are returned
    const seenOrgIds = new Set<string>();
    const deduplicatedOrgs = enrichedOrgs.filter(o => {
      if (seenOrgIds.has(o.id)) return false;
      seenOrgIds.add(o.id);
      return true;
    });

    const pendingTrials = deduplicatedOrgs.filter(o => o.status === 'PENDING_APPROVAL');
    const activeTenants = deduplicatedOrgs.filter(o => o.status === 'ACTIVE' || o.status === 'ACTIVE_ANNUAL' || o.status === 'TRIAL_ACTIVE');

    return NextResponse.json({
      success: true,
      data: {
        organizations: deduplicatedOrgs,
        pendingTrials,
        activeTenants,
        categories,
        subcategories,
        totalTenants: deduplicatedOrgs.length,
        totalPendingTrials: pendingTrials.length
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'approve-trial') {
      const { orgId } = body;
      if (!orgId) {
        return NextResponse.json({ success: false, error: 'Organization ID is required' }, { status: 400 });
      }
      const updated = (DataService as any).approveTrialRegistration(orgId);
      if (!updated) {
        return NextResponse.json({ success: false, error: 'Organization not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: updated, message: 'Free trial application approved successfully (14 Days).' });
    }

    if (action === 'reject-trial') {
      const { orgId, reason } = body;
      if (!orgId) {
        return NextResponse.json({ success: false, error: 'Organization ID is required' }, { status: 400 });
      }
      const updated = (DataService as any).rejectTrialRegistration(orgId, reason);
      if (!updated) {
        return NextResponse.json({ success: false, error: 'Organization not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: updated, message: 'Application marked as rejected.' });
    }

    if (action === 'extend-trial') {
      const { orgId, days, customExpiryDate } = body;
      if (!orgId) {
        return NextResponse.json({ success: false, error: 'Organization ID is required' }, { status: 400 });
      }
      const updated = (DataService as any).extendTrialPeriod(orgId, days, customExpiryDate);
      if (!updated) {
        return NextResponse.json({ success: false, error: 'Organization not found' }, { status: 404 });
      }
      return NextResponse.json({ 
        success: true, 
        data: updated, 
        message: `Trial validity extended successfully until ${new Date(updated.access_end_date || updated.trialEndsAt).toLocaleDateString()}.` 
      });
    }

    if (action === 'grant-annual') {
      const { orgId } = body;
      if (!orgId) {
        return NextResponse.json({ success: false, error: 'Organization ID is required' }, { status: 400 });
      }
      const updated = (DataService as any).grantAnnualAccess(orgId);
      if (!updated) {
        return NextResponse.json({ success: false, error: 'Organization not found' }, { status: 404 });
      }
      return NextResponse.json({ 
        success: true, 
        data: updated, 
        message: '1-Year Full Access (365 Days) granted successfully!' 
      });
    }

    if (action === 'suspend-tenant') {
      const { orgId, reason } = body;
      if (!orgId) {
        return NextResponse.json({ success: false, error: 'Organization ID is required' }, { status: 400 });
      }
      const updated = (DataService as any).suspendOrganization(orgId, reason);
      if (!updated) {
        return NextResponse.json({ success: false, error: 'Organization not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: updated, message: 'Service Provider workspace access suspended.' });
    }

    if (action === 'reactivate-tenant') {
      const { orgId } = body;
      if (!orgId) {
        return NextResponse.json({ success: false, error: 'Organization ID is required' }, { status: 400 });
      }
      const updated = (DataService as any).reactivateOrganization(orgId);
      if (!updated) {
        return NextResponse.json({ success: false, error: 'Organization not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: updated, message: 'Service Provider workspace restored and active.' });
    }

    if (action === 'create-tenant') {
      const result = (DataService as any).createTenantWithOwner({
        ...body,
        isSelfServiceTrial: false,
        status: 'ACTIVE'
      });
      return NextResponse.json({ success: true, data: result });
    }

    return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
