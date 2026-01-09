'use client';

// Prevent static generation - requires admin authentication
export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/utils/supabaseClient';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { AlertCircle, Search, Shield, Trash2, RotateCcw, Mail, UserPlus, UserMinus, Eye, Settings2, MoreHorizontal, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface User {
  id: string;
  full_name: string;
  email: string;
  account_status: string;
  created_at: string;
  deleted_at: string | null;
  last_sign_in_at: string | null;
  profile_roles?: Array<{
    role_name?: string;
    roles?: { name: string };
    assigned_at?: string;
  }>;
}

interface AdminUser {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
  };
}

/**
 * Story 2.10: Admin User Management Interface
 * Allows admins to manage user accounts, reset passwords, deactivate/reactivate, manage roles
 */
export default function AdminUsersPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);

  // Filters
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Action states
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState('');
  const [actionReason, setActionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Detailed view
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [userDetails, setUserDetails] = useState<any>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Role management
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [allRoles] = useState(['student', 'teacher', 'parent', 'professional', 'admin']);

  useEffect(() => {
    checkAdminAccess();
  }, []);

  // Debounce search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (currentUser) {
      fetchUsers();
    }
  }, [currentPage, pageSize, roleFilter, statusFilter, debouncedSearch]);

  async function checkAdminAccess() {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push('/login');
        return;
      }

      setCurrentUser(session.user as unknown as AdminUser);

      // Verify admin role
      const response = await fetch('/api/admin/users?limit=1');
      if (response.status === 403) {
        router.push('/');
        return;
      }

      setLoading(false);
    } catch (error) {
      console.error('Error checking admin access:', error);
      router.push('/');
    }
  }

  async function fetchUsers() {
    try {
      const offset = (currentPage - 1) * pageSize;
      const params = new URLSearchParams({
        limit: pageSize.toString(),
        offset: offset.toString(),
      });

      if (roleFilter && roleFilter !== 'all') params.append('role', roleFilter);
      if (statusFilter && statusFilter !== 'all') params.append('status', statusFilter);
      if (debouncedSearch) params.append('search', debouncedSearch);

      const response = await fetch(`/api/admin/users?${params}`);

      if (!response.ok) {
        console.error('Failed to fetch users');
        return;
      }

      const data = await response.json();
      setUsers(data.users || []);
      setTotalCount(data.pagination?.total || 0); // Absolute total
      setFilteredUsers(data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  }

  async function performAction() {
    if (!selectedUser || !selectedAction) return;

    setActionLoading(true);
    setActionError('');
    setActionSuccess('');

    try {
      const actionBody: any = {
        action: selectedAction,
      };

      if (selectedAction === 'deactivate' || selectedAction === 'reactivate') {
        actionBody.reason = actionReason;
      }

      const response = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(actionBody),
      });

      const data = await response.json();

      if (!response.ok) {
        setActionError(data.error || 'Failed to perform action');
        return;
      }

      setActionSuccess(data.message || 'Action completed successfully');

      // Refresh user list after successful action
      setTimeout(() => {
        fetchUsers();
        setActionDialogOpen(false);
        setSelectedAction('');
        setActionReason('');
      }, 1500);
    } catch (error: any) {
      console.error('Error performing action:', error);
      setActionError(error.message || 'Failed to perform action');
    } finally {
      setActionLoading(false);
    }
  }

  function getRoleNames(user: User): string[] {
    return user.profile_roles
      ?.map((r: any) => r.roles?.name || r.role_name)
      .filter(Boolean) || [];
  }

  async function fetchUserDetails(userId: string) {
    setDetailsLoading(true);
    try {
      const response = await fetch(`/api/admin/users/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setUserDetails(data.user);
      }
    } catch (error) {
      console.error('Error fetching user details:', error);
    } finally {
      setDetailsLoading(false);
    }
  }

  async function handleRoleAction(role: string, isAdding: boolean) {
    if (!selectedUser) return;

    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: isAdding ? 'add_role' : 'remove_role',
          [isAdding ? 'roleToAdd' : 'roleToRemove']: role
        }),
      });

      if (response.ok) {
        setActionSuccess(`Role ${isAdding ? 'added' : 'removed'} successfully`);
        fetchUsers();
        // Update local user details if open
        if (userDetails && userDetails.id === selectedUser.id) {
          fetchUserDetails(selectedUser.id);
        }
      } else {
        const data = await response.json();
        setActionError(data.error || 'Failed to update roles');
      }
    } catch (error) {
      setActionError('Failed to update roles');
    } finally {
      setActionLoading(false);
    }
  }

  function getStatusBadge(user: User) {
    if (user.deleted_at) {
      return (
        <Badge variant="destructive" className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-rose-200">
          Deactivated
        </Badge>
      );
    }

    return (
      <Badge variant="default" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200">
        Active
      </Badge>
    );
  }

  function getActionButtons(user: User) {
    return (
      <div className="flex justify-end gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setSelectedUser(user);
            fetchUserDetails(user.id);
            setViewDialogOpen(true);
          }}
          className="h-8 w-8 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
          title="View Profile"
        >
          <Eye className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setSelectedUser(user);
            setRoleDialogOpen(true);
          }}
          className="h-8 w-8 text-slate-500 hover:text-amber-600 hover:bg-amber-50"
          title="Manage Roles"
        >
          <Settings2 className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setSelectedUser(user);
            setSelectedAction('reset_password');
            setActionDialogOpen(true);
          }}
          className="h-8 w-8 text-slate-500 hover:text-blue-600 hover:bg-blue-50"
          title="Reset Password"
        >
          <Mail className="w-4 h-4" />
        </Button>

        {user.deleted_at ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelectedUser(user);
              setSelectedAction('reactivate');
              setActionDialogOpen(true);
            }}
            className="h-8 w-8 text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50"
            title="Reactivate"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelectedUser(user);
              setSelectedAction('deactivate');
              setActionDialogOpen(true);
            }}
            className="h-8 w-8 text-rose-500 hover:text-rose-600 hover:bg-rose-50"
            title="Deactivate"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-slate-900 pt-8 pb-20 relative overflow-hidden">
        {/* Decor */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-indigo-500/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-1/3 h-full bg-emerald-500/10 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          {/* Top Nav */}
          <div className="flex justify-between items-center mb-10 border-b border-white/10 pb-4">
            <div className="flex items-center gap-6">
              <Link href="/" className="text-white/60 hover:text-white transition-colors text-sm font-black uppercase tracking-widest">
                Home
              </Link>
              <Link href="/login" className="text-white/60 hover:text-white transition-colors text-sm font-black uppercase tracking-widest">
                Login
              </Link>
              <Link href="/signup" className="text-white/60 hover:text-white transition-colors text-sm font-black uppercase tracking-widest">
                Signup
              </Link>
              <Link href="/admin/courses" className="text-indigo-400 hover:text-indigo-300 transition-colors text-sm font-black uppercase tracking-widest border-l border-white/10 pl-6">
                Courses
              </Link>
            </div>
            {currentUser && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">
                  Admin Verified
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-xl border border-white/10">
                  <Shield className="w-8 h-8 text-indigo-400" />
                </div>
                <div>
                  <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
                    Identity <span className="text-indigo-400">Control</span>
                  </h1>
                  <p className="text-slate-400 font-medium text-sm tracking-tight">
                    COMPREHENSIVE USER AUDIT & MANAGEMENT
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 backdrop-blur-sm text-center min-w-[100px]">
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Total Users</p>
                <p className="text-2xl font-black text-white">{totalCount}</p>
              </div>
              <div className="px-4 py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20 backdrop-blur-sm text-center min-w-[100px]">
                <p className="text-[10px] text-emerald-400 uppercase font-black tracking-widest mb-1">Active Now</p>
                <p className="text-2xl font-black text-emerald-400">{filteredUsers.filter(u => !u.deleted_at).length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="max-w-7xl mx-auto px-4 -mt-8 relative z-20">
        <div className="bg-white/80 backdrop-blur-2xl rounded-3xl border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Search */}
            <div className="space-y-1.5">
              <Label htmlFor="search" className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">
                Deep Search
              </Label>
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                <Input
                  id="search"
                  type="text"
                  placeholder="ID, Name, or Email..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-10 h-11 bg-slate-50 border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
                />
              </div>
            </div>

            {/* Role Filter */}
            <div className="space-y-1.5">
              <Label htmlFor="role" className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">
                Access Level
              </Label>
              <Select value={roleFilter} onValueChange={(value) => {
                setRoleFilter(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger id="role" className="h-11 bg-slate-50 border-slate-200 rounded-xl font-bold text-slate-700">
                  <SelectValue placeholder="All roles" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-slate-200">
                  <SelectItem value="all" className="font-bold">All Permissions</SelectItem>
                  <SelectItem value="admin" className="font-bold">Administrators</SelectItem>
                  <SelectItem value="teacher" className="font-bold">Educators</SelectItem>
                  <SelectItem value="parent" className="font-bold">Guardians</SelectItem>
                  <SelectItem value="student" className="font-bold">Learners</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter */}
            <div className="space-y-1.5">
              <Label htmlFor="status" className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">
                Network Status
              </Label>
              <Select value={statusFilter} onValueChange={(value) => {
                setStatusFilter(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger id="status" className="h-11 bg-slate-50 border-slate-200 rounded-xl font-bold text-slate-700">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-slate-200">
                  <SelectItem value="all" className="font-bold text-slate-500 italic">Entire Network</SelectItem>
                  <SelectItem value="active" className="font-bold text-emerald-600">Active Nodes</SelectItem>
                  <SelectItem value="deactivated" className="font-bold text-rose-600">Deactivated</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Page Size */}
            <div className="space-y-1.5">
              <Label htmlFor="pageSize" className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">
                Density
              </Label>
              <Select value={pageSize.toString()} onValueChange={(value) => {
                setPageSize(parseInt(value));
                setCurrentPage(1);
              }}>
                <SelectTrigger id="pageSize" className="h-11 bg-slate-50 border-slate-200 rounded-xl font-bold text-slate-700">
                  <SelectValue placeholder="10" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-slate-200">
                  <SelectItem value="10" className="font-bold">10 Per Page</SelectItem>
                  <SelectItem value="25" className="font-bold">25 Per Page</SelectItem>
                  <SelectItem value="50" className="font-bold">50 Per Page</SelectItem>
                  <SelectItem value="100" className="font-bold">100 Per Page</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Users Table Card */}
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden mb-12">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/80 border-b border-slate-100 italic">
                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">Identity</TableHead>
                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">Authority</TableHead>
                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">Global Status</TableHead>
                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">Created At</TableHead>
                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">Last Activity</TableHead>
                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">Deactivated At</TableHead>
                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest text-right">Operations</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No users found matching your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <TableCell className="px-6 py-4">
                      <div className="font-bold text-slate-900">{user.full_name}</div>
                      <div className="text-xs text-slate-500 font-medium">{user.email}</div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {getRoleNames(user).map((role) => (
                          <Badge key={role} variant="outline" className="text-[10px] uppercase font-bold px-2 py-0 border-indigo-100 text-indigo-700 bg-indigo-50/30">
                            {role}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">{getStatusBadge(user)}</TableCell>
                    <TableCell className="px-6 py-4 text-xs font-bold text-slate-600">
                      {new Date(user.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-xs font-bold text-indigo-600">
                      {user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString() : 'Never'}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-xs font-bold text-rose-500">
                      {user.deleted_at ? new Date(user.deleted_at).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell className="px-6 py-5 text-right font-medium">
                      {getActionButtons(user)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination Section */}
          <div className="flex items-center justify-between px-8 py-6 bg-slate-50/50 border-t border-slate-100">
            <div className="text-sm text-gray-600">
              Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalCount)} of {totalCount} users
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages || 1}
                </span>
              </div>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage >= totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Action Dialog */}
      <Dialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedAction === 'reset_password' ? 'Reset Password' :
                selectedAction === 'deactivate' ? 'Deactivate Account' : 'Reactivate Account'}
            </DialogTitle>
            <DialogDescription>
              {selectedAction === 'reset_password' ? `Send a password reset email to ${selectedUser?.full_name}?` :
                selectedAction === 'deactivate' ? `Deactivate the account for ${selectedUser?.full_name}. They will not be able to log in.` :
                  `Reactivate the account for ${selectedUser?.full_name}. They will be able to log in again.`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-4">
            {(selectedAction === 'deactivate' || selectedAction === 'reactivate') && (
              <div className="space-y-2">
                <Label htmlFor="actionReason">Reason {selectedAction === 'deactivate' ? '*' : '(optional)'}</Label>
                <Input
                  id="actionReason"
                  placeholder="Provide a reason..."
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                />
              </div>
            )}

            {actionError && (
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg flex gap-2 text-rose-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="text-xs font-semibold">{actionError}</p>
              </div>
            )}

            {actionSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-700">
                <p className="text-xs font-semibold">{actionSuccess}</p>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setActionDialogOpen(false)} disabled={actionLoading}>
                Cancel
              </Button>
              <Button
                onClick={performAction}
                disabled={actionLoading || (selectedAction === 'deactivate' && !actionReason)}
                className={selectedAction === 'deactivate' ? 'bg-rose-600 hover:bg-rose-700' : ''}
              >
                {actionLoading ? 'Processing...' :
                  selectedAction === 'reset_password' ? 'Send Email' :
                    selectedAction === 'deactivate' ? 'Deactivate' : 'Reactivate'}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Role Management Dialog */}
      <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage Roles</DialogTitle>
            <DialogDescription>
              Assign or remove roles for {selectedUser?.full_name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-4">
            <div className="grid gap-4">
              {allRoles.map((role) => {
                const hasRole = selectedUser && getRoleNames(selectedUser).includes(role);
                return (
                  <div key={role} className="flex items-center justify-between p-3 border rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 uppercase tracking-tight">{role}</span>
                      <span className="text-xs text-slate-500">Access and permissions for {role}</span>
                    </div>
                    {hasRole ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => handleRoleAction(role, false)}
                        disabled={actionLoading}
                      >
                        <UserMinus className="w-4 h-4 mr-2" />
                        Remove
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-indigo-600 hover:bg-indigo-50"
                        onClick={() => handleRoleAction(role, true)}
                        disabled={actionLoading}
                      >
                        <UserPlus className="w-4 h-4 mr-2" />
                        Add Role
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>

            {actionError && (
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-700 text-xs font-semibold">
                {actionError}
              </div>
            )}

            {actionSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-700 text-xs font-semibold">
                {actionSuccess}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* View Profile Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>User Profile Details</DialogTitle>
          </DialogHeader>

          {detailsLoading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
              <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Fetching Details...</p>
            </div>
          ) : userDetails ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-black text-slate-400 uppercase tracking-tighter">Full Name</label>
                  <p className="text-base font-bold text-slate-900">{userDetails.full_name}</p>
                </div>
                <div>
                  <label className="font-black text-slate-400 uppercase tracking-tighter">Email Address</label>
                  <p className="font-bold text-slate-700">{userDetails.email}</p>
                </div>
                <div>
                  <label className="font-black text-slate-400 uppercase tracking-tighter">Account Status</label>
                  <div className="mt-1">
                    {getStatusBadge(userDetails)}
                  </div>
                </div>
                {userDetails.deleted_at && (
                  <div>
                    <label className="font-black text-rose-400 uppercase tracking-tighter">Deactivated At</label>
                    <p className="font-bold text-rose-700">{new Date(userDetails.deleted_at).toLocaleString()}</p>
                  </div>
                )}
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-black text-slate-400 uppercase tracking-tighter">User ID</label>
                  <p className="font-mono text-[10px] bg-slate-100 p-1.5 rounded-lg text-slate-600">{userDetails.id}</p>
                </div>
                <div>
                  <label className="font-black text-slate-400 uppercase tracking-tighter">Created On</label>
                  <p className="font-bold text-slate-700">{new Date(userDetails.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <label className="font-black text-slate-400 uppercase tracking-tighter">Assigned Roles</label>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {getRoleNames(userDetails).map(role => (
                      <Badge key={role} variant="secondary" className="uppercase text-[10px] font-black tracking-tight bg-slate-200">
                        {role}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="font-black text-slate-400 uppercase tracking-tighter">Last Activity</label>
                  <p className="font-bold text-slate-700">
                    {userDetails.last_sign_in_at ? new Date(userDetails.last_sign_in_at).toLocaleString() : 'Never'}
                  </p>
                </div>
                {userDetails.lastPasswordReset && (
                  <div>
                    <label className="font-black text-slate-400 uppercase tracking-tighter">Last Password Reset</label>
                    <p className="font-bold text-slate-700">{new Date(userDetails.lastPasswordReset).toLocaleString()}</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-slate-500">
              No profile details found.
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
