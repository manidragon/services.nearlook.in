'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  UserCheck,
  CheckSquare,
  Calendar,
  DollarSign,
  Clock,
  Square,
  FileText,
  Video,
  Send,
  Upload,
  CheckCircle2,
  AlertCircle,
  Printer,
  Download,
  X,
  Plus,
  ShieldCheck,
  Building,
  Sparkles,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Image as ImageIcon,
  Edit3,
  Trash2,
  Check,
  RotateCcw
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { Task, AttendanceRecord, LeaveApplication, StaffMember, TaskProofFile, Appointment, formatRoleLabel } from '@/lib/types';
import { formatCurrency } from '@/lib/currency';

export default function StaffPortalPage() {
  const { currentStaff, allProfiles, setCurrentStaff, activeOrganization, isOwnerOrAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<'tasks' | 'meetings' | 'attendance' | 'salary' | 'leave'>('tasks');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<string | null>(null);

  // Leave Form State
  const [leaveForm, setLeaveForm] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    leaveType: 'CASUAL' as 'CASUAL' | 'SICK' | 'PAID' | 'UNPAID',
    reason: ''
  });
  const [submittingLeave, setSubmittingLeave] = useState(false);

  // Proof Upload Modal State
  const [proofModalTask, setProofModalTask] = useState<Task | null>(null);
  const [proofForm, setProofForm] = useState({
    name: '',
    url: '',
    notes: '',
    fileSize: '1.5 MB'
  });

  const [attendanceMonth, setAttendanceMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [monthlyMarks, setMonthlyMarks] = useState<Record<string, Record<string, 'P' | 'HD' | 'PL' | 'A' | 'H'>>>({});
  const [monthlyIncentives, setMonthlyIncentives] = useState<Record<string, number>>({});

  // Task Completion & WhatsApp Share Modal State
  const [completionModal, setCompletionModal] = useState<{
    task: Task;
    completionNotes: string;
    shareData?: {
      clientMessage: string;
      clientWhatsAppUrl: string;
      ownerMessage: string;
      ownerWhatsAppUrl: string;
      progressPercent: number;
    };
  } | null>(null);

  // Fetch Portal Data
  const loadPortalData = async () => {
    try {
      setLoading(true);
      const [tasksRes, attRes, leavesRes, aptsRes] = await Promise.all([
        fetch('/api/tasks').then(r => r.json()),
        fetch('/api/attendance').then(r => r.json()),
        fetch(`/api/leaves?staffId=${currentStaff.id}`).then(r => r.json()),
        fetch('/api/calendar').then(r => r.json())
      ]);

      if (tasksRes.success) {
        // Filter tasks assigned to this staff member
        const myTasks = (tasksRes.data || []).filter((t: Task) =>
          t.assignedStaffId === currentStaff.id ||
          (t.assignedStaffName && t.assignedStaffName.toLowerCase().includes(currentStaff.name.toLowerCase()))
        );
        setTasks(myTasks);
      }

      if (aptsRes.success) {
        const myApts = (aptsRes.data || []).filter((a: Appointment) =>
          a.assignedStaffId === currentStaff.id ||
          (a.assignedStaffName && a.assignedStaffName.toLowerCase().includes(currentStaff.name.toLowerCase()))
        );
        setAppointments(myApts);
      }

      if (attRes.success) {
        const myAttendance = (attRes.data || []).filter((a: AttendanceRecord) => a.staffId === currentStaff.id);
        setAttendance(myAttendance);
      }

      if (leavesRes.success) {
        setLeaves(leavesRes.data || []);
      }
    } catch (e) {
      console.error('Failed to load portal data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortalData();
  }, [currentStaff.id]);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const todayDate = new Date().toISOString().split('T')[0];
  const todayAttendance = attendance.find(a => a.date === todayDate);

  const [liveShiftSeconds, setLiveShiftSeconds] = useState(0);

  useEffect(() => {
    if (!todayAttendance || !todayAttendance.clockInTime || todayAttendance.clockOutTime) {
      setLiveShiftSeconds(0);
      return;
    }

    const computeSeconds = () => {
      const created = new Date(todayAttendance.createdAt).getTime();
      if (!isNaN(created) && created > 0) {
        return Math.max(0, Math.floor((Date.now() - created) / 1000));
      }
      return 0;
    };

    setLiveShiftSeconds(computeSeconds());
    const interval = setInterval(() => {
      setLiveShiftSeconds(computeSeconds());
    }, 1000);

    return () => clearInterval(interval);
  }, [todayAttendance?.clockInTime, todayAttendance?.clockOutTime, todayAttendance?.createdAt]);

  const formatElapsed = (sec: number) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Clock In / Clock Out Action
  const handleClockIn = async () => {
    const today = new Date().toISOString().split('T')[0];
    const existing = attendance.find(a => a.date === today);
    if (existing) {
      showToast(`Already checked in for today (${existing.status})!`);
      return;
    }

    const now = new Date();
    const clockInTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    // Compare with scheduled shiftStartTime
    let status: 'PRESENT' | 'HALF_DAY' = 'PRESENT';
    let punctualityNote = `Check-in at ${clockInTime}`;

    if (currentStaff.shiftStartTime) {
      const m = currentStaff.shiftStartTime.match(/(\d+):(\d+)(?:\s*(AM|PM))?/i);
      if (m) {
        let h = parseInt(m[1], 10);
        const min = parseInt(m[2], 10);
        const ampm = m[3]?.toUpperCase();
        if (ampm === 'PM' && h < 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        const shiftMins = h * 60 + min;
        const nowMins = now.getHours() * 60 + now.getMinutes();
        const diffMins = nowMins - shiftMins;

        if (diffMins > 120) {
          status = 'HALF_DAY';
          punctualityNote = `Late Check-in (${Math.round(diffMins / 60)} hrs late vs shift ${currentStaff.shiftStartTime}) - Half-Day`;
        } else if (diffMins > 15) {
          status = 'PRESENT';
          punctualityNote = `Late Check-in (${diffMins} min late vs shift ${currentStaff.shiftStartTime})`;
        } else {
          punctualityNote = `On-time Check-in (Scheduled: ${currentStaff.shiftStartTime})`;
        }
      }
    }

    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffId: currentStaff.id,
          date: today,
          status,
          reason: `Daily Check-in via Staff Portal • ${punctualityNote}`,
          clockInTime
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`✓ Clocked in at ${clockInTime}! (${punctualityNote})`);
        loadPortalData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleClockOut = async () => {
    if (!todayAttendance) return;
    const now = new Date();
    const clockOutTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    let durationMinutes = 0;
    const createdTime = new Date(todayAttendance.createdAt).getTime();
    if (!isNaN(createdTime) && createdTime > 0) {
      durationMinutes = Math.max(1, Math.round((now.getTime() - createdTime) / 60000));
    } else {
      durationMinutes = Math.max(1, Math.round(liveShiftSeconds / 60));
    }

    try {
      const res = await fetch('/api/attendance', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: todayAttendance.id,
          clockOutTime,
          durationMinutes,
          reason: `${todayAttendance.reason || 'Normal workday shift'} • Clocked out at ${clockOutTime} (${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m)`
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`✓ Shift concluded! Clocked out at ${clockOutTime}. Total time: ${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`);
        loadPortalData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submit Leave Application
  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveForm.reason.trim()) {
      alert('Please provide a reason for the leave application.');
      return;
    }

    const start = new Date(leaveForm.startDate);
    const end = new Date(leaveForm.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const daysCount = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    try {
      setSubmittingLeave(true);
      const res = await fetch('/api/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffId: currentStaff.id,
          staffName: currentStaff.name,
          staffRole: currentStaff.role,
          staffEmail: currentStaff.email,
          startDate: leaveForm.startDate,
          endDate: leaveForm.endDate,
          daysCount,
          leaveType: leaveForm.leaveType,
          reason: leaveForm.reason
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('✓ Leave request submitted! Routed to Owner for approval.');
        setLeaveForm({
          startDate: new Date().toISOString().split('T')[0],
          endDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          leaveType: 'CASUAL',
          reason: ''
        });
        loadPortalData();
      } else {
        alert(data.error || 'Failed to submit leave.');
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSubmittingLeave(false);
    }
  };

  // Upload Task Proof / Screenshot
  const handleAddProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofModalTask) return;

    try {
      const res = await fetch(`/api/tasks/${proofModalTask.id}/proof`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(proofForm)
      });
      const data = await res.json();
      if (data.success) {
        showToast('✓ Proof deliverable uploaded successfully!');
        setProofModalTask(null);
        setProofForm({ name: '', url: '', notes: '', fileSize: '1.5 MB' });
        loadPortalData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Complete Task & Trigger WhatsApp Share
  const handleCompleteTask = async (task: Task) => {
    try {
      const res = await fetch(`/api/tasks/${task.id}/complete-share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staff: currentStaff,
          completionNotes: 'Deliverable finalized, reviewed, and ready for deployment.'
        })
      });
      const data = await res.json();
      if (data.success) {
        setCompletionModal({
          task,
          completionNotes: 'Deliverable finalized, reviewed, and ready for deployment.',
          shareData: data.data
        });
        loadPortalData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Salary Calculations
  const monthlySalary = currentStaff.monthlySalary || 65000;
  const absentDays = attendance.filter(a => a.status === 'ABSENT').length;
  const halfDays = attendance.filter(a => a.status === 'HALF_DAY').length;
  const dailyRate = Math.round(monthlySalary / 30);
  const totalDeductions = (absentDays * dailyRate) + (halfDays * Math.round(dailyRate / 2));
  const netSalary = Math.max(0, monthlySalary - totalDeductions);

  // Interactive Salary Slip State & Custom Editor
  const [showSlipModal, setShowSlipModal] = useState(false);
  const [isEditingSlip, setIsEditingSlip] = useState(false);
  const [slipData, setSlipData] = useState<{
    companyName: string;
    companyAddress: string;
    companyTagline: string;
    monthYear: string;
    employeeName: string;
    employeeId: string;
    designation: string;
    department: string;
    paymentMode: string;
    bankRef: string;
    basicSalary: number;
    earnings: { id: string; label: string; amount: number }[];
    deductions: { id: string; label: string; amount: number }[];
    signatoryLabel: string;
    remarks: string;
  }>({
    companyName: '',
    companyAddress: '',
    companyTagline: '',
    monthYear: '',
    employeeName: '',
    employeeId: '',
    designation: '',
    department: '',
    paymentMode: 'Direct Bank Transfer / NEFT',
    bankRef: '',
    basicSalary: 65000,
    earnings: [],
    deductions: [],
    signatoryLabel: 'Authorized Executive / HR Director',
    remarks: 'Confidential document generated automatically by Service Operations HR & Payroll System.'
  });

  const [newEarningLabel, setNewEarningLabel] = useState('');
  const [newEarningAmount, setNewEarningAmount] = useState('');
  const [newDeductionLabel, setNewDeductionLabel] = useState('');
  const [newDeductionAmount, setNewDeductionAmount] = useState('');

  const handleOpenSlip = () => {
    const currentMonthYear = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    setSlipData({
      companyName: activeOrganization?.name || 'Nearlook Operations',
      companyAddress: activeOrganization?.address ? `${activeOrganization.address}, ${activeOrganization.city || ''}` : 'Official Operations Center',
      companyTagline: activeOrganization?.tagline || (activeOrganization?.taxId ? `${activeOrganization.taxLabel || 'GSTIN'}: ${activeOrganization.taxId}` : 'Professional Service Operations'),
      monthYear: currentMonthYear,
      employeeName: currentStaff.name,
      employeeId: currentStaff.userId,
      designation: formatRoleLabel(currentStaff.role),
      department: currentStaff.team || 'Operations',
      paymentMode: 'Direct Bank Transfer / NEFT',
      bankRef: `CMS-SAL-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-0921`,
      basicSalary: monthlySalary,
      earnings: [
        { id: 'e1', label: 'House Rent Allowance (HRA)', amount: Math.round(monthlySalary * 0.2) },
        { id: 'e2', label: 'Conveyance & Travel Allowance', amount: 3000 },
        { id: 'e3', label: 'Performance / Special Allowance', amount: 2500 }
      ],
      deductions: [
        { id: 'd1', label: `Absence Deductions (${absentDays} Day(s) + ${halfDays} Half-day)`, amount: totalDeductions },
        { id: 'd2', label: 'Provident Fund (PF)', amount: 1800 },
        { id: 'd3', label: 'Professional Tax (PT)', amount: 200 }
      ],
      signatoryLabel: `Authorized Executive (${activeOrganization?.name || 'Director'})`,
      remarks: 'Confidential document generated automatically by Nearlook Enterprise HR & Payroll System.'
    });
    setIsEditingSlip(false);
    setShowSlipModal(true);
  };

  const handleAddEarning = () => {
    if (!newEarningLabel.trim()) return;
    const amt = parseFloat(newEarningAmount) || 0;
    setSlipData(prev => ({
      ...prev,
      earnings: [...prev.earnings, { id: `e_${Date.now()}`, label: newEarningLabel.trim(), amount: amt }]
    }));
    setNewEarningLabel('');
    setNewEarningAmount('');
  };

  const handleRemoveEarning = (id: string) => {
    setSlipData(prev => ({
      ...prev,
      earnings: prev.earnings.filter(e => e.id !== id)
    }));
  };

  const handleAddDeduction = () => {
    if (!newDeductionLabel.trim()) return;
    const amt = parseFloat(newDeductionAmount) || 0;
    setSlipData(prev => ({
      ...prev,
      deductions: [...prev.deductions, { id: `d_${Date.now()}`, label: newDeductionLabel.trim(), amount: amt }]
    }));
    setNewDeductionLabel('');
    setNewDeductionAmount('');
  };

  const handleRemoveDeduction = (id: string) => {
    setSlipData(prev => ({
      ...prev,
      deductions: prev.deductions.filter(d => d.id !== id)
    }));
  };

  const liveGrossEarnings = (Number(slipData.basicSalary) || 0) + slipData.earnings.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const liveTotalDeductions = slipData.deductions.reduce((s, d) => s + (Number(d.amount) || 0), 0);
  const liveNetSalary = Math.max(0, liveGrossEarnings - liveTotalDeductions);

  const handlePrintSlip = () => {
    const prevTitle = document.title;
    document.title = `${slipData.companyName} | Official Payslip - ${slipData.employeeName} - ${slipData.monthYear}`;
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 1000);
  };

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-xl flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-amber-300" />
          <span>{notification}</span>
        </div>
      )}

      {/* Staff Identity & Quick Action Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-5 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400 font-black text-sm sm:text-lg shrink-0">
            {currentStaff.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h1 className="text-base sm:text-xl font-black tracking-tight truncate">{currentStaff.name}</h1>
              <span className="font-mono text-[9px] font-black px-1.5 py-0.5 rounded bg-slate-800 text-amber-400 border border-slate-700 shrink-0">
                {currentStaff.userId}
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 truncate">
              <span className="text-amber-400 font-bold uppercase">{formatRoleLabel(currentStaff.role)}</span>
              {' • '}
              <span>{currentStaff.shiftTiming || '09:30 AM - 07:30 PM'}</span>
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Switch Profile Dropdown for quick testing (Tenant-Isolated) */}
          <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1.5 rounded-xl border border-slate-700 text-[11px] sm:text-xs">
            <span className="text-slate-400 text-[9px] uppercase font-bold">Staff:</span>
            <select
              value={currentStaff.id}
              onChange={(e) => {
                const found = allProfiles.find(p => p.id === e.target.value);
                if (found) setCurrentStaff(found);
              }}
              className="bg-transparent text-amber-300 font-bold focus:outline-none cursor-pointer"
            >
              {allProfiles
                .filter(p => !activeOrganization || (p.organizationId || 'org-nearlook-01') === activeOrganization.id)
                .map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                    {p.name} ({formatRoleLabel(p.role)})
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {/* Navigation Tab Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-bold text-xs transition ${activeTab === 'tasks'
            ? 'bg-amber-500 text-slate-950 shadow-sm'
            : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>My Assigned Tasks ({tasks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('meetings')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-bold text-xs transition ${activeTab === 'meetings'
            ? 'bg-amber-500 text-slate-950 shadow-sm'
            : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
        >
          <Video className="w-4 h-4" />
          <span>My Meetings ({appointments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-bold text-xs transition ${activeTab === 'attendance'
            ? 'bg-amber-500 text-slate-950 shadow-sm'
            : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
        >
          <Clock className="w-4 h-4" />
          <span>Attendance & Logs ({attendance.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('salary')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-bold text-xs transition ${activeTab === 'salary'
            ? 'bg-amber-500 text-slate-950 shadow-sm'
            : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Salary & Payslip</span>
        </button>

        <button
          onClick={() => setActiveTab('leave')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-bold text-xs transition ${activeTab === 'leave'
            ? 'bg-amber-500 text-slate-950 shadow-sm'
            : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Apply for Leave ({leaves.length})</span>
        </button>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: MY ASSIGNED TASKS */}
      {/* ===================================================================== */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div>
              <h2 className="text-base font-black text-slate-900">Assigned Tasks & Deliverables</h2>
              <p className="text-xs text-slate-500 mt-0.5">Tasks assigned directly to you across active client orders.</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full">
              {tasks.filter(t => t.status !== 'COMPLETED').length} Pending Tasks
            </span>
          </div>

          {tasks.length === 0 ? (
            <div className="p-12 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">
              <CheckSquare className="w-12 h-12 mx-auto mb-2 text-slate-300" />
              <p className="font-semibold text-sm">No tasks currently assigned to you.</p>
              <p className="text-xs mt-1">Check back once your Manager schedules new service tasks.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={`bg-white rounded-2xl border p-5 shadow-sm transition hover:shadow-md flex flex-col justify-between ${task.status === 'COMPLETED' ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
                    }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {task.clientName || 'Agency Project'}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${task.status === 'COMPLETED'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : task.status === 'IN_PROGRESS'
                          ? 'bg-blue-100 text-blue-800 border-blue-300'
                          : 'bg-amber-100 text-amber-800 border-amber-300'
                        }`}>
                        {task.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className={`text-base font-extrabold ${task.status === 'COMPLETED' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="text-xs text-slate-500 line-clamp-2">{task.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-2 border-t border-slate-100">
                      <span>Target: <strong className="text-slate-700">{task.dueDate || 'Scheduled Window'}</strong></span>
                      <span>•</span>
                      <span>Est: <strong className="text-slate-700">{task.estimatedHours} hrs</strong></span>
                      <span>•</span>
                      <span className="text-amber-700 font-bold">{task.priority} Priority</span>
                    </div>

                    {/* Proof Deliverables List */}
                    {task.proofFiles && task.proofFiles.length > 0 && (
                      <div className="mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Attached Proof Deliverables:</span>
                        {task.proofFiles.map(pf => (
                          <div key={pf.id} className="flex items-center justify-between text-[11px] text-slate-700">
                            <span className="flex items-center gap-1 font-semibold truncate max-w-[200px]">
                              <ImageIcon className="w-3.5 h-3.5 text-blue-500" />
                              {pf.name}
                            </span>
                            <a href={pf.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-0.5 text-[10px]">
                              View ↗
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Task Actions */}
                  <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setProofModalTask(task);
                        setProofForm({ name: `${task.title} - Result Screenshot`, url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600', notes: 'Campaign metrics & deliverable verified', fileSize: '2.1 MB' });
                      }}
                      className="flex items-center space-x-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition"
                    >
                      <Upload className="w-3.5 h-3.5 text-slate-600" />
                      <span>Upload Proof / Ad Results</span>
                    </button>

                    {task.status !== 'COMPLETED' ? (
                      <button
                        onClick={() => handleCompleteTask(task)}
                        className="flex items-center space-x-1 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-sm transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Done & Share</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleCompleteTask(task)}
                        className="flex items-center space-x-1 px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold hover:bg-emerald-100 transition"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Re-share with Client</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB: MY ASSIGNED MEETINGS & APPOINTMENTS (PHASE 15) */}
      {/* ===================================================================== */}
      {activeTab === 'meetings' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
                  <Video className="w-4 h-4 text-orange-600" />
                  My Scheduled Client Meetings & Consultations
                </h3>
                <p className="text-xs text-slate-500">Live calendar sync for sessions assigned to your profile.</p>
              </div>
              <Link
                href="/calendar"
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              >
                <span>Full Calendar</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>

            {appointments.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-2">
                <Video className="w-8 h-8 mx-auto text-slate-300" />
                <p className="font-bold text-xs">No client meetings or consultations scheduled for you.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {appointments.map(apt => (
                  <div key={apt.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{apt.title}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200 font-bold">
                          {apt.appointmentType.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        Client: <span className="font-semibold text-slate-700">{apt.clientName || 'General Client'}</span> • Host: <span className="font-semibold text-slate-700">{apt.assignedStaffName || 'Team'}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right text-xs">
                        <span className="font-mono font-bold text-slate-800 block">{apt.date}</span>
                        <span className="text-slate-500 font-mono text-[11px]">{apt.startTime} - {apt.endTime}</span>
                      </div>
                      {apt.meetingLink && (
                        <a
                          href={apt.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: ATTENDANCE & DAILY CLOCK-IN */}
      {/* ===================================================================== */}
      {activeTab === 'attendance' && (
        <div className="space-y-5">
          {/* Attendance KPI Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
            <div className="bg-white p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200 shadow-xs text-center min-w-0">
              <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase block truncate">Recorded</span>
              <p className="text-base sm:text-xl font-black text-slate-900 mt-0.5">{attendance.length}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl shadow-xs text-center min-w-0">
              <span className="text-[9px] sm:text-[10px] font-bold text-emerald-700 uppercase block truncate">Present</span>
              <p className="text-base sm:text-xl font-black text-emerald-800 mt-0.5">
                {attendance.filter(a => a.status === 'PRESENT').length}
              </p>
            </div>
            <div className="bg-amber-50 border border-amber-200 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl shadow-xs text-center min-w-0">
              <span className="text-[9px] sm:text-[10px] font-bold text-amber-700 uppercase block truncate">Leaves</span>
              <p className="text-base sm:text-xl font-black text-amber-800 mt-0.5">
                {attendance.filter(a => a.status === 'PRE_APPLIED_LEAVE').length}
              </p>
            </div>
            <div className="bg-rose-50 border border-rose-200 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl shadow-xs text-center min-w-0">
              <span className="text-[9px] sm:text-[10px] font-bold text-rose-700 uppercase block truncate">Absent</span>
              <p className="text-base sm:text-xl font-black text-rose-800 mt-0.5">
                {absentDays}
              </p>
            </div>
          </div>

          {/* Owner / Admin Monthly Attendance & Leave Register (All Real Staff) */}
          {(() => {
            const [yrStr, moStr] = attendanceMonth.split('-');
            const yr = Number(yrStr) || new Date().getFullYear();
            const mo = (Number(moStr) || (new Date().getMonth() + 1)) - 1;
            const daysInMo = new Date(yr, mo + 1, 0).getDate();
            const cycleOrder: Array<'P' | 'HD' | 'PL' | 'A' | 'H' | ''> = ['P', 'HD', 'PL', 'A', 'H', ''];
            const badgeStyle: Record<string, string> = {
              P: 'bg-emerald-100 text-emerald-800 border-emerald-300',
              HD: 'bg-amber-100 text-amber-800 border-amber-300',
              PL: 'bg-blue-100 text-blue-800 border-blue-300',
              A: 'bg-rose-100 text-rose-800 border-rose-300',
              H: 'bg-purple-100 text-purple-800 border-purple-300'
            };

            return (
              <div className="space-y-3">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-amber-600" />
                      <span>Monthly Attendance, Leave Deduction & Performance Incentives</span>
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Mark daily attendance for all staff (P → HD → PL → A → H). Enter end-of-month incentives separately.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-600">Month:</span>
                    <input
                      type="month"
                      value={attendanceMonth}
                      onChange={(e) => setAttendanceMonth(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900"
                    />
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  <span className="text-slate-500 mr-1">Click any date cell to update:</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">P - Present (8h)</span>
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">HD - Half Day (4h)</span>
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">PL - Paid Leave (0 deduction)</span>
                  <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200">A - Absent (LOP)</span>
                  <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">H - Holiday / Sunday</span>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-white text-[10px] uppercase tracking-wider">
                        <th className="py-3 px-3 sticky left-0 bg-slate-900 z-10 min-w-[140px]">Staff Member</th>
                        <th className="py-3 px-2 text-right whitespace-nowrap">Fixed CTC</th>
                        {Array.from({ length: daysInMo }).map((_, i) => (
                          <th key={i} className="py-2 px-1.5 text-center min-w-[28px]">{i + 1}</th>
                        ))}
                        <th className="py-3 px-2 text-center">Present</th>
                        <th className="py-3 px-2 text-center">Absent</th>
                        <th className="py-3 px-2 text-right whitespace-nowrap">Leave Deduction</th>
                        <th className="py-3 px-2 text-right whitespace-nowrap">Payable Salary</th>
                        <th className="py-3 px-2 text-right whitespace-nowrap">Incentive (₹)</th>
                        <th className="py-3 px-3 text-right whitespace-nowrap bg-amber-500 text-slate-950 font-black">Total for Month</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {allProfiles
                        .filter(p => !activeOrganization || (p.organizationId || 'org-nearlook-01') === activeOrganization.id)
                        .map((st) => {
                        const stMap = monthlyMarks[st.id] || {};
                        let presentDays = 0;
                        let lopDays = 0;
                        for (let d = 1; d <= daysInMo; d++) {
                          const key = `${attendanceMonth}-${String(d).padStart(2, '0')}`;
                          const mark = stMap[key];
                          if (mark === 'P' || mark === 'PL' || mark === 'H') presentDays += 1;
                          else if (mark === 'HD') {
                            presentDays += 0.5;
                            lopDays += 0.5;
                          } else if (mark === 'A') {
                            lopDays += 1;
                          }
                        }
                        const baseSal = Number((st as any).baseMonthlySalary || st.monthlySalary || 0);
                        const workDays = Number((st as any).workingDaysPerMonth || 26);
                        const deduction = Math.round((baseSal / Math.max(1, workDays)) * lopDays);
                        const payableSalary = Math.max(0, baseSal - deduction);
                        const incentive = Number(monthlyIncentives[st.id] || 0);
                        const totalForMonth = payableSalary + incentive;

                        return (
                          <tr key={st.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 sticky left-0 bg-white z-10 border-r border-slate-100">
                              <div className="font-bold text-slate-900">{st.name}</div>
                              <div className="text-[10px] text-slate-400 font-mono">{st.role === 'DEVELOPER' ? 'STAFF' : st.role}</div>
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-700 whitespace-nowrap">
                              ₹{baseSal.toLocaleString('en-IN')}
                            </td>
                            {Array.from({ length: daysInMo }).map((_, i) => {
                              const d = i + 1;
                              const key = `${attendanceMonth}-${String(d).padStart(2, '0')}`;
                              const mark = stMap[key] || '';
                              return (
                                <td key={key} className="py-1.5 px-0.5 text-center">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextIdx = (cycleOrder.indexOf(mark as any) + 1) % cycleOrder.length;
                                      const nextMark = cycleOrder[nextIdx];
                                      setMonthlyMarks(prev => {
                                        const cur = { ...(prev[st.id] || {}) };
                                        if (!nextMark) delete cur[key];
                                        else cur[key] = nextMark as any;
                                        return { ...prev, [st.id]: cur };
                                      });
                                    }}
                                    className={`w-6 h-6 rounded text-[10px] font-black border transition cursor-pointer ${
                                      mark ? badgeStyle[mark] : 'bg-slate-50 text-slate-300 border-slate-200 hover:border-slate-400'
                                    }`}
                                  >
                                    {mark || '—'}
                                  </button>
                                </td>
                              );
                            })}
                            <td className="py-2.5 px-2 text-center font-bold text-emerald-700">{presentDays}d</td>
                            <td className="py-2.5 px-2 text-center font-bold text-rose-600">{lopDays}d</td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold text-rose-600 whitespace-nowrap">
                              -₹{deduction.toLocaleString('en-IN')}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                              ₹{payableSalary.toLocaleString('en-IN')}
                            </td>
                            <td className="py-2.5 px-2 text-right">
                              <input
                                type="number"
                                min={0}
                                value={incentive || ''}
                                placeholder="0"
                                onChange={(e) => setMonthlyIncentives(prev => ({ ...prev, [st.id]: Math.max(0, Number(e.target.value) || 0) }))}
                                className="w-20 px-2 py-1 bg-amber-50 border border-amber-200 rounded-lg text-right font-mono font-bold text-slate-900 text-xs"
                              />
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-700 bg-amber-50/40 whitespace-nowrap">
                              ₹{totalForMonth.toLocaleString('en-IN')}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {/* Attendance History Table (No Check In for Today button) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-black text-sm text-slate-900">Attendance Log History</h3>
            </div>

            {attendance.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">No attendance records logged yet.</div>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {attendance.map((rec) => (
                  <div key={rec.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">{rec.date}</span>
                        {(rec.clockInTime || rec.clockOutTime) && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                            ⏱ {rec.clockInTime || '—'} → {rec.clockOutTime || 'Active'}
                            {rec.durationMinutes ? ` (${Math.floor(rec.durationMinutes / 60)}h ${rec.durationMinutes % 60}m)` : ''}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-500 text-[11px] mt-0.5">{rec.reason || 'Normal workday shift'}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${rec.status === 'PRESENT'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : rec.status === 'PRE_APPLIED_LEAVE'
                          ? 'bg-blue-100 text-blue-800 border-blue-300'
                          : rec.status === 'HALF_DAY'
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-rose-100 text-rose-800 border-rose-300'
                        }`}>
                        {rec.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: SALARY & PAYSLIP */}
      {/* ===================================================================== */}
      {activeTab === 'salary' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">CURRENT MONTHLY PAYROLL</span>
              <h2 className="text-3xl font-black mt-1">₹{netSalary.toLocaleString('en-IN')}</h2>
              <p className="text-xs text-slate-400 mt-1">
                Net Salary Payable after attendance & absence reconciliations.
              </p>
            </div>
            <button
              onClick={handleOpenSlip}
              className="flex items-center space-x-2 px-5 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg transition self-start md:self-auto cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>View & Print Official Payslip</span>
            </button>
          </div>

          {/* Breakdown Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Gross Monthly Base</span>
              <p className="text-xl font-black text-slate-900 font-mono mt-1">
                ₹{monthlySalary.toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Agreed contractual retainer/salary</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Absence Deductions</span>
              <p className="text-xl font-black text-rose-600 font-mono mt-1">
                -₹{totalDeductions.toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {absentDays} unapproved absence(s) • ₹{dailyRate}/day
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Payment Cycle Status</span>
              <p className="text-xl font-black text-emerald-600 font-mono mt-1">
                {currentStaff.salaryPaidDate || 'Ready for Payout'}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Direct Bank Transfer / NEFT</p>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: APPLY FOR LEAVE */}
      {/* ===================================================================== */}
      {activeTab === 'leave' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Apply For Leave Form (5 cols) */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-black text-slate-900">Submit Leave Application</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Submitted leaves route directly to Owner / Superadmin for review.
              </p>
            </div>

            <form onSubmit={handleApplyLeave} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Leave Type *</label>
                <select
                  value={leaveForm.leaveType}
                  onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="CASUAL">Casual Leave (Personal / Family)</option>
                  <option value="SICK">Sick Leave (Medical / Health)</option>
                  <option value="PAID">Paid Privilege Leave</option>
                  <option value="UNPAID">Unpaid Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">From Date *</label>
                  <input
                    type="date"
                    required
                    value={leaveForm.startDate}
                    onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">To Date *</label>
                  <input
                    type="date"
                    required
                    value={leaveForm.endDate}
                    onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Reason for Leave *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="e.g. Attending family wedding, doctor appointment, or medical recovery..."
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 leading-relaxed"
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 leading-relaxed">
                🔔 <strong>Owner Approval Workflow:</strong> Once submitted, your application enters a <strong>Pending Approval</strong> state. Only upon Owner approval will your leave balance and attendance record be formally adjusted.
              </div>

              <button
                type="submit"
                disabled={submittingLeave}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl shadow-md transition disabled:opacity-50"
              >
                {submittingLeave ? 'Submitting Application...' : 'Send Leave Request to Owner'}
              </button>
            </form>
          </div>

          {/* Right: My Leave History & Approval Tracker (7 cols) */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-black text-slate-900">My Leave Applications & Live Status</h3>

            {leaves.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-xl">
                No leave requests filed yet. Use the form on the left to apply.
              </div>
            ) : (
              <div className="space-y-3">
                {leaves.map((l) => (
                  <div
                    key={l.id}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900">{l.leaveType} LEAVE</span>
                        <span className="font-mono text-slate-400">•</span>
                        <span className="font-mono text-slate-600 font-bold">{l.daysCount} day(s)</span>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full font-black text-[10px] border ${l.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : l.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-800 border-rose-300'
                          : 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse'
                        }`}>
                        {l.status}
                      </span>
                    </div>

                    <p className="text-slate-600">{l.reason}</p>

                    <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-200/60 text-[11px] text-slate-400 font-mono">
                      <span>Duration: {l.startDate} to {l.endDate}</span>
                      {l.reviewedByStaffName && (
                        <span className="text-slate-600 font-semibold">
                          Reviewed by {l.reviewedByStaffName} ({l.reviewNotes || l.status})
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1: PROOF / SCREENSHOT UPLOAD MODAL */}
      {/* ===================================================================== */}
      {proofModalTask && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-1.5 sm:p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 flex flex-col max-h-[94vh] overflow-hidden animate-fadeIn">
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-100 bg-white shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Upload className="w-4 h-4 text-amber-500 shrink-0" />
                <h3 className="font-bold text-sm text-slate-900 truncate">Upload Task Proof</h3>
              </div>
              <button onClick={() => setProofModalTask(null)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddProof} className="p-3 sm:p-4 space-y-2.5 text-xs overflow-y-auto flex-1">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Deliverable Title *</label>
                <input
                  type="text"
                  required
                  value={proofForm.name}
                  onChange={(e) => setProofForm({ ...proofForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Screenshot / Cloud URL *</label>
                <input
                  type="url"
                  required
                  value={proofForm.url}
                  onChange={(e) => setProofForm({ ...proofForm, url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Execution & Metric Notes</label>
                <textarea
                  rows={3}
                  value={proofForm.notes}
                  onChange={(e) => setProofForm({ ...proofForm, notes: e.target.value })}
                  placeholder="e.g. Click-through rate reached 4.2%, 18 conversions recorded, code approved in PR #42..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setProofModalTask(null)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs shadow-sm whitespace-nowrap"
                >
                  Save Proof
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: TASK COMPLETED & CLIENT WHATSAPP SHARE MODAL */}
      {/* ===================================================================== */}
      {completionModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-1.5 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 flex flex-col max-h-[94vh] overflow-hidden animate-fadeIn">
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-100 bg-emerald-50 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <h3 className="font-bold text-sm text-emerald-950 truncate">Task Completed!</h3>
              </div>
              <button onClick={() => setCompletionModal(null)} className="p-1 rounded-lg hover:bg-emerald-100 text-emerald-700 shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 sm:p-4 space-y-2.5 text-xs overflow-y-auto flex-1">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">Overall Project Progress</span>
                  <p className="text-xl font-black text-emerald-900 mt-0.5">
                    {completionModal.shareData?.progressPercent || 100}% Completed
                  </p>
                </div>
                <span className="text-2xl">🚀</span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Pre-formatted Client WhatsApp Message</label>
                <textarea
                  rows={7}
                  readOnly
                  value={completionModal.shareData?.clientMessage || ''}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px] text-slate-800 leading-relaxed"
                />
              </div>

              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600">
                🔔 <strong>Owner</strong> has been simultaneously notified in the ERP activity audit trail.
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-100 bg-slate-50 shrink-0">
              <button
                onClick={() => setCompletionModal(null)}
                className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg text-xs"
              >
                Done
              </button>

              {completionModal.shareData?.clientWhatsAppUrl && (
                <a
                  href={completionModal.shareData.clientWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs shadow-sm transition whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send WhatsApp ↗</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: OFFICIAL PRINTABLE SALARY SLIP & LIVE EDITOR */}
      {/* ===================================================================== */}
      {showSlipModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4 slip-modal-backdrop">
          <div className={`bg-white rounded-3xl w-full shadow-2xl border border-slate-200 flex flex-col max-h-[95vh] overflow-hidden animate-fadeIn transition-all slip-modal-container ${isEditingSlip ? 'max-w-6xl' : 'max-w-2xl'}`}>
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-3.5 border-b border-slate-100 bg-white shrink-0">
              <div className="flex items-center space-x-2.5">
                <FileText className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="font-black text-sm text-slate-900">Official Monthly Salary Slip</h3>
                  <p className="text-[10px] text-slate-500">{slipData.companyName} • {slipData.monthYear}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isOwnerOrAdmin && (
                  <button
                    type="button"
                    onClick={() => setIsEditingSlip(!isEditingSlip)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${isEditingSlip
                        ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-inner'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                      }`}
                  >
                    <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                    <span>{isEditingSlip ? 'Close Editor' : 'Edit Slip'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowSlipModal(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body: Split or Single View */}
            <div className={`overflow-y-auto flex-1 ${isEditingSlip ? 'grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200' : 'p-4 sm:p-6'}`}>

              {/* Left Column: Live Form Editor (visible when isEditingSlip is true) */}
              {isEditingSlip && (
                <div className="lg:col-span-5 p-5 bg-slate-50 space-y-4 overflow-y-auto max-h-[78vh] slip-edit-panel">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                      Live Payslip Editor
                    </span>
                    <button
                      type="button"
                      onClick={handleOpenSlip}
                      className="text-[11px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                      title="Reset to default calculated values"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                  </div>

                  {/* Company & Period Details */}
                  <div className="space-y-2 bg-white p-3.5 rounded-2xl border border-slate-200">
                    <span className="text-[11px] font-bold text-slate-700 block">Organization & Period</span>
                    <div className="grid grid-cols-1 gap-2">
                      <input
                        type="text"
                        placeholder="Company Name"
                        value={slipData.companyName}
                        onChange={(e) => setSlipData({ ...slipData, companyName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-bold focus:ring-2 focus:ring-amber-500"
                      />
                      <input
                        type="text"
                        placeholder="Company Address & Location"
                        value={slipData.companyAddress}
                        onChange={(e) => setSlipData({ ...slipData, companyAddress: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:ring-2 focus:ring-amber-500"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Subtitle / GSTIN"
                          value={slipData.companyTagline}
                          onChange={(e) => setSlipData({ ...slipData, companyTagline: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:ring-2 focus:ring-amber-500"
                        />
                        <input
                          type="text"
                          placeholder="Pay Period (e.g. October 2026)"
                          value={slipData.monthYear}
                          onChange={(e) => setSlipData({ ...slipData, monthYear: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-bold focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Employee Metadata */}
                  <div className="space-y-2 bg-white p-3.5 rounded-2xl border border-slate-200">
                    <span className="text-[11px] font-bold text-slate-700 block">Employee Information</span>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Employee Name"
                        value={slipData.employeeName}
                        onChange={(e) => setSlipData({ ...slipData, employeeName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-bold"
                      />
                      <input
                        type="text"
                        placeholder="Employee ID"
                        value={slipData.employeeId}
                        onChange={(e) => setSlipData({ ...slipData, employeeId: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                      />
                      <input
                        type="text"
                        placeholder="Designation / Role"
                        value={slipData.designation}
                        onChange={(e) => setSlipData({ ...slipData, designation: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Department"
                        value={slipData.department}
                        onChange={(e) => setSlipData({ ...slipData, department: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Payment Mode"
                        value={slipData.paymentMode}
                        onChange={(e) => setSlipData({ ...slipData, paymentMode: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Bank Reference / Txn ID"
                        value={slipData.bankRef}
                        onChange={(e) => setSlipData({ ...slipData, bankRef: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                  </div>

                  {/* Basic Salary */}
                  <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
                      <span>Basic Monthly Salary (₹)</span>
                      <span className="font-mono text-xs text-amber-700 font-extrabold">₹{Number(slipData.basicSalary).toLocaleString('en-IN')}</span>
                    </label>
                    <input
                      type="number"
                      value={slipData.basicSalary}
                      onChange={(e) => setSlipData({ ...slipData, basicSalary: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900 focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  {/* Earnings & Allowances */}
                  <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-700">Earnings & Allowances</span>
                      <span className="text-[10px] font-mono text-emerald-700 font-bold">
                        Total: ₹{slipData.earnings.reduce((s, e) => s + (Number(e.amount) || 0), 0).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {slipData.earnings.map(item => (
                        <div key={item.id} className="flex items-center gap-1.5 text-xs bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) => setSlipData({
                              ...slipData,
                              earnings: slipData.earnings.map(it => it.id === item.id ? { ...it, label: e.target.value } : it)
                            })}
                            className="flex-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                          />
                          <input
                            type="number"
                            value={item.amount}
                            onChange={(e) => setSlipData({
                              ...slipData,
                              earnings: slipData.earnings.map(it => it.id === item.id ? { ...it, amount: parseFloat(e.target.value) || 0 } : it)
                            })}
                            className="w-20 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-mono font-bold text-right"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveEarning(item.id)}
                            className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add Earning Form */}
                    <div className="flex items-center gap-1.5 pt-1.5 border-t border-slate-100">
                      <input
                        type="text"
                        placeholder="e.g. Performance Bonus"
                        value={newEarningLabel}
                        onChange={(e) => setNewEarningLabel(e.target.value)}
                        className="flex-1 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="₹ Amount"
                        value={newEarningAmount}
                        onChange={(e) => setNewEarningAmount(e.target.value)}
                        className="w-20 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-mono font-bold text-right"
                      />
                      <button
                        type="button"
                        onClick={handleAddEarning}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold"
                      >
                        + Add
                      </button>
                    </div>
                  </div>

                  {/* Deductions */}
                  <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-700">Deductions</span>
                      <span className="text-[10px] font-mono text-rose-700 font-bold">
                        Total: ₹{slipData.deductions.reduce((s, d) => s + (Number(d.amount) || 0), 0).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {slipData.deductions.map(item => (
                        <div key={item.id} className="flex items-center gap-1.5 text-xs bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) => setSlipData({
                              ...slipData,
                              deductions: slipData.deductions.map(it => it.id === item.id ? { ...it, label: e.target.value } : it)
                            })}
                            className="flex-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs"
                          />
                          <input
                            type="number"
                            value={item.amount}
                            onChange={(e) => setSlipData({
                              ...slipData,
                              deductions: slipData.deductions.map(it => it.id === item.id ? { ...it, amount: parseFloat(e.target.value) || 0 } : it)
                            })}
                            className="w-20 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-mono font-bold text-right text-rose-600"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveDeduction(item.id)}
                            className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add Deduction Form */}
                    <div className="flex items-center gap-1.5 pt-1.5 border-t border-slate-100">
                      <input
                        type="text"
                        placeholder="e.g. Advance Recovery / TDS"
                        value={newDeductionLabel}
                        onChange={(e) => setNewDeductionLabel(e.target.value)}
                        className="flex-1 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="₹ Amount"
                        value={newDeductionAmount}
                        onChange={(e) => setNewDeductionAmount(e.target.value)}
                        className="w-20 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-mono font-bold text-right"
                      />
                      <button
                        type="button"
                        onClick={handleAddDeduction}
                        className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-xs font-bold"
                      >
                        + Add
                      </button>
                    </div>
                  </div>

                  {/* Signatory & Remarks */}
                  <div className="space-y-2 bg-white p-3.5 rounded-2xl border border-slate-200">
                    <span className="text-[11px] font-bold text-slate-700 block">Signatory & Remarks</span>
                    <input
                      type="text"
                      placeholder="Authorized Signatory Title"
                      value={slipData.signatoryLabel}
                      onChange={(e) => setSlipData({ ...slipData, signatoryLabel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                    <textarea
                      rows={2}
                      placeholder="Remarks / Note"
                      value={slipData.remarks}
                      onChange={(e) => setSlipData({ ...slipData, remarks: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  {/* Live Calculation Preview Summary Card */}
                  <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 space-y-1 text-xs font-bold">
                    <div className="flex justify-between text-slate-700">
                      <span>Gross Earnings:</span>
                      <span className="font-mono">₹{liveGrossEarnings.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-rose-700">
                      <span>Total Deductions:</span>
                      <span className="font-mono">-₹{liveTotalDeductions.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-slate-900 pt-1 border-t border-amber-200 text-sm font-black">
                      <span>Net Payable:</span>
                      <span className="font-mono text-emerald-700">₹{liveNetSalary.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Right Column (or Full Modal): Printable A4 Payslip Sheet */}
              <div className={`${isEditingSlip ? 'lg:col-span-7 p-4 sm:p-6' : ''} bg-white overflow-y-auto flex items-center justify-center`}>
                <div
                  id="printable-salary-slip"
                  className="w-full max-w-xl mx-auto bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 text-slate-900 space-y-5 shadow-xs"
                  style={{
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                  }}
                >
                  {/* Payslip Header */}
                  <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                    <div className="flex items-center gap-3.5">
                      {activeOrganization?.logoUrl ? (
                        <div className="bg-white p-1 rounded-xl border border-slate-200 shadow-xs shrink-0 w-12 h-12 flex items-center justify-center overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={activeOrganization.logoUrl}
                            alt={slipData.companyName}
                            width={44}
                            height={44}
                            style={{ maxHeight: '44px', width: 'auto', objectFit: 'contain' }}
                            className="max-h-11 max-w-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-sm shrink-0 border border-slate-800">
                          {(slipData.companyName || 'CO').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <h1 className="text-lg font-black text-slate-900 tracking-tight leading-tight">
                          {slipData.companyName || 'Service Operations Enterprise'}
                        </h1>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                          {slipData.companyAddress}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {slipData.companyTagline}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[11px] font-mono font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded-md border border-slate-200 block uppercase">
                        PAYSLIP • {slipData.monthYear}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                        Confidential
                      </span>
                    </div>
                  </div>

                  {/* Staff Metadata Grid */}
                  <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50/80 p-3.5 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">Employee Name</span>
                      <p className="font-black text-slate-900 text-xs">{slipData.employeeName}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">Employee ID</span>
                      <p className="font-mono font-bold text-slate-900 text-xs">{slipData.employeeId}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">Designation / Role</span>
                      <p className="font-bold text-slate-800 text-xs">{slipData.designation}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">Department</span>
                      <p className="font-bold text-slate-800 text-xs">{slipData.department}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">Payment Mode</span>
                      <p className="font-medium text-slate-700 text-[11px]">{slipData.paymentMode}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">Bank Reference</span>
                      <p className="font-mono text-slate-700 text-[11px] font-semibold truncate" title={slipData.bankRef}>
                        {slipData.bankRef}
                      </p>
                    </div>
                  </div>

                  {/* Earnings & Deductions Table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                    <div className="grid grid-cols-2 bg-slate-100/90 font-bold p-2.5 border-b border-slate-200 text-slate-700">
                      <span>Salary Component</span>
                      <span className="text-right">Amount ({activeOrganization?.currencySymbol || '₹'})</span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {/* Basic Salary */}
                      <div className="grid grid-cols-2 p-2.5 bg-white">
                        <span className="font-medium text-slate-800">Basic Monthly Base Salary</span>
                        <span className="text-right font-mono font-bold text-slate-900">
                          ₹{Number(slipData.basicSalary).toLocaleString('en-IN')}
                        </span>
                      </div>

                      {/* Custom Earnings / Allowances */}
                      {slipData.earnings.map(earn => (
                        <div key={earn.id} className="grid grid-cols-2 p-2 bg-white text-[11px]">
                          <span className="text-slate-700 pl-2">↳ {earn.label}</span>
                          <span className="text-right font-mono text-slate-800 font-semibold">
                            +₹{Number(earn.amount).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}

                      {/* Gross Earnings Subtotal */}
                      <div className="grid grid-cols-2 p-2.5 bg-slate-50 font-bold text-slate-800 text-[11px] border-t border-slate-200">
                        <span>Total Gross Earnings</span>
                        <span className="text-right font-mono text-emerald-800 font-bold">
                          ₹{liveGrossEarnings.toLocaleString('en-IN')}
                        </span>
                      </div>

                      {/* Deductions Items */}
                      {slipData.deductions.map(ded => (
                        <div key={ded.id} className="grid grid-cols-2 p-2 bg-white text-rose-600 text-[11px]">
                          <span className="pl-2">↳ {ded.label}</span>
                          <span className="text-right font-mono font-bold">
                            -₹{Number(ded.amount).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}

                      {/* Total Deductions Subtotal */}
                      <div className="grid grid-cols-2 p-2 bg-rose-50/50 font-bold text-rose-700 text-[11px] border-t border-rose-100">
                        <span>Total Deductions</span>
                        <span className="text-right font-mono font-bold">
                          -₹{liveTotalDeductions.toLocaleString('en-IN')}
                        </span>
                      </div>

                      {/* Net Salary Payable */}
                      <div className="grid grid-cols-2 p-3 bg-amber-50 font-black text-sm text-slate-900 border-t-2 border-amber-300">
                        <span>NET SALARY PAYABLE</span>
                        <span className="text-right font-mono text-emerald-700 text-base font-black">
                          ₹{liveNetSalary.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Remarks / Confidentiality */}
                  {slipData.remarks && (
                    <div className="p-2.5 bg-slate-50 rounded-lg text-[10px] text-slate-500 border border-slate-200">
                      <strong>Note:</strong> {slipData.remarks}
                    </div>
                  )}

                  {/* Signatures */}
                  <div className="pt-6 flex items-center justify-between text-center text-xs text-slate-400">
                    <div>
                      <div className="w-32 border-b border-slate-300 mb-1 mx-auto"></div>
                      <span className="text-[10px]">Employee Signature</span>
                    </div>
                    <div>
                      <div className="w-40 border-b border-slate-300 mb-1 mx-auto"></div>
                      <span className="text-[10px] font-medium text-slate-600">{slipData.signatoryLabel}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer Controls */}
            <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-100 bg-slate-50 shrink-0">
              <button
                type="button"
                onClick={() => setShowSlipModal(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                Close
              </button>

              <div className="flex items-center gap-2">
                {isEditingSlip && (
                  <button
                    type="button"
                    onClick={() => setIsEditingSlip(false)}
                    className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs shadow-sm transition cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Done Editing</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const slipEl = document.getElementById('printable-salary-slip');
                    if (!slipEl) return;
                    const printWin = window.open('', '_blank', 'width=900,height=1100');
                    if (!printWin) {
                      handlePrintSlip();
                      return;
                    }
                    printWin.document.write(`
                      <!DOCTYPE html>
                      <html>
                        <head>
                          <title>${slipData.companyName} - Payslip - ${slipData.employeeName} - ${slipData.monthYear}</title>
                          <meta charset="utf-8" />
                          <script src="https://cdn.tailwindcss.com"></script>
                          <style>
                            @page { size: A4 portrait; margin: 8mm; }
                            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #ffffff; color: #0f172a; padding: 12px; }
                            #printable-salary-slip { border: 1px solid #cbd5e1 !important; box-shadow: none !important; }
                          </style>
                        </head>
                        <body>
                          ${slipEl.outerHTML}
                          <script>
                            setTimeout(() => {
                              window.focus();
                              window.print();
                              window.close();
                            }, 500);
                          </script>
                        </body>
                      </html>
                    `);
                    printWin.document.close();
                  }}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintSlip}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-md transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Salary Slip</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
