'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { StaffMember, StaffRole, Organization, CustomerUser, SuperAdminUser, UserType } from './types';
import { DEMO_PROFILES, RBAC } from './auth';

interface AuthContextType {
  // Provider Staff / Owner Auth
  currentStaff: StaffMember;
  currentUser: StaffMember;
  setCurrentStaff: (staff: StaffMember) => void;
  updateCurrentUser: (updated: Partial<StaffMember>) => void;
  allProfiles: StaffMember[];
  canViewFinancials: boolean;
  canManageAccounts: boolean;
  canManageStaff: boolean;
  canManageUsers: boolean;
  isOwnerOrAdmin: boolean;
  isAccountManager: boolean;
  isFieldStaff: boolean;
  hasModuleAccess: (moduleKey: string) => boolean;
  canAccessConsultationNotes: (assignedStaffId?: string) => boolean;
  refreshProfiles: () => Promise<void>;

  // Unified Session State
  userType: UserType;
  isAuthenticated: boolean;
  authLoading: boolean;
  login: (staff: StaffMember) => void;
  logout: () => void;

  // Multi-Tenancy & Active Organization
  activeOrganization: Organization | null;
  refreshOrganization: () => Promise<void>;
  switchOrganization: (orgId: string) => Promise<void>;

  // Customer / Buyer Session
  currentCustomer: CustomerUser | null;
  loginCustomer: (customer: CustomerUser) => void;

  // SuperAdmin Session
  currentSuperAdmin: SuperAdminUser | null;
  loginSuperAdmin: (admin: SuperAdminUser) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentStaff, setCurrentStaffState] = useState<StaffMember>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('nearlook_logged_in_user');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.id) return parsed;
        }
      } catch {}
    }
    return DEMO_PROFILES[0];
  });
  const [allProfiles, setAllProfiles] = useState<StaffMember[]>([]);
  const [userType, setUserType] = useState<UserType>('PROVIDER_OWNER');
  const [currentCustomer, setCurrentCustomer] = useState<CustomerUser | null>(null);
  const [currentSuperAdmin, setCurrentSuperAdmin] = useState<SuperAdminUser | null>(null);
  const [activeOrganization, setActiveOrganization] = useState<Organization | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  // Load active organization
  const refreshOrganization = useCallback(async () => {
    try {
      let savedOrgId = typeof window !== 'undefined' ? localStorage.getItem('nearlook_active_org_id') : null;
      if (!savedOrgId && typeof window !== 'undefined') {
        try {
          const storedUser = localStorage.getItem('nearlook_logged_in_user');
          if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            if (parsedUser?.organizationId) {
              savedOrgId = parsedUser.organizationId;
              localStorage.setItem('nearlook_active_org_id', parsedUser.organizationId);
            }
          }
        } catch { /* ignore */ }
      }
      if (typeof document !== 'undefined' && savedOrgId) {
        document.cookie = `nearlook_org_id=${encodeURIComponent(savedOrgId)}; path=/; max-age=2592000; SameSite=Lax`;
      }
      const url = savedOrgId ? `/api/organizations?orgId=${encodeURIComponent(savedOrgId)}` : '/api/organizations';
      const headers: HeadersInit = savedOrgId ? { 'x-organization-id': savedOrgId } : {};
      const res = await fetch(url, { headers });
      const data = await res.json();
      if (data.success && data.activeOrganization) {
        setActiveOrganization(data.activeOrganization);
      }
    } catch (e) {
      console.error('Failed to load active organization:', e);
    }
  }, []);

  const switchOrganization = async (orgId: string) => {
    try {
      if (typeof document !== 'undefined') {
        document.cookie = `nearlook_org_id=${orgId}; path=/; max-age=2592000; SameSite=Lax`;
      }
      localStorage.setItem('nearlook_active_org_id', orgId);
      const res = await fetch('/api/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set-active', id: orgId })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setActiveOrganization(data.data);
      }
      await refreshProfiles();
    } catch (e) {
      console.error('Failed to switch organization:', e);
    }
  };

  const refreshProfiles = async () => {
    try {
      const savedOrgId = typeof window !== 'undefined' ? localStorage.getItem('nearlook_active_org_id') : null;
      const url = savedOrgId ? `/api/staff?organizationId=${encodeURIComponent(savedOrgId)}` : '/api/staff';
      const headers: HeadersInit = savedOrgId ? { 'x-organization-id': savedOrgId } : {};
      const res = await fetch(url, { headers });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        // Strict tenant isolation: demo profiles never leak to other tenants
        const tenantScoped = savedOrgId
          ? data.data.filter((p: StaffMember) => (p.organizationId || 'org-nearlook-01') === savedOrgId)
          : data.data;
        setAllProfiles(tenantScoped);
        if (tenantScoped.length > 0) {
          const currentSavedId = localStorage.getItem('nearlook_active_staff_id') || currentStaff.id;
          const matched = tenantScoped.find((p: StaffMember) => p.id === currentSavedId);
          if (matched) {
            setCurrentStaffState(matched);
          } else {
            setCurrentStaffState(tenantScoped[0]);
          }
        }
      }
    } catch (e) {
      // Ignore
    }
  };

  useEffect(() => {
    refreshProfiles();
    refreshOrganization();
  }, [refreshOrganization]);

  // Check login session from localStorage
  useEffect(() => {
    try {
      // 1. Check SuperAdmin session
      const storedAdmin = localStorage.getItem('nearlook_super_admin');
      if (storedAdmin) {
        const parsedAdmin = JSON.parse(storedAdmin);
        if (parsedAdmin && parsedAdmin.id) {
          setCurrentSuperAdmin(parsedAdmin);
          setUserType('SUPER_ADMIN');
          setIsAuthenticated(true);
          setAuthLoading(false);
          return;
        }
      }

      // 2. Check Customer session
      const storedCustomer = localStorage.getItem('nearlook_customer_user');
      if (storedCustomer) {
        const parsedCust = JSON.parse(storedCustomer);
        if (parsedCust && parsedCust.id) {
          setCurrentCustomer(parsedCust);
          setUserType('BUYER');
          setIsAuthenticated(true);
          setAuthLoading(false);
          return;
        }
      }

      // 3. Check Provider Staff / Owner session
      const storedSession = localStorage.getItem('nearlook_logged_in_user');
      const savedId = localStorage.getItem('nearlook_active_staff_id');
      if (storedSession) {
        const parsed = JSON.parse(storedSession);
        if (parsed && parsed.id) {
          setIsAuthenticated(true);
          const found = allProfiles.find(p => p.id === parsed.id) || parsed;
          setCurrentStaffState(found);
          setUserType(found.role === 'OWNER' || found.role === 'ADMIN' ? 'PROVIDER_OWNER' : 'PROVIDER_STAFF');
        } else {
          setIsAuthenticated(false);
        }
      } else if (savedId) {
        const found = allProfiles.find(p => p.id === savedId);
        if (found) {
          setCurrentStaffState(found);
          setIsAuthenticated(true);
          setUserType(found.role === 'OWNER' || found.role === 'ADMIN' ? 'PROVIDER_OWNER' : 'PROVIDER_STAFF');
        } else {
          setIsAuthenticated(false);
        }
      } else {
        setIsAuthenticated(false);
      }
    } catch (e) {
      setIsAuthenticated(false);
    } finally {
      setAuthLoading(false);
    }
  }, [allProfiles]);

  // Client-side authentication gating
  useEffect(() => {
    if (!authLoading && typeof window !== 'undefined') {
      const pathname = window.location.pathname;
      const isExemptRoute =
        pathname === '/login' ||
        pathname.startsWith('/admin') ||
        pathname.startsWith('/marketplace') ||
        pathname.startsWith('/customer');

      if (!isAuthenticated && !isExemptRoute) {
        window.location.href = '/login';
      }
    }
  }, [isAuthenticated, authLoading]);

  // Login as Provider Staff or Owner (Tenant-Isolated)
  const login = (staff: StaffMember) => {
    setIsAuthenticated(true);
    setCurrentStaffState(staff);
    const resolvedType = staff.role === 'OWNER' || staff.role === 'ADMIN' ? 'PROVIDER_OWNER' : 'PROVIDER_STAFF';
    setUserType(resolvedType);
    const orgId = staff.organizationId || 'org-nearlook-01';
    if (typeof document !== 'undefined') {
      document.cookie = `nearlook_org_id=${orgId}; path=/; max-age=2592000; SameSite=Lax`;
    }
    localStorage.setItem('nearlook_logged_in_user', JSON.stringify(staff));
    localStorage.setItem('nearlook_active_staff_id', staff.id);
    localStorage.setItem('nearlook_active_org_id', orgId);
    localStorage.setItem('nearlook_user_type', resolvedType);
    localStorage.removeItem('nearlook_customer_user');
    localStorage.removeItem('nearlook_super_admin');

    // Sync active organization in backend and frontend
    fetch('/api/organizations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'set-active', id: orgId })
    })
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data) {
          setActiveOrganization(d.data);
        }
        refreshProfiles();
      })
      .catch(() => {
        refreshProfiles();
      });
  };

  // Login as Service Buyer / Customer
  const loginCustomer = (customer: CustomerUser) => {
    setIsAuthenticated(true);
    setCurrentCustomer(customer);
    setUserType('BUYER');
    localStorage.setItem('nearlook_customer_user', JSON.stringify(customer));
    localStorage.setItem('nearlook_user_type', 'BUYER');
    localStorage.removeItem('nearlook_logged_in_user');
    localStorage.removeItem('nearlook_active_staff_id');
    localStorage.removeItem('nearlook_super_admin');
  };

  // Login as SuperAdmin
  const loginSuperAdmin = (admin: SuperAdminUser) => {
    setIsAuthenticated(true);
    setCurrentSuperAdmin(admin);
    setUserType('SUPER_ADMIN');
    localStorage.setItem('nearlook_super_admin', JSON.stringify(admin));
    localStorage.setItem('nearlook_user_type', 'SUPER_ADMIN');
    localStorage.removeItem('nearlook_logged_in_user');
    localStorage.removeItem('nearlook_customer_user');
  };

  // Universal Logout
  const logout = () => {
    setIsAuthenticated(false);
    setCurrentCustomer(null);
    setCurrentSuperAdmin(null);
    if (typeof document !== 'undefined') {
      document.cookie = 'nearlook_org_id=; path=/; max-age=0; SameSite=Lax';
    }
    localStorage.removeItem('nearlook_logged_in_user');
    localStorage.removeItem('nearlook_active_staff_id');
    localStorage.removeItem('nearlook_active_org_id');
    localStorage.removeItem('nearlook_customer_user');
    localStorage.removeItem('nearlook_super_admin');
    localStorage.removeItem('nearlook_user_type');
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  const setCurrentStaff = (staff: StaffMember) => {
    setCurrentStaffState(staff);
    localStorage.setItem('nearlook_active_staff_id', staff.id);
    localStorage.setItem('nearlook_logged_in_user', JSON.stringify(staff));
  };

  const updateCurrentUser = (updated: Partial<StaffMember>) => {
    setCurrentStaffState(prev => {
      const merged = { ...prev, ...updated };
      setAllProfiles(all => all.map(p => p.id === merged.id ? merged : p));
      return merged;
    });
  };

  const role = currentStaff.role;
  const isOwnerOrAdmin = RBAC.isOwnerOrAdmin(role);
  const isAccountManager = role === 'ACCOUNT_MANAGER';
  const canManageUsers = isOwnerOrAdmin || Boolean(currentStaff.canManageUsers);
  const canViewFinancials = RBAC.canViewFinancials(role);
  const canManageAccounts = RBAC.canManageAccounts(role);
  const canManageStaff = RBAC.canManageStaff(role, currentStaff.canManageUsers);
  const isFieldStaff = RBAC.isRestrictedFieldStaff(role);

  const hasModuleAccess = (moduleKey: string) => {
    return RBAC.hasModulePermission(currentStaff, moduleKey);
  };

  const canAccessConsultationNotes = (assignedStaffId?: string) => {
    return RBAC.canViewConsultationNotes(role, assignedStaffId, currentStaff.id);
  };

  return (
    <AuthContext.Provider
      value={{
        currentStaff,
        currentUser: currentStaff,
        setCurrentStaff,
        updateCurrentUser,
        allProfiles,
        canViewFinancials,
        canManageAccounts,
        canManageStaff,
        canManageUsers,
        isOwnerOrAdmin,
        isAccountManager,
        isFieldStaff,
        hasModuleAccess,
        canAccessConsultationNotes,
        refreshProfiles,
        userType,
        isAuthenticated,
        authLoading,
        login,
        logout,
        activeOrganization,
        refreshOrganization,
        switchOrganization,
        currentCustomer,
        loginCustomer,
        currentSuperAdmin,
        loginSuperAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
