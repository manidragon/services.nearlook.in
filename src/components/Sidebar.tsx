'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  ClipboardList,
  CalendarDays,
  Calendar,
  Users,
  FileText,
  Boxes,
  Truck,
  Building,
  Landmark,
  Trash2,
  Lock,
  Sparkles,
  Receipt,
  UserCheck,
  ShieldCheck,
  FolderArchive,
  LogOut,
  Settings,
  Layers,
  Store,
  X
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { formatRoleLabel } from '@/lib/types';

interface NavGroup {
  group: string;
  items: {
    label: string;
    href: string;
    icon: React.ElementType;
    badge?: string;
    moduleKey: string;
    requiresFinancials?: boolean;
    requiresAccounts?: boolean;
    requiresOwner?: boolean;
  }[];
}

export default function Sidebar({ mobileOpen = false, onClose }: { mobileOpen?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const { currentStaff, isFieldStaff, hasModuleAccess, isOwnerOrAdmin, canManageUsers, logout, activeOrganization } = useAuth();
  const [recycleCount, setRecycleCount] = React.useState<number>(0);
  const [pendingApprovalsCount, setPendingApprovalsCount] = React.useState<number>(0);

  const fetchRecycleCount = () => {
    const orgId = activeOrganization?.id || '';
    fetch(`/api/recycle-bin${orgId ? `?organizationId=${orgId}` : ''}`, {
      headers: orgId ? { 'x-organization-id': orgId } : {}
    })
      .then(r => r.json())
      .then(d => {
        if (d.success && d.counts) setRecycleCount(d.counts.total);
      })
      .catch(() => { });
  };

  const fetchPendingApprovals = () => {
    const orgId = activeOrganization?.id || '';
    fetch(`/api/approvals${orgId ? `?organizationId=${orgId}` : ''}`, {
      headers: orgId ? { 'x-organization-id': orgId } : {}
    })
      .then(r => r.json())
      .then(d => {
        if (d.success && d.pendingCount !== undefined) {
          setPendingApprovalsCount(d.pendingCount);
        }
      })
      .catch(() => { });
  };

  React.useEffect(() => {
    fetchRecycleCount();
    fetchPendingApprovals();
    const handleUpdate = () => {
      fetchRecycleCount();
      fetchPendingApprovals();
    };
    window.addEventListener('crm-data-updated', handleUpdate);
    return () => window.removeEventListener('crm-data-updated', handleUpdate);
  }, []);

  const showInfluencers = Boolean(
    activeOrganization?.category === 'MARKETING' ||
    activeOrganization?.businessType === 'IT_SOFTWARE' ||
    activeOrganization?.enabledModules?.includes('INFLUENCERS') ||
    activeOrganization?.id === 'org-nearlook-01'
  );

  const navGroups: NavGroup[] = [
    {
      group: 'Core Enterprise',
      items: [
        { label: 'Dashboard', href: '/', icon: LayoutDashboard, moduleKey: 'DASHBOARD' },
        { label: 'Projects', href: '/projects', icon: FolderKanban, badge: 'Active', moduleKey: 'PROJECTS' },
        { label: 'Staff Portal', href: '/portal', icon: UserCheck, badge: 'My Desk', moduleKey: 'PORTAL' },
        ...(isOwnerOrAdmin ? [{
          label: 'Owner Approvals',
          href: '/approvals',
          icon: ShieldCheck,
          badge: pendingApprovalsCount > 0 ? `${pendingApprovalsCount} PENDING` : 'Queue',
          moduleKey: 'APPROVALS',
          requiresOwner: true
        }] : []),
      ],
    },
    {
      group: 'Execution & Workflows',
      items: [
        { label: 'Tasks & Milestones', href: '/tasks', icon: CheckSquare, moduleKey: 'TASKS' },
        { label: 'Workflow Calendar', href: '/workflow-calendar', icon: Calendar, badge: 'Workflows', moduleKey: 'WORKFLOW_CALENDAR' },
        { label: 'Client Meetings', href: '/calendar', icon: CalendarDays, badge: 'Schedule', moduleKey: 'CALENDAR' },
        { label: 'Daily Task Report', href: '/daily-reports', icon: ClipboardList, badge: 'DPR', moduleKey: 'DPR' },
      ],
    },
    {
      group: 'Sales & Commercials',
      items: [
        { label: 'Services Marketplace', href: '/marketplace', icon: Store, badge: 'Live 🛍️', moduleKey: 'LEADS' },
        { label: 'Leads & Pipeline', href: '/leads', icon: Users, badge: 'Pipeline', moduleKey: 'LEADS' },
        { label: 'Service Catalogues', href: '/services', icon: Layers, badge: 'Matrix', moduleKey: 'QUOTATIONS' },
        { label: 'Client Quotations', href: '/quotations', icon: FileText, requiresAccounts: true, moduleKey: 'QUOTATIONS' },
        { label: 'Client Billing & Invoices', href: '/billing', icon: Receipt, badge: 'Invoices', moduleKey: 'BILLING' },
      ],
    },
    {
      group: 'Stores & Procurement',
      items: [
        { label: 'Materials & Inventory', href: '/inventory', icon: Boxes, badge: 'Stock', moduleKey: 'INVENTORY' },
        { label: 'Service / Operational Expenses', href: '/vendors', icon: Truck, badge: 'Expenses', moduleKey: 'VENDORS' },
        ...(showInfluencers ? [{ label: 'Influencer Directory', href: '/influencers', icon: Users, badge: 'Creators', moduleKey: 'VENDORS' }] : []),
      ],
    },
    {
      group: 'Finance & Accounting',
      items: [
        { label: 'Office Expenses & Staff', href: '/office', icon: Building, requiresFinancials: true, moduleKey: 'OFFICE' },
        { label: 'Double-Entry Accounting', href: '/accounts', icon: Landmark, badge: 'Tally', requiresFinancials: true, moduleKey: 'ACCOUNTS' },
        { label: 'User & Permissions', href: '/staff', icon: Users, badge: 'Roles', moduleKey: 'STAFF' },
      ],
    },
    {
      group: 'System Vault & Documents',
      items: [
        { label: 'Client Document Vault', href: '/vault', icon: FolderArchive, badge: 'Docs', moduleKey: 'VAULT' },
        {
          label: 'Recycle Bin',
          href: '/recycle-bin',
          icon: Trash2,
          badge: recycleCount > 0 ? `${recycleCount}` : undefined,
          moduleKey: 'RECYCLE_BIN'
        },
        {
          label: 'Company Settings',
          href: '/settings',
          icon: Settings,
          badge: 'White-Label',
          moduleKey: 'DASHBOARD'
        },
      ],
    },
  ];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 z-50 lg:z-40 text-slate-300 shadow-xl transition-transform duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center justify-between gap-2 mb-0">
            <Link href="/" onClick={() => onClose?.()} className="block group flex-1 min-w-0">
          <div className="bg-white rounded-xl p-2.5 flex items-center justify-center shadow-md shadow-orange-500/10 border border-slate-200/20 group-hover:border-orange-500/50 group-hover:shadow-orange-500/20 transition-all min-h-[50px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {activeOrganization?.logoUrl ? (
              <img
                src={activeOrganization.logoUrl}
                alt={activeOrganization.name || 'Provider Logo'}
                width={160}
                height={36}
                style={{ maxHeight: '36px', maxWidth: '100%', height: 'auto', width: 'auto', objectFit: 'contain' }}
                className="h-9 w-auto max-w-full object-contain"
              />
            ) : activeOrganization?.name ? (
              <div className="flex items-center gap-2 font-black text-slate-900 text-xs tracking-tight">
                <Store className="w-4 h-4 text-orange-500 shrink-0" />
                <span className="truncate max-w-[170px]">{activeOrganization.name}</span>
              </div>
            ) : (
              <img
                src="/logo.png"
                alt="Nearlook Mart Pvt Ltd"
                width={160}
                height={40}
                style={{ maxHeight: '40px', maxWidth: '100%', height: 'auto', width: 'auto', objectFit: 'contain' }}
                className="h-10 w-auto max-w-full object-contain"
              />
            )}
          </div>
          </Link>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition shrink-0 cursor-pointer"
                aria-label="Close Navigation"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between px-1 pt-2.5 text-[10px] text-slate-400 font-medium">
            <span className="flex items-center gap-1.5 text-slate-300 font-semibold truncate max-w-[140px]" title={activeOrganization?.name || 'Service ERP & CRM'}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
              {activeOrganization?.name || 'Service ERP & CRM'}
            </span>
          <span className="text-amber-400 font-mono tracking-wider font-bold shrink-0">
            {activeOrganization?.businessType ? activeOrganization.businessType.slice(0, 10).replace(/_/g, '') : 'ENTERPRISE'}
          </span>
        </div>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 py-4 px-3 overflow-y-auto space-y-5 scrollbar-thin scrollbar-thumb-slate-800">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter(item => {
            if (item.requiresOwner && !isOwnerOrAdmin) return false;
            if (!isOwnerOrAdmin && !hasModuleAccess(item.moduleKey)) return false;
            if (item.requiresAccounts && isFieldStaff) return false;
            return true;
          });

          if (visibleItems.length === 0) return null;

          return (
            <div key={group.group} className="space-y-1">
              <div className="px-3 pb-1 text-[10px] font-extrabold tracking-wider text-slate-400 uppercase flex items-center justify-between">
                <span>{group.group}</span>
              </div>

              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                // Check Owner-only requirements
                if (item.requiresOwner && !isOwnerOrAdmin) {
                  return null;
                }

                // Check Granular Module Permissions
                if (!isOwnerOrAdmin && !hasModuleAccess(item.moduleKey)) {
                  return null;
                }

                // RBAC Filtering for Field Staff
                if (item.requiresFinancials && isFieldStaff) {
                  return (
                    <div
                      key={item.href}
                      className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 cursor-not-allowed select-none"
                      title="Restricted: Field Staff cannot access financials"
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-slate-600" />
                        <span>{item.label}</span>
                      </div>
                      <Lock className="w-3.5 h-3.5 text-slate-600" />
                    </div>
                  );
                }

                if (item.requiresAccounts && isFieldStaff) {
                  return null;
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => onClose?.()}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${isActive
                        ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25 font-bold'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                      }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950 font-bold' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${isActive
                          ? 'bg-slate-950/20 text-slate-950'
                          : item.badge?.includes('PENDING')
                            ? 'bg-amber-500 text-slate-950 font-black animate-pulse'
                            : item.badge === 'Tally'
                              ? 'bg-purple-900/60 text-purple-300 border border-purple-700/50'
                              : 'bg-slate-800 text-amber-400 border border-slate-700'
                        }`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* User profile footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/50 flex items-center justify-between">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center font-bold text-amber-400 text-xs shrink-0">
            {currentStaff.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="overflow-hidden">
            <div className="text-xs font-bold text-slate-200 truncate">{currentStaff.name}</div>
            <div className="text-[10px] text-amber-400/90 font-medium uppercase truncate">{formatRoleLabel(currentStaff.role)}</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800/80 rounded-lg transition shrink-0 cursor-pointer"
          title="Sign Out / Logout"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
    </>
  );
}
