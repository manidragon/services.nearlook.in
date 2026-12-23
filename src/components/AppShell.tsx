'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import AIChatbotModal from '@/components/AIChatbotModal';
import { useAuth } from '@/lib/AuthContext';
import { ShieldAlert, ArrowLeft, UserCheck } from 'lucide-react';

const ROUTE_MODULE_MAP: Record<string, string> = {
  '/accounts': 'ACCOUNTS',
  '/billing': 'BILLING',
  '/quotations': 'QUOTATIONS',
  '/approvals': 'APPROVALS',
  '/staff': 'STAFF',
  '/office': 'OFFICE',
  '/inventory': 'INVENTORY',
  '/vendors': 'VENDORS',
  '/influencers': 'VENDORS',
  '/vault': 'VAULT',
  '/leads': 'LEADS',
  '/services': 'QUOTATIONS',
  '/tasks': 'TASKS',
  '/workflow-calendar': 'WORKFLOW_CALENDAR',
  '/calendar': 'CALENDAR',
  '/daily-reports': 'DPR',
  '/portal': 'PORTAL',
  '/recycle-bin': 'RECYCLE_BIN',
  '/settings': 'DASHBOARD'
};

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { currentStaff, isOwnerOrAdmin, hasModuleAccess, activeOrganization } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (pathname === '/login') {
      document.title = 'Nearlook Multi-Tenant Cloud | Service Provider & Customer Portal';
      return;
    }
    if (activeOrganization?.name) {
      document.title = `${activeOrganization.name} | Service Operations & CRM`;
    } else {
      document.title = 'Nearlook Enterprise | Service Operations & CRM';
    }
  }, [activeOrganization?.name, pathname]);

  // Exclude standalone layouts from standard CRM provider sidebar & header
  const isNoShellRoute =
    pathname === '/login' ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/marketplace') ||
    pathname.startsWith('/customer');

  if (isNoShellRoute) {
    return <main className="min-h-screen w-full">{children}</main>;
  }

  // Check granular route permissions for standard CRM pages
  const requiredModule = ROUTE_MODULE_MAP[pathname];
  const isPermitted = !requiredModule || isOwnerOrAdmin || hasModuleAccess(requiredModule);

  if (!isPermitted) {
    return (
      <div className="flex min-h-screen w-full overflow-x-hidden">
        <Sidebar mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
        <div className="flex-1 lg:ml-64 min-w-0 w-full flex flex-col min-h-screen">
          <Header onMenuClick={() => setMobileNavOpen(true)} />
          <main className="flex-1 p-4 sm:p-6 max-w-4xl w-full min-w-0 mx-auto flex items-center justify-center">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 text-center max-w-lg w-full animate-fadeIn">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4 border border-rose-200">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-200">
                Access Restricted
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-3">
                Department Permission Required
              </h2>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Your staff account (<strong>{currentStaff?.name || 'Staff Member'}</strong> • <span className="uppercase font-bold text-orange-600">{currentStaff?.role || 'Staff'}</span>) has not been granted access to the <strong>{requiredModule}</strong> module.
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Only company Owners, Admins, or authorized Managers can access this section.
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <Link
                  href="/portal"
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition cursor-pointer"
                >
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  <span>Go to My Staff Portal</span>
                </Link>
                <Link
                  href="/"
                  className="px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Return to Dashboard
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex min-h-screen w-full overflow-x-hidden">
        <Sidebar mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
        <div className="flex-1 lg:ml-64 min-w-0 w-full flex flex-col min-h-screen">
          <Header onMenuClick={() => setMobileNavOpen(true)} />
          <main className="flex-1 p-3 sm:p-5 lg:p-6 pb-24 max-w-7xl w-full min-w-0 mx-auto">
            {children}
          </main>
        </div>
      </div>
      <AIChatbotModal />
    </>
  );
}
