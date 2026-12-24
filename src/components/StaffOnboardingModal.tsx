'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  User,
  Mail,
  Phone,
  Building,
  Calendar,
  Clock,
  DollarSign,
  Shield,
  Key,
  Lock,
  Eye,
  EyeOff,
  Copy,
  Check,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  AlertCircle,
  Sparkles,
  X
} from 'lucide-react';
import { StaffMember, StaffRole, StaffTeam, NEUTRAL_TEAM_OPTIONS, NEUTRAL_ROLE_OPTIONS } from '@/lib/types';
import { useAuth } from '@/lib/AuthContext';

interface StaffOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialStaff?: StaffMember | null;
}

const CATEGORY_TEAMS: Record<string, { key: string; label: string }[]> = {
  SALON_SPA: [
    { key: 'THERAPIES_SPA', label: 'Spa Therapies & Massage' },
    { key: 'HAIR_STYLING', label: 'Hair Styling & Grooming' },
    { key: 'SKIN_ESTHETICS', label: 'Aesthetics & Skin Care' },
    { key: 'RECEPTION_FRONTDESK', label: 'Front Desk & Reception' },
    { key: 'OPERATIONS', label: 'Operations & Housekeeping' }
  ],
  HEALTHCARE_CLINIC: [
    { key: 'DOCTORS', label: 'Doctor Consultations' },
    { key: 'NURSING', label: 'Nursing & Patient Care' },
    { key: 'DIAGNOSTICS', label: 'Diagnostics & Laboratory' },
    { key: 'ADMIN_FRONTDESK', label: 'Reception & Billing' }
  ],
  HOME_SERVICES_ELECTRICAL_PLUMBING: [
    { key: 'ELECTRICAL', label: 'Electrical Wiring & Solar' },
    { key: 'PLUMBING', label: 'Plumbing & Pipe Fitting' },
    { key: 'DISPATCH', label: 'Field Dispatch & Support' }
  ],
  APPLIANCE_REPAIR: [
    { key: 'AC_REFRIGERATION', label: 'HVAC, AC & Refrigeration' },
    { key: 'HOME_APPLIANCES', label: 'Washing Machines & TVs' },
    { key: 'AMC_CONTRACTS', label: 'Annual Maintenance AMC' }
  ]
};

const DEFAULT_TEAMS = NEUTRAL_TEAM_OPTIONS;

const MODULE_OPTIONS: { key: string; label: string }[] = [
  { key: 'DASHBOARD', label: 'Executive Dashboard & Overview' },
  { key: 'TASKS', label: 'Tasks & Milestone Management' },
  { key: 'WORKFLOW_CALENDAR', label: 'Workflow Calendar & Schedule' },
  { key: 'CALENDAR', label: 'Client Appointments & Bookings' },
  { key: 'DPR', label: 'Daily Task Progress Reports (DPR)' },
  { key: 'QUOTATIONS', label: 'Quotations & SOW Proposals' },
  { key: 'BILLING', label: 'Client Invoicing & Payment Receipts' },
  { key: 'ACCOUNTS', label: 'Double-Entry Commercial Accounts' },
  { key: 'LEADS', label: 'Lead Management & CRM Pipeline' },
  { key: 'STAFF', label: 'Staff Management & Attendance Desk' },
  { key: 'OFFICE', label: 'Office Utilities & Petty Cash' },
  { key: 'APPROVALS', label: 'Owner Approvals & Leave Requests' }
];

export default function StaffOnboardingModal({
  isOpen,
  onClose,
  onSuccess,
  initialStaff
}: StaffOnboardingModalProps) {
  const { activeOrganization } = useAuth();

  // Basic Information
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState<StaffRole>('DEVELOPER');
  const [team, setTeam] = useState<string>('');

  // Teams & Custom Roles
  const [customTeams, setCustomTeams] = useState<{ key: string; label: string }[]>([]);
  const [showAddTeamInput, setShowAddTeamInput] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');

  const [customRoles, setCustomRoles] = useState<{ key: string; label: string }[]>([]);
  const [showAddRoleInput, setShowAddRoleInput] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');

  // Shift Pickers (Start & End Time)
  const [shiftStartTime, setShiftStartTime] = useState('09:30');
  const [shiftEndTime, setShiftEndTime] = useState('18:30');

  // Compensation & Working Days
  const [monthlySalary, setMonthlySalary] = useState('35000');
  const [workingDays, setWorkingDays] = useState<number>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  });

  // Access & Credentials
  const [allowedModules, setAllowedModules] = useState<string[]>(MODULE_OPTIONS.map(m => m.key));
  const [canManageUsers, setCanManageUsers] = useState(false);
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Available Teams & Roles combining persisted org custom options + neutral defaults
  useEffect(() => {
    try {
      const orgId = activeOrganization?.id;
      const tSaved = (orgId && localStorage.getItem(`nearlook_custom_teams_${orgId}`)) || localStorage.getItem('nearlook_custom_teams');
      const rSaved = (orgId && localStorage.getItem(`nearlook_custom_roles_${orgId}`)) || localStorage.getItem('nearlook_custom_roles');
      if (tSaved) {
        const parsedT = JSON.parse(tSaved);
        if (Array.isArray(parsedT)) setCustomTeams(parsedT);
      }
      if (rSaved) {
        const parsedR = JSON.parse(rSaved);
        if (Array.isArray(parsedR)) setCustomRoles(parsedR);
      }
    } catch { /* ignore */ }
  }, [activeOrganization?.id, isOpen]);

  const availableTeams = useMemo(() => {
    const orgCat = activeOrganization?.category || (activeOrganization?.businessType as string) || 'GENERAL';
    const base = CATEGORY_TEAMS[orgCat] || DEFAULT_TEAMS;
    const map = new Map<string, string>();
    customTeams.forEach(t => { if (t.key) map.set(t.key, t.label); });
    base.forEach(t => { if (!map.has(t.key)) map.set(t.key, t.label); });
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [activeOrganization?.category, activeOrganization?.businessType, customTeams]);

  const availableRoles = useMemo(() => {
    const map = new Map<string, string>();
    NEUTRAL_ROLE_OPTIONS.forEach(r => map.set(r.key, r.label));
    customRoles.forEach(r => { if (r.key) map.set(r.key, r.label); });
    if (role && !map.has(role)) map.set(role, role.replace(/_/g, ' '));
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [customRoles, role]);

  // Current calendar month days
  const calendarMonthDays = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  }, []);

  // Live Payroll Calculation
  const numericSalary = Number(monthlySalary) || 0;
  const safeDays = workingDays > 0 ? workingDays : 30;
  const perDayRate = Math.round(numericSalary / safeDays);
  const halfDayRate = Math.round(perDayRate / 2);

  // Reset or Populate on Mount / Changes
  useEffect(() => {
    if (!isOpen) return;
    setError(null);

    if (initialStaff) {
      setName(initialStaff.name || '');
      setEmail(initialStaff.email || '');
      setPhone(initialStaff.phone || '');
      setAddress(initialStaff.address || '');
      setRole(initialStaff.role || 'DEVELOPER');
      setTeam(initialStaff.team || '');
      setMonthlySalary(String(initialStaff.monthlySalary || '35000'));
      setWorkingDays(initialStaff.workingDaysPerMonth || calendarMonthDays);
      setAllowedModules(initialStaff.allowedModules || MODULE_OPTIONS.map(m => m.key));
      setCanManageUsers(Boolean(initialStaff.canManageUsers));
      setUserId(initialStaff.userId || '');
      setPassword(initialStaff.password || 'Staff#Nearlook2026!');

      if (initialStaff.shiftStartTime && initialStaff.shiftEndTime) {
        setShiftStartTime(initialStaff.shiftStartTime);
        setShiftEndTime(initialStaff.shiftEndTime);
      } else if (initialStaff.shiftTiming) {
        const parts = initialStaff.shiftTiming.split('-');
        if (parts.length === 2) {
          // Keep defaults if format varies
        }
      }
    } else {
      // Default New Staff
      setName('');
      setEmail('');
      setPhone('');
      setAddress(activeOrganization?.city ? `${activeOrganization.city}, India` : 'Bengaluru, India');
      setRole('DEVELOPER');
      setTeam(availableTeams[0]?.key || 'OPERATIONS');
      setMonthlySalary('35000');
      setWorkingDays(calendarMonthDays);
      setAllowedModules(MODULE_OPTIONS.map(m => m.key));
      setCanManageUsers(false);
      setShiftStartTime('09:30');
      setShiftEndTime('18:30');
      setUserId(`STF-${Math.floor(100 + Math.random() * 900)}`);
      setPassword(`Staff#${Math.floor(1000 + Math.random() * 9000)}!`);
    }
  }, [isOpen, initialStaff, availableTeams, calendarMonthDays, activeOrganization]);

  if (!isOpen) return null;

  const handleAddCustomTeam = () => {
    const trimmed = newTeamName.trim();
    if (!trimmed) return;
    const key = trimmed.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '') || `DEPT_${Date.now()}`;
    const updated = [...customTeams.filter(t => t.key !== key), { key, label: trimmed }];
    setCustomTeams(updated);
    setTeam(key);
    try {
      if (activeOrganization?.id) {
        localStorage.setItem(`nearlook_custom_teams_${activeOrganization.id}`, JSON.stringify(updated));
      }
      localStorage.setItem('nearlook_custom_teams', JSON.stringify(updated));
    } catch { /* ignore */ }
    setNewTeamName('');
    setShowAddTeamInput(false);
  };

  const handleAddCustomRole = () => {
    const trimmed = newRoleName.trim();
    if (!trimmed) return;
    const key = trimmed.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '') || `ROLE_${Date.now()}`;
    const updated = [...customRoles.filter(r => r.key !== key), { key, label: trimmed }];
    setCustomRoles(updated);
    setRole(key as StaffRole);
    try {
      if (activeOrganization?.id) {
        localStorage.setItem(`nearlook_custom_roles_${activeOrganization.id}`, JSON.stringify(updated));
      }
      localStorage.setItem('nearlook_custom_roles', JSON.stringify(updated));
    } catch { /* ignore */ }
    setNewRoleName('');
    setShowAddRoleInput(false);
  };

  const handleToggleModule = (modKey: string) => {
    setAllowedModules(prev => 
      prev.includes(modKey) ? prev.filter(k => k !== modKey) : [...prev, modKey]
    );
  };

  const handleSelectAllModules = () => {
    if (allowedModules.length === MODULE_OPTIONS.length) {
      setAllowedModules([]);
    } else {
      setAllowedModules(MODULE_OPTIONS.map(m => m.key));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter staff full name.');
      return;
    }
    if (!email.trim() || !phone.trim()) {
      setError('Email and contact phone are required.');
      return;
    }

    setLoading(true);
    const combinedShift = `${shiftStartTime} - ${shiftEndTime}`;

    try {
      if (initialStaff?.id) {
        // Edit Mode (PUT)
        const res = await fetch('/api/staff', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: initialStaff.id,
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            address: address.trim(),
            role,
            team,
            monthlySalary: numericSalary,
            hourlyRate: Math.round(perDayRate / 8),
            shiftTiming: combinedShift,
            shiftStartTime,
            shiftEndTime,
            workingDaysPerMonth: safeDays,
            deductionsPerAbsence: perDayRate,
            allowedModules,
            canManageUsers,
            userId,
            password
          })
        });
        const data = await res.json();
        if (data.success) {
          onSuccess();
          onClose();
        } else {
          setError(data.error || 'Failed to update staff record.');
        }
      } else {
        // Create Mode (POST)
        const res = await fetch('/api/staff', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            organizationId: activeOrganization?.id,
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            address: address.trim(),
            role,
            team,
            monthlySalary: numericSalary,
            hourlyRate: Math.round(perDayRate / 8),
            shiftTiming: combinedShift,
            shiftStartTime,
            shiftEndTime,
            workingDaysPerMonth: safeDays,
            deductionsPerAbsence: perDayRate,
            allowedModules,
            canManageUsers,
            userId,
            password
          })
        });
        const data = await res.json();
        if (data.success) {
          onSuccess();
          onClose();
        } else {
          setError(data.error || 'Failed to onboard new staff member.');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Server connection error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 bg-black/75 backdrop-blur-xs animate-fadeIn font-sans">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-3.5 py-2.5 sm:px-5 sm:py-3 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30 flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base tracking-tight text-white truncate">
                {initialStaff ? 'Edit Staff Member' : 'Add Staff Member'}
              </h3>
              <p className="text-[11px] text-slate-400 hidden sm:block truncate">
                {activeOrganization?.name ? `${activeOrganization.name} • ${activeOrganization.companyCode || activeOrganization.id}` : 'Staff Allocation'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-3 sm:p-4 space-y-3 overflow-y-auto flex-1 text-xs text-slate-700">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex items-start gap-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Personal & Contact Information */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
              <User className="w-3.5 h-3.5 text-orange-600" />
              <span>1. Personal & Contact Details</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Official / Personal Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@domain.com"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Mobile / WhatsApp Phone *</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Residential City / Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Theni / Bengaluru, India"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Department Team, Role & Custom Shift Pickers */}
          <div className="space-y-3 pt-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
              <Building className="w-3.5 h-3.5 text-blue-600" />
              <span>2. Department Team, Role & Custom Shift Pickers</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Department Team with Add Custom option */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700">Assigned Team / Department *</label>
                  <button
                    type="button"
                    onClick={() => setShowAddTeamInput(!showAddTeamInput)}
                    className="text-[10px] text-orange-600 hover:text-orange-700 font-bold flex items-center gap-0.5"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Custom</span>
                  </button>
                </div>

                {showAddTeamInput ? (
                  <div className="flex items-center gap-1.5 animate-fadeIn">
                    <input
                      type="text"
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      placeholder="e.g. Skin Specialists"
                      className="flex-1 p-2 bg-slate-50 border border-orange-300 rounded-xl text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomTeam}
                      className="px-2.5 py-2 bg-orange-600 text-white rounded-xl text-[11px] font-bold"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddTeamInput(false)}
                      className="px-2 py-2 bg-slate-200 text-slate-700 rounded-xl text-[11px]"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <select
                    value={team}
                    onChange={(e) => setTeam(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {availableTeams.map((t) => (
                      <option key={t.key} value={t.key}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Staff Role / Designation Classification */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700">Staff Role / Designation *</label>
                  <button
                    type="button"
                    onClick={() => setShowAddRoleInput(!showAddRoleInput)}
                    className="text-[10px] text-orange-600 hover:text-orange-700 font-bold flex items-center gap-0.5"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Custom</span>
                  </button>
                </div>

                {showAddRoleInput ? (
                  <div className="flex items-center gap-1.5 animate-fadeIn">
                    <input
                      type="text"
                      value={newRoleName}
                      onChange={(e) => setNewRoleName(e.target.value)}
                      placeholder="e.g. Senior Stylist / Technician"
                      className="flex-1 p-2 bg-slate-50 border border-orange-300 rounded-xl text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomRole}
                      className="px-2.5 py-2 bg-orange-600 text-white rounded-xl text-[11px] font-bold"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddRoleInput(false)}
                      className="px-2 py-2 bg-slate-200 text-slate-700 rounded-xl text-[11px]"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as StaffRole)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {availableRoles.map(r => (
                      <option key={r.key} value={r.key}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Custom Shift Start Picker */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Shift Start Time *</span>
                </label>
                <input
                  type="time"
                  value={shiftStartTime}
                  onChange={(e) => setShiftStartTime(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              {/* Custom Shift End Picker */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Shift End Time *</span>
                </label>
                <input
                  type="time"
                  value={shiftEndTime}
                  onChange={(e) => setShiftEndTime(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 3: Salary, Calendar Working Days & Deduction Engine */}
          <div className="space-y-3 pt-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span>3. Monthly Salary & Calendar Working Days Deduction Formula</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Base Monthly Salary (₹ INR) *</label>
                <input
                  type="number"
                  value={monthlySalary}
                  onChange={(e) => setMonthlySalary(e.target.value)}
                  placeholder="35000"
                  min="0"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700">Assigned Working Days / Month *</label>
                  <span className="text-[10px] text-slate-500 font-mono">Cal: {calendarMonthDays}d</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    value={workingDays}
                    onChange={(e) => setWorkingDays(Math.max(1, Number(e.target.value) || 30))}
                    min="1"
                    max="31"
                    className="w-24 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  />
                  {/* Preset quick buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setWorkingDays(calendarMonthDays)}
                      className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition ${
                        workingDays === calendarMonthDays ? 'bg-orange-500 text-white border-orange-600' : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      Month ({calendarMonthDays}d)
                    </button>
                    <button
                      type="button"
                      onClick={() => setWorkingDays(26)}
                      className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition ${
                        workingDays === 26 ? 'bg-orange-500 text-white border-orange-600' : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      26d (Sun Off)
                    </button>
                    <button
                      type="button"
                      onClick={() => setWorkingDays(22)}
                      className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition ${
                        workingDays === 22 ? 'bg-orange-500 text-white border-orange-600' : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      22d (Sat/Sun Off)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Deduction Formula Preview */}
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-emerald-800 font-bold uppercase tracking-wider block">Live Per-Day Salary & Deduction Metric</span>
                <span className="font-mono text-emerald-950 text-sm font-black">
                  ₹{perDayRate.toLocaleString('en-IN')} / day
                </span>
                <span className="text-slate-600 ml-2 text-[11px] font-medium">
                  (Half-Day Deduction: <strong className="font-mono text-rose-700">₹{halfDayRate.toLocaleString('en-IN')}</strong>)
                </span>
              </div>
              <span className="text-[10px] bg-emerald-200 text-emerald-900 font-mono px-2 py-0.5 rounded font-bold">
                ₹{numericSalary} ÷ {safeDays}d
              </span>
            </div>
          </div>

          {/* Section 4: Module Permission Access (RBAC Matrix) */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-purple-600" />
                <span>4. Department Route & Module Access</span>
              </h4>
              <button
                type="button"
                onClick={handleSelectAllModules}
                className="text-[10px] text-orange-600 hover:text-orange-700 font-bold"
              >
                {allowedModules.length === MODULE_OPTIONS.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200">
              {MODULE_OPTIONS.map((mod) => {
                const isChecked = allowedModules.includes(mod.key);
                return (
                  <label
                    key={mod.key}
                    onClick={() => handleToggleModule(mod.key)}
                    className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition text-xs ${
                      isChecked ? 'bg-orange-50 border border-orange-200 text-orange-950 font-bold' : 'hover:bg-slate-100 text-slate-600'
                    }`}
                  >
                    <span className="shrink-0">
                      {isChecked ? <CheckSquare className="w-4 h-4 text-orange-600" /> : <Square className="w-4 h-4 text-slate-400" />}
                    </span>
                    <span className="truncate">{mod.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Section 5: Staff Login ID & Password */}
          <div className="space-y-3 pt-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
              <Key className="w-3.5 h-3.5 text-amber-600" />
              <span>5. Staff Portal Login Credentials</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Staff User ID *</label>
                <input
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="STF-102"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Security Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Security password"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono pr-16 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="p-1 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(password);
                        setCopiedPass(true);
                        setTimeout(() => setCopiedPass(false), 2000);
                      }}
                      className="p-1 text-slate-400 hover:text-slate-600"
                      title="Copy Password"
                    >
                      {copiedPass ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-1.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold rounded-xl text-xs shadow-sm flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <span>{loading ? 'Saving...' : initialStaff ? 'Update Staff' : 'Save Staff'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
