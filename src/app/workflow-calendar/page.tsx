'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar as CalendarIcon,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  Upload,
  Send,
  CheckCircle2,
  Clock,
  Filter,
  Users,
  FolderKanban,
  ExternalLink,
  Plus,
  X,
  Image as ImageIcon,
  Eye,
  MessageSquare,
  FastForward,
  ArrowRight,
  FileText,
  Video,
  IndianRupee,
  Package,
  Truck,
  Phone,
  Pencil,
  Save
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import {
  Task,
  TaskStatus,
  TaskPriority,
  Project,
  StaffMember,
  TaskProofFile,
  TaskNote,
  Appointment,
  Lead,
  Invoice,
  Vendor,
  formatRoleLabel
} from '@/lib/types';

export default function WorkflowCalendarPage() {
  const { currentStaff, allProfiles, isOwnerOrAdmin, activeOrganization } = useAuth();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [rentals, setRentals] = useState<any[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<string | null>(null);

  // Filters
  const [selectedStaffId, setSelectedStaffId] = useState<string>(
    isOwnerOrAdmin ? 'ALL' : currentStaff.id
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string>('ALL');

  // Calendar Date Navigation
  const [currentDate, setCurrentDate] = useState(() => new Date());

  // Selected Day Drawer / Modal
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);

  // Task Details, Full Edit, Postponement & Collaboration Modal
  const [detailTask, setDetailTask] = useState<Task | null>(null);
  const [editTaskForm, setEditTaskForm] = useState({
    title: '',
    description: '',
    status: 'TO_DO' as TaskStatus,
    priority: 'MEDIUM' as TaskPriority,
    dueDate: '',
    assignedStaffId: '',
    estimatedHours: '2'
  });
  const [savingTaskEdit, setSavingTaskEdit] = useState(false);
  const [postponeDate, setPostponeDate] = useState<string>('');
  const [newNoteText, setNewNoteText] = useState<string>('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Quick Create Task Modal
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [savingNewTask, setSavingNewTask] = useState(false);
  const [newTaskForm, setNewTaskForm] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM' as TaskPriority,
    dueDate: new Date().toISOString().split('T')[0],
    assignedStaffId: '',
    projectId: '',
    estimatedHours: '2'
  });

  // Proof Upload Modal
  const [proofTask, setProofTask] = useState<Task | null>(null);
  const [proofForm, setProofForm] = useState({
    name: '',
    url: '',
    dataUrl: '',
    notes: '',
    fileSize: '1.8 MB'
  });

  // Task Completion & WhatsApp Share Modal
  const [completionModal, setCompletionModal] = useState<{
    task: Task;
    shareData: {
      clientMessage: string;
      clientWhatsAppUrl: string;
      ownerMessage: string;
      ownerWhatsAppUrl: string;
      progressPercent: number;
    };
  } | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const savedOrgId = typeof window !== 'undefined' ? localStorage.getItem('nearlook_active_org_id') : '';
      const orgId = activeOrganization?.id || (currentStaff as any)?.organizationId || savedOrgId || '';
      const query = orgId ? `?organizationId=${encodeURIComponent(orgId)}` : '';
      const reqHeaders: HeadersInit = orgId ? { 'x-organization-id': orgId } : {};

      const [tasksRes, projectsRes, aptsRes, rentalsRes, leadsRes, invoicesRes, vendorsRes, staffRes] = await Promise.all([
        fetch(`/api/tasks${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/projects${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/calendar${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/rentals${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/leads${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/invoices${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/vendors${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false })),
        fetch(`/api/staff${query}`, { headers: reqHeaders }).then(r => r.json()).catch(() => ({ success: false }))
      ]);

      if (tasksRes?.success) setTasks(tasksRes.data || []);
      if (projectsRes?.success) setProjects(projectsRes.data || []);
      if (aptsRes?.success) setAppointments(aptsRes.data || []);
      if (rentalsRes?.success) setRentals(rentalsRes.data || []);
      if (leadsRes?.success) setLeads(leadsRes.data || []);
      if (invoicesRes?.success) setInvoices(invoicesRes.data || []);
      if (vendorsRes?.success) setVendors(vendorsRes.data || []);
      if (staffRes?.success) setStaffList(staffRes.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const handleSync = () => loadData();
    window.addEventListener('crm-data-updated', handleSync);
    return () => window.removeEventListener('crm-data-updated', handleSync);
  }, [activeOrganization?.id]);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const openTaskDetails = (task: Task) => {
    setDetailTask(task);
    setPostponeDate(task.dueDate || selectedDateStr || '');
    setEditTaskForm({
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'TO_DO',
      priority: task.priority || 'MEDIUM',
      dueDate: task.dueDate || selectedDateStr || '',
      assignedStaffId: task.assignedStaffId || '',
      estimatedHours: String(task.estimatedHours || 2)
    });
  };

  const handleOpenCreateTask = (defaultDate?: string) => {
    setNewTaskForm({
      title: '',
      description: '',
      priority: 'MEDIUM',
      dueDate: defaultDate || selectedDateStr || new Date().toISOString().split('T')[0],
      assignedStaffId: selectedStaffId !== 'ALL' ? selectedStaffId : (staffList[0]?.id || ''),
      projectId: selectedProjectId !== 'ALL' ? selectedProjectId : '',
      estimatedHours: '2'
    });
    setIsCreateTaskOpen(true);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskForm.title.trim()) return;
    setSavingNewTask(true);
    try {
      const orgId = activeOrganization?.id || (currentStaff as any)?.organizationId || '';
      const proj = projects.find(p => p.id === newTaskForm.projectId);
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(orgId ? { 'x-organization-id': orgId } : {})
        },
        body: JSON.stringify({
          organizationId: orgId || undefined,
          taskType: proj ? 'CLIENT_PROJECT' : 'INTERNAL_OFFICE',
          projectId: proj?.id || undefined,
          clientId: proj?.clientId || undefined,
          title: newTaskForm.title.trim(),
          description: newTaskForm.description.trim(),
          priority: newTaskForm.priority,
          dueDate: newTaskForm.dueDate,
          assignedStaffId: newTaskForm.assignedStaffId || undefined,
          estimatedHours: Number(newTaskForm.estimatedHours) || 2
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setTasks(prev => [data.data, ...prev]);
        setIsCreateTaskOpen(false);
        showToast(`✓ Task "${data.data.title}" added for ${newTaskForm.dueDate}`);
        window.dispatchEvent(new Event('crm-data-updated'));
      } else {
        alert(data.error || 'Failed to add task');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to create task');
    } finally {
      setSavingNewTask(false);
    }
  };

  const handleSaveTaskEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailTask || !editTaskForm.title.trim()) return;
    setSavingTaskEdit(true);
    try {
      const res = await fetch(`/api/tasks/${detailTask.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTaskForm.title.trim(),
          description: editTaskForm.description,
          status: editTaskForm.status,
          priority: editTaskForm.priority,
          dueDate: editTaskForm.dueDate,
          assignedStaffId: editTaskForm.assignedStaffId || undefined,
          estimatedHours: Number(editTaskForm.estimatedHours) || 2
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        const updatedTask: Task = data.data;
        setTasks(prev => prev.map(t => t.id === updatedTask.id ? { ...t, ...updatedTask } : t));
        setDetailTask(updatedTask);
        setPostponeDate(updatedTask.dueDate || '');
        if (updatedTask.dueDate && selectedDateStr && updatedTask.dueDate !== selectedDateStr) {
          setSelectedDateStr(updatedTask.dueDate);
        }
        showToast(`✓ Saved changes for "${updatedTask.title}"`);
        window.dispatchEvent(new Event('crm-data-updated'));
      } else {
        alert(data.error || 'Failed to save task changes');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving task');
    } finally {
      setSavingTaskEdit(false);
    }
  };

  const handleRescheduleLeadFollowUp = async (leadId: string, nextDate: string) => {
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nextFollowUpDate: nextDate })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`📅 Lead follow-up moved to ${nextDate}`);
        await loadData();
        window.dispatchEvent(new Event('crm-data-updated'));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Staff list merging API staff + auth profiles (tenant-scoped)
  const rosterStaff = React.useMemo(() => {
    const map = new Map<string, StaffMember>();
    staffList.forEach(s => map.set(s.id, s));
    allProfiles
      .filter(p => !activeOrganization?.id || (p.organizationId || 'org-nearlook-01') === activeOrganization.id)
      .forEach(p => { if (!map.has(p.id)) map.set(p.id, p); });
    return Array.from(map.values());
  }, [staffList, allProfiles, activeOrganization?.id]);

  // Filter tasks by staff and project
  const filteredTasks = tasks.filter(t => {
    const matchesStaff = selectedStaffId === 'ALL' || t.assignedStaffId === selectedStaffId;
    const matchesProject = selectedProjectId === 'ALL' || t.projectId === selectedProjectId;
    return matchesStaff && matchesProject;
  });

  // Per-Date Operations Aggregators
  const getDayAgenda = (dateStr: string) => {
    const dayTasks = filteredTasks.filter(t => t.dueDate === dateStr);
    const taskIds = new Set(dayTasks.map(t => t.id));
    const dayLeadFollowUps = leads.filter(l =>
      l.nextFollowUpDate === dateStr &&
      l.leadStage !== 'LOST' &&
      (selectedStaffId === 'ALL' || l.assignedManagerId === selectedStaffId) &&
      (!l.followUpTaskId || !taskIds.has(l.followUpTaskId)) &&
      !taskIds.has(`task-fu-${l.id}`)
    );

    const dayCollections: {
      id: string;
      invoiceNumber: string;
      clientName: string;
      clientPhone?: string;
      label: string;
      amount: number;
      status: string;
    }[] = [];
    if (selectedStaffId === 'ALL' || isOwnerOrAdmin) {
      invoices.forEach(inv => {
        if (inv.status === 'PAID' || (inv.status as string) === 'CLOSED') return;
        const bal = inv.balanceDue !== undefined ? inv.balanceDue : Math.max(0, (inv.totalAmount || 0) - (inv.paidAmount || 0));
        if (bal <= 0) return;
        const matchedInstallments = (inv.installments || []).filter(inst => inst.status !== 'PAID' && inst.dueDate === dateStr);
        if (matchedInstallments.length > 0) {
          matchedInstallments.forEach(inst => {
            dayCollections.push({
              id: `${inv.id}-${inst.id}`,
              invoiceNumber: inv.invoiceNumber,
              clientName: inv.clientName,
              clientPhone: inv.clientPhone,
              label: inst.label || 'Scheduled Installment',
              amount: Math.max(0, (inst.amount || 0) - (inst.paidAmount || 0)) || bal,
              status: inst.status
            });
          });
        } else if (inv.nextScheduledDueDate === dateStr) {
          dayCollections.push({
            id: `${inv.id}-next`,
            invoiceNumber: inv.invoiceNumber,
            clientName: inv.clientName,
            clientPhone: inv.clientPhone,
            label: inv.projectTitle || 'Next Scheduled Payment',
            amount: inv.nextScheduledPaymentAmount || bal,
            status: inv.status
          });
        } else if (inv.dueDate === dateStr) {
          dayCollections.push({
            id: inv.id,
            invoiceNumber: inv.invoiceNumber,
            clientName: inv.clientName,
            clientPhone: inv.clientPhone,
            label: inv.projectTitle || 'Invoice Due',
            amount: bal,
            status: inv.status
          });
        }
      });
    }

    const dayPayables = (selectedStaffId === 'ALL' || isOwnerOrAdmin)
      ? vendors.filter(v => v.dueDate === dateStr && (v.balanceDue || 0) > 0)
      : [];

    const dayApts = appointments.filter(a =>
      a.date === dateStr &&
      (selectedStaffId === 'ALL' || a.assignedStaffId === selectedStaffId)
    );
    const dayRentalPickups = rentals.filter(r => r.status !== 'CANCELLED' && r.pickupDate === dateStr);
    const dayRentalReturns = rentals.filter(r => r.status !== 'CANCELLED' && r.returnDate === dateStr);
    const dayProjectDues = projects.filter(p =>
      p.status !== 'COMPLETED' &&
      (selectedProjectId === 'ALL' || p.id === selectedProjectId) &&
      (p.dueDate === dateStr || p.targetDate === dateStr)
    );

    const totalCount =
      dayTasks.length +
      dayLeadFollowUps.length +
      dayCollections.length +
      dayPayables.length +
      dayApts.length +
      dayRentalPickups.length +
      dayRentalReturns.length +
      dayProjectDues.length;

    return {
      dayTasks,
      dayLeadFollowUps,
      dayCollections,
      dayPayables,
      dayApts,
      dayRentalPickups,
      dayRentalReturns,
      dayProjectDues,
      totalCount
    };
  };

  // Calendar Grid Calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleProofFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setProofForm(prev => ({
        ...prev,
        dataUrl: base64,
        name: prev.name || file.name.replace(/\.[^/.]+$/, ''),
        fileSize: `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      }));
    };
    reader.readAsDataURL(file);
  };

  // Upload proof deliverable
  const handleUploadProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofTask) return;
    if (!proofForm.name.trim()) {
      alert('Please provide a proof deliverable title');
      return;
    }
    if (!proofForm.url.trim() && !proofForm.dataUrl) {
      alert('Please upload a screenshot/photo or provide a cloud URL');
      return;
    }

    try {
      const res = await fetch(`/api/tasks/${proofTask.id}/proof`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(proofForm)
      });
      const data = await res.json();
      if (data.success) {
        showToast('✓ Campaign proof deliverable attached successfully!');
        setProofTask(null);
        setProofForm({ name: '', url: '', dataUrl: '', notes: '', fileSize: '1.8 MB' });
        loadData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePostponeTask = async (task: Task, targetDate: string) => {
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dueDate: targetDate })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`⏩ Task rescheduled to ${targetDate}`);
        setTasks(prev => prev.map(t => t.id === task.id ? { ...t, dueDate: targetDate } : t));
        if (detailTask && detailTask.id === task.id) {
          setDetailTask(prev => prev ? { ...prev, dueDate: targetDate } : null);
          setEditTaskForm(prev => ({ ...prev, dueDate: targetDate }));
        }
        setPostponeDate(targetDate);
        await loadData();
        window.dispatchEvent(new Event('crm-data-updated'));
      }
    } catch (e) {
      console.error(e);
      alert('Failed to postpone task');
    }
  };

  const handleAddNoteToTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailTask || !newNoteText.trim()) return;

    const newNote: TaskNote = {
      id: `note-${Date.now()}`,
      author: currentStaff.name,
      role: currentStaff.role,
      message: newNoteText.trim(),
      authorId: currentStaff.id,
      authorName: currentStaff.name,
      authorRole: currentStaff.role,
      note: newNoteText.trim(),
      createdAt: new Date().toISOString()
    };

    const updatedNotes = [...(detailTask.notesTrail || []), newNote];

    try {
      const res = await fetch(`/api/tasks/${detailTask.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notesTrail: updatedNotes })
      });
      const data = await res.json();
      if (data.success) {
        setDetailTask(prev => prev ? { ...prev, notesTrail: updatedNotes } : null);
        setTasks(prev => prev.map(t => t.id === detailTask.id ? { ...t, notesTrail: updatedNotes } : t));
        setNewNoteText('');
        showToast('💬 Note posted to task collaboration trail');
        window.dispatchEvent(new Event('crm-data-updated'));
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
          completionNotes: 'Service milestone deliverable verified and closed.'
        })
      });
      const data = await res.json();
      if (data.success) {
        setCompletionModal({
          task,
          shareData: data.data
        });
        loadData();
      }
    } catch (e) {
      console.error(e);
    }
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

      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-5 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 shrink-0" />
          <h1 className="text-base sm:text-xl font-black tracking-tight truncate">Workflow Calendar</h1>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => handleOpenCreateTask()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold text-[11px] sm:text-xs shadow-sm transition whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Add Task</span>
          </button>

          <Link
            href="/calendar"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 rounded-xl font-bold text-[11px] sm:text-xs shadow-sm transition whitespace-nowrap"
          >
            <CalendarDays className="w-3.5 h-3.5 shrink-0" />
            <span>Meetings ↗</span>
          </Link>
        </div>
      </div>

      {/* Synchronized Filtering Bar (Per-User Sync with Owner + Per-Project) */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3 min-w-0">
        {/* Left: Staff & Project Dropdowns */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 min-w-0 w-full lg:w-auto">
          {/* Per-User Sync Selector */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs min-w-0 w-full sm:w-auto">
            <Users className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="text-[10px] uppercase font-bold text-slate-500 shrink-0">Staff:</span>
            <select
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
              className="bg-transparent font-bold text-slate-900 focus:outline-none cursor-pointer w-full min-w-0 truncate"
            >
              <option value="ALL">All Team Members (Master View)</option>
              {rosterStaff.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatRoleLabel(p.role)})
                </option>
              ))}
            </select>
          </div>

          {/* Per-Project Filter */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs min-w-0 w-full sm:w-auto">
            <FolderKanban className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="text-[10px] uppercase font-bold text-slate-500 shrink-0">Project:</span>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bg-transparent font-bold text-slate-900 focus:outline-none cursor-pointer w-full min-w-0 truncate"
            >
              <option value="ALL">All Projects ({projects.length})</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: Month Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handlePrevMonth}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="font-black text-sm text-slate-900 px-3 min-w-[140px] text-center font-mono">
            {monthNames[month]} {year}
          </span>

          <button
            onClick={handleNextMonth}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={handleToday}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition"
          >
            Today
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-w-0">
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-200 text-center font-black text-[10px] sm:text-xs text-slate-500 py-2 sm:py-2.5 uppercase tracking-wider">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Fixed-Height Uniform Date Grid */}
        <div className="grid grid-cols-7 bg-slate-200/80 gap-px border-b border-slate-200">
          {/* Leading empty filler boxes before 1st of month */}
          {Array.from({ length: firstDayIndex }).map((_, i) => (
            <div key={`empty-${i}`} className="h-[58px] sm:h-[96px] lg:h-[110px] bg-slate-50/90" />
          ))}

          {/* Days of Month */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const agenda = getDayAgenda(dateStr);
            const { dayTasks, dayLeadFollowUps, dayCollections, dayPayables, dayApts, dayRentalPickups, dayRentalReturns, dayProjectDues, totalCount } = agenda;
            const now = new Date();
            const isToday = dayNum === now.getDate() && month === now.getMonth() && year === now.getFullYear();

            // Build uniform compact badge list (used for mobile dots & max-2 desktop pills)
            const pills: { key: string; label: string; cls: string; dot: string; title: string }[] = [
              ...dayCollections.map((c) => ({
                key: `col-${c.id}`,
                label: `+₹${c.amount.toLocaleString('en-IN')} ${c.clientName}`,
                cls: 'bg-emerald-50 text-emerald-900 border-emerald-200',
                dot: 'bg-emerald-500',
                title: `Collect ₹${c.amount.toLocaleString('en-IN')} from ${c.clientName} (${c.invoiceNumber})`
              })),
              ...dayPayables.map((v) => ({
                key: `pay-${v.id}`,
                label: `-₹${v.balanceDue.toLocaleString('en-IN')} ${v.companyName}`,
                cls: 'bg-amber-50 text-amber-900 border-amber-200',
                dot: 'bg-amber-500',
                title: `Pay Vendor ₹${v.balanceDue.toLocaleString('en-IN')} to ${v.companyName}`
              })),
              ...dayRentalPickups.map((r) => ({
                key: `rp-${r.id}`,
                label: `Pickup: ${r.productTitle}`,
                cls: 'bg-purple-50 text-purple-900 border-purple-200',
                dot: 'bg-purple-500',
                title: `Rental Pickup: ${r.productTitle} (${r.customerName})`
              })),
              ...dayRentalReturns.map((r) => ({
                key: `rr-${r.id}`,
                label: `Return: ${r.productTitle}`,
                cls: r.status === 'RETURNED'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-900 border-rose-200',
                dot: r.status === 'RETURNED' ? 'bg-emerald-500' : 'bg-rose-500',
                title: `Rental Return Due: ${r.productTitle} (${r.customerName})`
              })),
              ...dayLeadFollowUps.map((l) => ({
                key: `lfu-${l.id}`,
                label: `FU: ${l.leadName}`,
                cls: 'bg-sky-50 text-sky-900 border-sky-200',
                dot: 'bg-sky-500',
                title: `Follow-up: ${l.leadName}`
              })),
              ...dayApts.map((a) => ({
                key: `apt-${a.id}`,
                label: `${a.startTime} ${a.title}`,
                cls: 'bg-orange-50 text-orange-800 border-orange-200',
                dot: 'bg-orange-500',
                title: `Appointment: ${a.title} (${a.startTime})`
              })),
              ...dayTasks.map((t) => ({
                key: `tsk-${t.id}`,
                label: t.title,
                cls: t.status === 'COMPLETED'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 line-through'
                  : 'bg-slate-50 text-slate-800 border-slate-200',
                dot: t.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-slate-500',
                title: t.title
              })),
              ...dayProjectDues.map((p) => ({
                key: `prj-${p.id}`,
                label: `Due: ${p.title}`,
                cls: 'bg-indigo-50 text-indigo-800 border-indigo-200',
                dot: 'bg-indigo-500',
                title: `Project Due: ${p.title}`
              }))
            ];

            const uniqueDots = Array.from(new Set(pills.map(p => p.dot))).slice(0, 4);

            return (
              <button
                type="button"
                key={`day-${dayNum}`}
                onClick={() => setSelectedDateStr(dateStr)}
                className={`h-[58px] sm:h-[96px] lg:h-[110px] p-1 sm:p-1.5 text-left transition flex flex-col justify-between cursor-pointer group hover:bg-amber-50/50 min-w-0 overflow-hidden focus:outline-none focus:ring-2 focus:ring-inset focus:ring-amber-400 ${
                  isToday ? 'bg-amber-50/70' : 'bg-white'
                }`}
              >
                {/* Top Row: Fixed Date Number + Optional Count Badge */}
                <div className="flex items-center justify-between gap-0.5 w-full shrink-0">
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 sm:w-auto sm:h-auto sm:px-1.5 sm:py-0.5 rounded-full sm:rounded-md text-[11px] sm:text-xs font-black font-mono leading-none ${
                      isToday ? 'bg-amber-500 text-slate-950 shadow-2xs' : 'text-slate-700'
                    }`}
                  >
                    {dayNum}
                  </span>

                  {totalCount > 0 && (
                    <span className="text-[9px] sm:text-[10px] font-black px-1 sm:px-1.5 py-0.2 rounded-full bg-orange-100 text-orange-700 leading-tight shrink-0">
                      {totalCount}
                    </span>
                  )}
                </div>

                {/* Mobile (< 640px): Crisp Fixed Color Dots (Zero Text Truncation) */}
                <div className="flex sm:hidden items-center justify-center gap-1 min-h-[10px] w-full pb-0.5">
                  {uniqueDots.map((dotCls, di) => (
                    <span key={di} className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotCls}`} />
                  ))}
                </div>

                {/* Tablet / Desktop (>= 640px): Max 2 Crisp Truncated Pills + Overflow Count */}
                <div className="hidden sm:flex flex-col gap-0.5 w-full flex-1 min-h-0 overflow-hidden mt-1">
                  {pills.slice(0, 2).map((pill) => (
                    <div
                      key={pill.key}
                      title={pill.title}
                      className={`text-[9px] lg:text-[10px] font-bold px-1.5 py-0.5 rounded border truncate leading-tight shrink-0 ${pill.cls}`}
                    >
                      {pill.label}
                    </div>
                  ))}
                  {pills.length > 2 && (
                    <span className="text-[9px] font-extrabold text-amber-700 pl-1 leading-tight shrink-0">
                      +{pills.length - 2} more
                    </span>
                  )}
                </div>
              </button>
            );
          })}

          {/* Trailing empty filler boxes to complete the final week row cleanly */}
          {Array.from({ length: (7 - ((firstDayIndex + daysInMonth) % 7)) % 7 }).map((_, i) => (
            <div key={`trail-${i}`} className="h-[58px] sm:h-[96px] lg:h-[110px] bg-slate-50/90" />
          ))}
        </div>

        {/* Compact Color Legend */}
        <div className="px-3 py-2 bg-slate-50/80 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" />Collect</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" />Payable</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-500" />Pickup</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" />Return</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-sky-500" />Follow-up</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" />Appt</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-500" />Task</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-500" />Due</span>
        </div>
      </div>

      {/* Day Agenda Drawer / Modal */}
      {selectedDateStr && (() => {
        const { dayTasks, dayLeadFollowUps, dayCollections, dayPayables, dayApts, dayRentalPickups, dayRentalReturns, dayProjectDues, totalCount } = getDayAgenda(selectedDateStr);
        return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-1.5 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 flex flex-col max-h-[94vh] overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-100 bg-white shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <CalendarIcon className="w-4 h-4 text-amber-500 shrink-0" />
                <h3 className="font-bold text-sm text-slate-900 truncate">
                  Agenda: {selectedDateStr} ({totalCount})
                </h3>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenCreateTask(selectedDateStr)}
                  className="px-2.5 py-1 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Task</span>
                </button>
                <button onClick={() => setSelectedDateStr(null)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-3 sm:p-4 overflow-y-auto flex-1 space-y-3 text-xs">
              {/* 1. Customer Payments To Collect */}
              {dayCollections.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-black text-emerald-700 tracking-wider flex items-center gap-1">
                    <IndianRupee className="w-3 h-3" />
                    Payments to Collect ({dayCollections.length})
                  </span>
                  {dayCollections.map(c => (
                    <div key={c.id} className="p-2.5 bg-emerald-50/80 border border-emerald-200 rounded-xl flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{c.clientName} • <span className="font-mono text-[10px] text-emerald-700">{c.invoiceNumber}</span></div>
                        <div className="text-[11px] text-slate-600 truncate">{c.label}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono font-black text-emerald-700 text-xs">+₹{c.amount.toLocaleString('en-IN')}</div>
                        <Link href="/billing" className="text-[10px] font-bold text-emerald-800 underline">Collect ↗</Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 2. Vendor / Procurement Payouts Due */}
              {dayPayables.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-black text-amber-700 tracking-wider flex items-center gap-1">
                    <Truck className="w-3 h-3" />
                    Payments Due to Pay ({dayPayables.length})
                  </span>
                  {dayPayables.map(v => (
                    <div key={v.id} className="p-2.5 bg-amber-50/80 border border-amber-200 rounded-xl flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{v.companyName}</div>
                        <div className="text-[11px] text-slate-600 truncate">{v.serviceCategory?.replace(/_/g, ' ') || 'Supplier Bill'}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono font-black text-rose-700 text-xs">-₹{(v.balanceDue || 0).toLocaleString('en-IN')}</div>
                        <Link href="/vendors" className="text-[10px] font-bold text-amber-900 underline">Pay ↗</Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 3. Rental Pickups & Returns */}
              {(dayRentalPickups.length > 0 || dayRentalReturns.length > 0) && (
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-black text-purple-700 tracking-wider flex items-center gap-1">
                    <Package className="w-3 h-3" />
                    Rental Deliveries & Returns ({dayRentalPickups.length + dayRentalReturns.length})
                  </span>
                  {dayRentalPickups.map(r => (
                    <div key={`p-${r.id}`} className="p-2.5 bg-purple-50 border border-purple-200 rounded-xl flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-purple-950 truncate">📦 Pickup / Delivery: {r.productTitle}</div>
                        <div className="text-[11px] text-purple-800 truncate">{r.customerName} • {r.customerPhone} {r.pickupTime ? `• ${r.pickupTime}` : ''}</div>
                      </div>
                      <Link href="/services" className="text-[10px] font-bold text-purple-800 underline shrink-0">Rentals ↗</Link>
                    </div>
                  ))}
                  {dayRentalReturns.map(r => (
                    <div key={`r-${r.id}`} className={`p-2.5 border rounded-xl flex items-center justify-between gap-2 ${r.status === 'RETURNED' ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">🔄 Return Due: {r.productTitle}</div>
                        <div className="text-[11px] text-slate-600 truncate">{r.customerName} • {r.customerPhone} {r.returnTime ? `• ${r.returnTime}` : ''} • {r.status}</div>
                      </div>
                      <Link href="/services" className="text-[10px] font-bold text-rose-800 underline shrink-0">Settle ↗</Link>
                    </div>
                  ))}
                </div>
              )}

              {/* 4. Scheduled Meetings */}
              {dayApts.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                    <Video className="w-3 h-3 text-orange-600" />
                    Appointments ({dayApts.length})
                  </span>
                  {dayApts.map(a => (
                    <div key={a.id} className="p-2.5 bg-orange-50/80 border border-orange-200 rounded-xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-orange-950 truncate">{a.title}</span>
                        <span className="text-[10px] font-mono font-bold text-orange-700 bg-orange-100 px-1.5 py-0.5 rounded shrink-0">
                          {a.startTime} - {a.endTime}
                        </span>
                      </div>
                      <p className="text-[11px] text-orange-800">Host: {a.assignedStaffName || 'Team'} • {a.clientName || 'Client'}</p>
                      {a.meetingLink && (
                        <a href={a.meetingLink} target="_blank" rel="noopener noreferrer" className="text-[10px] text-blue-600 underline font-semibold block">
                          Join Meeting →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* 5. Unmatched Lead Follow-ups */}
              {dayLeadFollowUps.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-black text-sky-700 tracking-wider flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    Lead Follow-ups ({dayLeadFollowUps.length})
                  </span>
                  {dayLeadFollowUps.map(l => (
                    <div key={l.id} className="p-2.5 bg-sky-50 border border-sky-200 rounded-xl space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">📞 {l.leadName} ({l.businessName})</div>
                          <div className="text-[11px] text-slate-600 truncate">{l.whatsappNumber} {l.followUpNotes ? `• "${l.followUpNotes}"` : ''}</div>
                        </div>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 shrink-0">{l.leadStage}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-sky-200/60">
                        <span className="text-[10px] text-slate-500">Assigned: <strong>{l.assignedManager?.name || 'Unassigned'}</strong></span>
                        <button
                          type="button"
                          onClick={() => {
                            const nextDate = new Date(l.nextFollowUpDate || selectedDateStr);
                            nextDate.setDate(nextDate.getDate() + 1);
                            handleRescheduleLeadFollowUp(l.id, nextDate.toISOString().split('T')[0]);
                          }}
                          className="px-2 py-0.5 bg-white hover:bg-sky-100 border border-sky-300 text-sky-800 rounded text-[10px] font-bold"
                        >
                          +1 Day
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 6. Active Project Deadlines */}
              {dayProjectDues.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-black text-indigo-700 tracking-wider flex items-center gap-1">
                    <FolderKanban className="w-3 h-3" />
                    Project / Booking Due Dates ({dayProjectDues.length})
                  </span>
                  {dayProjectDues.map(p => (
                    <div key={p.id} className="p-2.5 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{p.title}</div>
                        <div className="text-[11px] text-slate-600 truncate">{p.clientName} • {p.status}</div>
                      </div>
                      <Link href={`/projects?viewProjectId=${p.id}`} className="text-[10px] font-bold text-indigo-700 underline shrink-0">Open ↗</Link>
                    </div>
                  ))}
                </div>
              )}

              {/* 7. Tasks & Deliverables (incl. Synced Lead Follow-up Tasks) */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-black text-slate-500 tracking-wider flex items-center gap-1">
                  <CheckSquare className="w-3 h-3 text-orange-600" />
                  Tasks &amp; Follow-up Actions ({dayTasks.length})
                </span>
                {dayTasks.length === 0 ? (
                  totalCount === 0 ? (
                    <div className="p-6 text-center text-slate-400 border border-dashed rounded-xl space-y-2">
                      <p>Nothing scheduled for this date yet.</p>
                      <button
                        type="button"
                        onClick={() => handleOpenCreateTask(selectedDateStr)}
                        className="px-3 py-1.5 bg-orange-600 text-white rounded-lg text-xs font-bold"
                      >
                        + Add Task for {selectedDateStr}
                      </button>
                    </div>
                  ) : null
                ) : (
                  dayTasks.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white text-slate-700 border truncate">
                          {t.clientName || 'Operations'}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${t.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}>
                          {t.status.replace(/_/g, ' ')}
                        </span>
                      </div>

                      <h4 className="font-bold text-xs sm:text-sm text-slate-900">{t.title}</h4>
                      {t.description ? (
                        <p className="text-slate-600 bg-white p-2 rounded-lg border border-slate-200/80 text-[11px] leading-snug">
                          {t.description}
                        </p>
                      ) : null}

                      {/* Attached proofs thumbnails */}
                      {t.proofFiles && t.proofFiles.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {t.proofFiles.map(pf => (
                            <button
                              type="button"
                              key={pf.id}
                              onClick={() => setPreviewImage(pf.dataUrl || pf.url)}
                              className="flex items-center space-x-1 p-1 bg-white border border-slate-200 hover:border-amber-400 rounded-lg transition"
                            >
                              <img src={pf.dataUrl || pf.url} alt={pf.name} className="w-6 h-6 object-cover rounded" />
                              <span className="text-[10px] font-bold text-slate-700 max-w-[100px] truncate">{pf.name}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-slate-500 text-[11px] pt-1 border-t border-slate-200/60">
                        <span>Assigned: <strong className="text-slate-800">{t.assignedStaffName || 'Unassigned'}</strong></span>
                        <span className="font-mono">{t.priority} • {t.estimatedHours}h</span>
                      </div>

                      {/* Actions: View/Edit, Proof, Complete */}
                      <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                        <button
                          onClick={() => openTaskDetails(t)}
                          className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg text-[11px] flex items-center gap-1 border border-blue-200 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>View / Edit</span>
                        </button>

                        <button
                          onClick={() => {
                            setProofTask(t);
                            setProofForm({ name: `${t.title} - Deliverable Proof`, url: '', dataUrl: '', notes: '', fileSize: '1.8 MB' });
                          }}
                          className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <Upload className="w-3 h-3" />
                          <span>Proof</span>
                        </button>

                        {t.status !== 'COMPLETED' && (
                          <button
                            onClick={() => handleCompleteTask(t)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[11px] flex items-center gap-1 shadow-xs cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Complete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-100 bg-slate-50 flex justify-end shrink-0">
              <button
                onClick={() => setSelectedDateStr(null)}
                className="px-4 py-1.5 bg-slate-900 text-white font-bold rounded-lg text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
        );
      })()}

      {/* Proof Deliverable Upload Modal */}
      {proofTask && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-1.5 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-3.5 sm:p-4 space-y-2.5 max-h-[94vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2 min-w-0">
                <Upload className="w-4 h-4 text-amber-500 shrink-0" />
                <h3 className="font-bold text-sm text-slate-900 truncate">Upload Campaign Proof</h3>
              </div>
              <button onClick={() => setProofTask(null)} className="p-1 text-slate-400 hover:text-slate-600 shrink-0">✕</button>
            </div>

            <form onSubmit={handleUploadProof} className="space-y-2.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Proof / Deliverable Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Meta Ads ROAS Screenshot or Creative Approval"
                  value={proofForm.name}
                  onChange={(e) => setProofForm({ ...proofForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800"
                />
              </div>

              {/* Direct Photo / Screenshot File Upload */}
              <div className="space-y-1.5 p-3 bg-amber-50/50 rounded-2xl border border-amber-200/80">
                <label className="block font-bold text-amber-950 mb-0.5">
                  Upload Photo / Screenshot Directly (PNG/JPG)
                </label>
                <p className="text-[11px] text-amber-800/80 mb-2">
                  Pick a screenshot from your device. No need for external image hosting.
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProofFileChange}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-amber-500 file:text-slate-950 hover:file:bg-amber-400 cursor-pointer"
                />

                {proofForm.dataUrl && (
                  <div className="mt-2.5 p-2 bg-white rounded-xl border border-amber-300 flex items-center justify-between shadow-sm">
                    <div className="flex items-center space-x-2.5">
                      <img
                        src={proofForm.dataUrl}
                        alt="Screenshot Preview"
                        className="w-12 h-12 object-cover rounded-lg border border-slate-200"
                      />
                      <div>
                        <p className="font-bold text-slate-800 text-[11px] truncate max-w-[180px]">{proofForm.name || 'Screenshot'}</p>
                        <span className="text-[10px] text-emerald-700 font-mono font-bold">✓ Ready ({proofForm.fileSize})</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProofForm(p => ({ ...p, dataUrl: '' }))}
                      className="text-rose-600 hover:text-rose-800 text-xs font-bold px-2 py-1 rounded hover:bg-rose-50"
                    >
                      ✕ Remove
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Or External Asset Cloud URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/... or https://unsplash.com/..."
                  value={proofForm.url}
                  onChange={(e) => setProofForm({ ...proofForm, url: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Campaign Analytics & Execution Notes</label>
                <textarea
                  rows={2}
                  value={proofForm.notes}
                  onChange={(e) => setProofForm({ ...proofForm, notes: e.target.value })}
                  placeholder="e.g. Meta Ads campaign went live, CTR 4.8%, ROAS 3.4x verified..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProofTask(null)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs shadow-sm whitespace-nowrap"
                >
                  Attach Proof
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Details & Collaboration Trail Modal */}
      {detailTask && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-1.5 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 flex flex-col max-h-[94vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-100 bg-white shrink-0">
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white text-slate-700 border">
                    {detailTask.clientName || 'General Project'}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${detailTask.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-amber-100 text-amber-800 border-amber-300'
                    }`}>
                    {detailTask.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">{detailTask.title}</h3>
              </div>
              <button onClick={() => setDetailTask(null)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="overflow-y-auto flex-1 p-3 sm:p-4 space-y-3 text-xs">

              {/* Editable Task Form */}
              <form onSubmit={handleSaveTaskEdit} className="space-y-2.5 p-2.5 sm:p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Task Title *</label>
                  <input
                    type="text"
                    required
                    value={editTaskForm.title}
                    onChange={(e) => setEditTaskForm(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Description / Instructions</label>
                  <textarea
                    rows={2}
                    value={editTaskForm.description}
                    onChange={(e) => setEditTaskForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Status</label>
                    <select
                      value={editTaskForm.status}
                      onChange={(e) => setEditTaskForm(prev => ({ ...prev, status: e.target.value as TaskStatus }))}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-900"
                    >
                      <option value="BACKLOG">Backlog</option>
                      <option value="TO_DO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="INTERNAL_REVIEW">Internal Review</option>
                      <option value="CLIENT_REVIEW">Client Review</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Priority</label>
                    <select
                      value={editTaskForm.priority}
                      onChange={(e) => setEditTaskForm(prev => ({ ...prev, priority: e.target.value as TaskPriority }))}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-900"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                      <option value="CRITICAL">Critical</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Scheduled Date *</label>
                    <input
                      type="date"
                      required
                      value={editTaskForm.dueDate}
                      onChange={(e) => setEditTaskForm(prev => ({ ...prev, dueDate: e.target.value }))}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Assigned Staff</label>
                    <select
                      value={editTaskForm.assignedStaffId}
                      onChange={(e) => setEditTaskForm(prev => ({ ...prev, assignedStaffId: e.target.value }))}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-900"
                    >
                      <option value="">Unassigned</option>
                      {rosterStaff.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({formatRoleLabel(s.role)})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const baseDate = detailTask.dueDate ? new Date(detailTask.dueDate) : new Date();
                      baseDate.setDate(baseDate.getDate() + 1);
                      handlePostponeTask(detailTask, baseDate.toISOString().split('T')[0]);
                    }}
                    className="px-2.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold rounded-lg text-[11px] flex items-center gap-1 whitespace-nowrap"
                  >
                    <FastForward className="w-3 h-3" />
                    <span>+1 Day Postpone</span>
                  </button>
                  <button
                    type="submit"
                    disabled={savingTaskEdit}
                    className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-sm whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingTaskEdit ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>

              {/* Attached Proofs & Screenshots */}
              {detailTask.proofFiles && detailTask.proofFiles.length > 0 && (
                <div className="space-y-2">
                  <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Attached Campaign Proofs ({detailTask.proofFiles.length}):</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {detailTask.proofFiles.map(pf => (
                      <div
                        key={pf.id}
                        onClick={() => setPreviewImage(pf.dataUrl || pf.url)}
                        className="p-2 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:border-amber-400 transition group space-y-1.5"
                      >
                        <div className="w-full h-24 bg-slate-200 rounded-lg overflow-hidden flex items-center justify-center">
                          <img src={pf.dataUrl || pf.url} alt={pf.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
                        </div>
                        <p className="font-bold text-slate-900 text-[11px] truncate">{pf.name}</p>
                        {pf.notes && <p className="text-[10px] text-slate-500 truncate">{pf.notes}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Collaboration & Conversation Trail (Staff & Owner Updates, Doubts, Reviews) */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center space-x-1.5 text-slate-900 font-bold">
                  <MessageSquare className="w-4 h-4 text-blue-600" />
                  <span>Collaboration, Doubts & Review Trail</span>
                </div>

                {/* Conversation List */}
                <div className="space-y-2.5 max-h-48 overflow-y-auto p-1">
                  {(!detailTask.notesTrail || detailTask.notesTrail.length === 0) ? (
                    <p className="text-slate-400 italic text-center py-3 bg-slate-50 rounded-xl">
                      No notes or doubts shared yet. Use the box below to ask questions or post task updates.
                    </p>
                  ) : (
                    detailTask.notesTrail.map(n => (
                      <div key={n.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-slate-800">{n.author || n.authorName} <span className="text-[10px] text-slate-400 font-normal">({n.role || n.authorRole})</span></span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(n.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-slate-700 text-xs leading-relaxed">{n.message || n.note}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Note Form */}
                <form onSubmit={handleAddNoteToTask} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Type an update, question, or review note..."
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs shadow-sm transition"
                  >
                    Post Note
                  </button>
                </form>
              </div>

            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                onClick={() => setDetailTask(null)}
                className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Screenshot / Image Modal */}
      {previewImage && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="relative max-w-3xl w-full bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950 text-white text-xs font-bold">
              <span>Proof Asset Screenshot Viewer</span>
              <div className="flex items-center space-x-2">
                <a
                  href={previewImage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px]"
                >
                  Open in New Tab ↗
                </a>
                <button onClick={() => setPreviewImage(null)} className="p-1 hover:bg-slate-800 rounded text-slate-400">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4 flex items-center justify-center max-h-[80vh] overflow-auto bg-slate-950/50">
              <img src={previewImage} alt="Full Deliverable Proof" className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-lg" />
            </div>
          </div>
        </div>
      )}

      {/* Task Completion & WhatsApp Share Modal */}
      {completionModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-1.5 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b bg-emerald-50 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <h3 className="font-bold text-sm text-emerald-950 truncate">Deliverable Completed!</h3>
              </div>
              <button onClick={() => setCompletionModal(null)} className="p-1 text-emerald-700 hover:bg-emerald-100 rounded-lg shrink-0">✕</button>
            </div>

            <div className="p-3 sm:p-4 space-y-2.5 overflow-y-auto flex-1">
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">Project Progress</span>
                  <p className="text-base font-black text-emerald-900">
                    {completionModal.shareData.progressPercent}% Completed
                  </p>
                </div>
                <span className="text-xl">🚀</span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 text-[11px]">Client WhatsApp Message</label>
                <textarea
                  rows={5}
                  readOnly
                  value={completionModal.shareData.clientMessage}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-[11px] text-slate-800 leading-snug"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-100 bg-slate-50 shrink-0">
              <button
                onClick={() => setCompletionModal(null)}
                className="px-3 py-1.5 bg-slate-200 text-slate-800 font-bold rounded-lg text-xs"
              >
                Close
              </button>

              {completionModal.shareData.clientWhatsAppUrl && (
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
      {/* Create New Calendar Task Modal */}
      {isCreateTaskOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-1.5 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 flex flex-col max-h-[94vh] overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-100 bg-white shrink-0">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-orange-600" />
                <span>Add Task to Calendar</span>
              </h3>
              <button onClick={() => setIsCreateTaskOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateTask} className="overflow-y-auto flex-1 p-3 sm:p-4 space-y-2.5 text-xs">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Call client for advance payment or Prepare bridal set"
                  value={newTaskForm.title}
                  onChange={(e) => setNewTaskForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Date *</label>
                  <input
                    type="date"
                    required
                    value={newTaskForm.dueDate}
                    onChange={(e) => setNewTaskForm(prev => ({ ...prev, dueDate: e.target.value }))}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Priority</label>
                  <select
                    value={newTaskForm.priority}
                    onChange={(e) => setNewTaskForm(prev => ({ ...prev, priority: e.target.value as TaskPriority }))}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Assigned Staff</label>
                  <select
                    value={newTaskForm.assignedStaffId}
                    onChange={(e) => setNewTaskForm(prev => ({ ...prev, assignedStaffId: e.target.value }))}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                  >
                    <option value="">Unassigned</option>
                    {rosterStaff.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({formatRoleLabel(s.role)})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Linked Project</label>
                  <select
                    value={newTaskForm.projectId}
                    onChange={(e) => setNewTaskForm(prev => ({ ...prev, projectId: e.target.value }))}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="">-- General / Operations --</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Notes / Details</label>
                <textarea
                  rows={2}
                  placeholder="Optional instructions..."
                  value={newTaskForm.description}
                  onChange={(e) => setNewTaskForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateTaskOpen(false)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingNewTask}
                  className="px-4 py-1.5 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-lg text-xs shadow-sm whitespace-nowrap"
                >
                  {savingNewTask ? 'Saving...' : 'Save Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
