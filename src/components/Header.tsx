'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Plus,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  ChevronDown,
  LogOut,
  Store,
  Building,
  Copy,
  Check,
  Clock,
  Menu
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { formatRoleLabel } from '@/lib/types';

export default function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [recurringMessage, setRecurringMessage] = useState<string | null>(null);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [copiedWorkspaceCode, setCopiedWorkspaceCode] = useState(false);
  const { currentStaff, setCurrentStaff, canViewFinancials, isFieldStaff, allProfiles, logout, activeOrganization } = useAuth();

  const handleRunRecurringTasks = async () => {
    setIsGenerating(true);
    setRecurringMessage(null);
    try {
      const res = await fetch('/api/tasks/recurring', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setRecurringMessage(data.message || 'Generated weekly report tasks in ₹ INR!');
        setTimeout(() => setRecurringMessage(null), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
      case 'OWNER':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'ACCOUNT_MANAGER':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'DEVELOPER':
      case 'FIELD_STAFF':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-orange-100 text-orange-800 border-orange-200';
    }
  };

  return (
    <header className="h-14 sm:h-16 border-b border-slate-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-3 sm:px-6 gap-2 sm:gap-3 transition-colors shadow-sm w-full min-w-0">
      {/* Mobile Drawer Button + Search Bar */}
      <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0 max-w-md">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition shrink-0 cursor-pointer"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}
        <div className="relative w-full min-w-0">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search leads, packages, tasks..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 sm:pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Global Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Recurring Generator Notification */}
        {recurringMessage && (
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-300 text-emerald-700 rounded-full text-xs animate-fadeIn font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{recurringMessage}</span>
          </div>
        )}

        {/* Company Workspace Code Badge */}
        {activeOrganization?.companyCode && (
          <div
            onClick={() => {
              navigator.clipboard.writeText(activeOrganization.companyCode || '');
              setCopiedWorkspaceCode(true);
              setTimeout(() => setCopiedWorkspaceCode(false), 2000);
            }}
            className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg text-xs font-mono font-bold text-amber-900 cursor-pointer transition"
            title="Click to copy Company Workspace Code"
          >
            <Building className="w-3.5 h-3.5 text-amber-700" />
            <span>{activeOrganization.companyCode}</span>
            {copiedWorkspaceCode ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-amber-500" />}
          </div>
        )}

        {/* Tenant Plan Validity Countdown Pill */}
        {(() => {
          if (!activeOrganization) return null;
          const expiryDate = activeOrganization.access_end_date || activeOrganization.trialEndsAt;
          if (!expiryDate) return null;
          const now = Date.now();
          const expiry = new Date(expiryDate).getTime();
          const diffDays = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
          const isAnnual = activeOrganization.status === 'ACTIVE_ANNUAL' || activeOrganization.subscriptionPlan === 'ANNUAL';
          const isExpired = diffDays <= 0;

          if (isExpired) {
            return (
              <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 bg-red-50 border border-red-200 rounded-lg text-xs font-bold text-red-700" title={`Plan expired on ${expiryDate}`}>
                <Clock className="w-3.5 h-3.5 text-red-600" />
                <span>Plan Expired</span>
              </div>
            );
          }

          if (isAnnual) {
            return (
              <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 border border-indigo-200 rounded-lg text-xs font-bold text-indigo-700" title={`Annual plan expires on ${expiryDate} (${diffDays} days left)`}>
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Annual Plan: {diffDays}d left</span>
              </div>
            );
          }

          return (
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-300 rounded-lg text-xs font-bold text-amber-800" title={`Trial access expires on ${expiryDate} (${diffDays} days left)`}>
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Free Trial: {diffDays}d left</span>
            </div>
          );
        })()}

        {/* Currency indicator badge */}
        <div className="hidden lg:flex items-center gap-1 px-2.5 py-1 bg-orange-50 border border-orange-200 rounded-lg text-xs font-bold text-orange-700" title={`Active Tenant: ${activeOrganization?.name || 'Nearlook Mart'}`}>
          <span>{activeOrganization?.currencySymbol || '₹'} {activeOrganization?.currency || 'INR'}</span>
        </div>

        {/* Two-Sided Marketplace Link */}
        <Link
          href="/marketplace"
          target="_blank"
          className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all shrink-0"
          title="Open Customer Services Marketplace"
        >
          <Store className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Marketplace</span>
        </Link>

        {/* RBAC Role Switcher (Scoped strictly to Active Tenant) */}
        <div className="relative">
          <button
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 transition-all shadow-sm shrink-0"
            title="Switch Active RBAC User Role"
          >
            <div className="w-6 h-6 rounded-full bg-orange-100 border border-orange-300 flex items-center justify-center text-[10px] font-black text-orange-700 shrink-0">
              {currentStaff.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="text-left hidden md:block">
              <div className="text-[11px] font-bold text-slate-900 leading-tight">{currentStaff.name}</div>
              <div className="text-[9px] text-orange-600 font-bold uppercase">{formatRoleLabel(currentStaff.role)}</div>
            </div>
            <span className={`hidden sm:inline text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${getRoleBadgeColor(currentStaff.role)}`}>
              {currentStaff.role === 'ADMIN' || currentStaff.role === 'OWNER' ? 'Owner/Admin' : currentStaff.role === 'ACCOUNT_MANAGER' ? 'Accounts' : currentStaff.role === 'FIELD_STAFF' ? 'Field Staff' : 'Staff'}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-fadeIn text-slate-800">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Switch Active Role (RBAC)
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Test permissions & role-based data isolation live
                </p>
              </div>

              <div className="space-y-1 max-h-72 overflow-y-auto">
                {(() => {
                  const tenantProfiles = (allProfiles || []).filter(p => !activeOrganization?.id || p.organizationId === activeOrganization.id);
                  const displayProfiles = tenantProfiles.length > 0 ? tenantProfiles : [currentStaff];
                  return displayProfiles.map((profile) => {
                    const isSelected = profile.id === currentStaff.id;
                    const initials = profile.name ? profile.name.split(' ').map(n => n[0]).join('').slice(0, 2) : 'ST';
                    return (
                      <button
                        key={profile.id}
                        onClick={() => {
                          setCurrentStaff(profile);
                          setShowRoleDropdown(false);
                        }}
                        className={`w-full text-left p-2 rounded-xl transition-all flex items-center justify-between ${isSelected
                          ? 'bg-orange-50 border border-orange-300'
                          : 'hover:bg-slate-50 border border-transparent'
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-700">
                            {initials}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 leading-tight">{profile.name}</div>
                            <div className="text-[10px] text-slate-500">{profile.userId} • {profile.team ? profile.team.replace('_', ' ') : 'General'}</div>
                          </div>
                        </div>
                        <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${getRoleBadgeColor(profile.role)}`}>
                          {formatRoleLabel(profile.role)}
                        </span>
                      </button>
                    );
                  });
                })()}
              </div>

              <div className="mt-2 pt-2 border-t border-slate-100 px-2 text-[10px] text-slate-400">
                {isFieldStaff ? (
                  <span className="text-amber-600 font-bold">🔒 Field Staff mode: Financial values hidden, only assigned tasks visible.</span>
                ) : canViewFinancials ? (
                  <span className="text-emerald-600 font-bold">🔓 Unrestricted Financials & Accounts view active.</span>
                ) : null}
              </div>

              {/* Sign Out Action in Dropdown */}
              <button
                onClick={() => {
                  setShowRoleDropdown(false);
                  logout();
                }}
                className="w-full mt-2 pt-2 border-t border-slate-100 flex items-center justify-center gap-2 py-1.5 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out / Logout</span>
              </button>
            </div>
          )}
        </div>

        {/* Auto Recurring Task Generator */}
        <button
          onClick={handleRunRecurringTasks}
          disabled={isGenerating}
          title="Auto-generate recurring tasks for all active subscriptions & packages"
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 rounded-xl text-xs font-bold transition-all disabled:opacity-60 shadow-sm shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-orange-600 ${isGenerating ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Sync Packages</span>
        </button>

        {/* AI Copilot Quick Trigger */}
        <button
          type="button"
          onClick={() => {
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('open-nearlook-ai-copilot'));
            }
          }}
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-orange-500/10 to-amber-500/10 hover:from-orange-500/20 hover:to-amber-500/20 text-orange-700 border border-orange-300 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer shrink-0"
          title="Open Nearlook AI Copilot (⌘K / Ctrl+K)"
        >
          <Sparkles className="w-3.5 h-3.5 text-orange-600 animate-pulse" />
          <span className="hidden md:inline">AI Copilot</span>
          <span className="hidden lg:inline bg-orange-200/60 px-1 py-0.2 rounded text-[9px] font-mono font-bold text-orange-800">⌘K</span>
        </button>

        {/* WhatsApp Command Center Link */}
        <Link
          href="/whatsapp"
          className="hidden sm:flex relative p-2 rounded-xl text-slate-600 hover:text-orange-600 hover:bg-orange-50 transition-colors shrink-0"
          title="WhatsApp Cloud API Status"
        >
          <MessageSquare className="w-4 h-4 text-emerald-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500"></span>
        </Link>

        {/* Create Lead Quick Button */}
        <Link
          href="/leads"
          className="flex items-center gap-1 px-2.5 sm:px-4 py-1.5 sm:py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold shadow-md shadow-orange-500/25 transition-all shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Lead</span>
        </Link>

        {/* Global Logout Button */}
        <button
          onClick={logout}
          className="hidden md:flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-700 border border-slate-200 hover:border-red-300 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
          title="Sign Out / Logout"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
