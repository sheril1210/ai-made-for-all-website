'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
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
} from '@/components/ui/dialog';
import { AlertCircle, Search, Shield, Trash2, RotateCcw, Mail, UserPlus, UserMinus } from 'lucide-react';

interface User {
  id: string;
  full_name: string;
  email: string;
  account_status: string;
  created_at: string;
  deleted_at: string | null;
  profile_roles: Array<{ role_name: string; assigned_at: string }>;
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
  const supabase = createClientComponentClient();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);

  // Filters
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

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

  useEffect(() => {
    checkAdminAccess();
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchUsers();
    }
  }, [currentPage, pageSize, roleFilter, statusFilter, searchTerm]);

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

      if (roleFilter) params.append('role', roleFilter);
      if (statusFilter) params.append('status', statusFilter);
      if (searchTerm) params.append('search', searchTerm);

      const response = await fetch(`/api/admin/users?${params}`);

      if (!response.ok) {
        console.error('Failed to fetch users');
        return;
      }

      const data = await response.json();
      setUsers(data.users || []);
      setTotalCount(data.pagination?.total || 0);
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

  function getRoleNames(user: User): string {
    return user.profile_roles
      ?.map((r) => r.role_name)
      .join(', ')
      || 'No roles';
  }

  function getStatusBadge(user: User) {
    if (user.deleted_at) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          Deactivated
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        Active
      </span>
    );
  }

  function getActionButtons(user: User) {
    return (
      <div className="flex gap-2">
        <Dialog open={actionDialogOpen && selectedUser?.id === user.id} onOpenChange={setActionDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedUser(user);
                setSelectedAction('reset_password');
              }}
              className="gap-2"
            >
              <Mail className="w-4 h-4" />
              Reset
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reset Password</DialogTitle>
              <DialogDescription>
                Send a password reset email to {selectedUser?.full_name}?
              </DialogDescription>
            </DialogHeader>
            {actionError && (
              <div className="bg-red-50 border border-red-200 rounded p-3 flex gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-800">{actionError}</p>
              </div>
            )}
            {actionSuccess && (
              <div className="bg-green-50 border border-green-200 rounded p-3">
                <p className="text-sm text-green-800">{actionSuccess}</p>
              </div>
            )}
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setActionDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={performAction} disabled={actionLoading}>
                {actionLoading ? 'Sending...' : 'Send Reset Email'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={actionDialogOpen && selectedUser?.id === user.id && selectedAction === 'deactivate'} onOpenChange={setActionDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedUser(user);
                setSelectedAction('deactivate');
              }}
              className="gap-2 text-red-600 hover:text-red-700"
              disabled={user.deleted_at !== null}
            >
              <Trash2 className="w-4 h-4" />
              Deactivate
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Deactivate Account</DialogTitle>
              <DialogDescription>
                Deactivate the account for {selectedUser?.full_name}. They will not be able to log in.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="reason">Reason for deactivation *</Label>
                <Input
                  id="reason"
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  placeholder="e.g., Policy violation, User request"
                  className="mt-1"
                />
              </div>
              {actionError && (
                <div className="bg-red-50 border border-red-200 rounded p-3 flex gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <p className="text-sm text-red-800">{actionError}</p>
                </div>
              )}
              {actionSuccess && (
                <div className="bg-green-50 border border-green-200 rounded p-3">
                  <p className="text-sm text-green-800">{actionSuccess}</p>
                </div>
              )}
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setActionDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={performAction}
                  disabled={actionLoading || !actionReason}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {actionLoading ? 'Deactivating...' : 'Deactivate Account'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={actionDialogOpen && selectedUser?.id === user.id && selectedAction === 'reactivate'} onOpenChange={setActionDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedUser(user);
                setSelectedAction('reactivate');
              }}
              className="gap-2"
              disabled={user.deleted_at === null}
            >
              <RotateCcw className="w-4 h-4" />
              Reactivate
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reactivate Account</DialogTitle>
              <DialogDescription>
                Reactivate the account for {selectedUser?.full_name}. They will be able to log in again.
              </DialogDescription>
            </DialogHeader>
            {actionError && (
              <div className="bg-red-50 border border-red-200 rounded p-3 flex gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-800">{actionError}</p>
              </div>
            )}
            {actionSuccess && (
              <div className="bg-green-50 border border-green-200 rounded p-3">
                <p className="text-sm text-green-800">{actionSuccess}</p>
              </div>
            )}
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setActionDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={performAction} disabled={actionLoading}>
                {actionLoading ? 'Reactivating...' : 'Reactivate Account'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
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
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          </div>
          <p className="text-gray-600">
            Manage user accounts, reset passwords, and control account access
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <Label htmlFor="search" className="text-sm font-medium text-gray-700">
                Search Name/Email
              </Label>
              <div className="mt-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="search"
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Role Filter */}
            <div>
              <Label htmlFor="role" className="text-sm font-medium text-gray-700">
                Role
              </Label>
              <Select value={roleFilter} onValueChange={(value) => {
                setRoleFilter(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger id="role" className="mt-1">
                  <SelectValue placeholder="All roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Roles</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="teacher">Teacher</SelectItem>
                  <SelectItem value="parent">Parent</SelectItem>
                  <SelectItem value="student">Student</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter */}
            <div>
              <Label htmlFor="status" className="text-sm font-medium text-gray-700">
                Status
              </Label>
              <Select value={statusFilter} onValueChange={(value) => {
                setStatusFilter(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger id="status" className="mt-1">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="deactivated">Deactivated</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Page Size */}
            <div>
              <Label htmlFor="pageSize" className="text-sm font-medium text-gray-700">
                Per Page
              </Label>
              <Select value={pageSize.toString()} onValueChange={(value) => {
                setPageSize(parseInt(value));
                setCurrentPage(1);
              }}>
                <SelectTrigger id="pageSize" className="mt-1">
                  <SelectValue placeholder="10" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="px-6 py-3">Name</TableHead>
                <TableHead className="px-6 py-3">Email</TableHead>
                <TableHead className="px-6 py-3">Roles</TableHead>
                <TableHead className="px-6 py-3">Status</TableHead>
                <TableHead className="px-6 py-3">Created</TableHead>
                <TableHead className="px-6 py-3 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No users found matching your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <TableCell className="px-6 py-4">
                      <div className="font-medium text-gray-900">{user.full_name}</div>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-sm text-gray-600">{user.email}</TableCell>
                    <TableCell className="px-6 py-4 text-sm">{getRoleNames(user)}</TableCell>
                    <TableCell className="px-6 py-4">{getStatusBadge(user)}</TableCell>
                    <TableCell className="px-6 py-4 text-sm text-gray-600">
                      {new Date(user.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-right">{getActionButtons(user)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-4 bg-white border-t border-gray-200">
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
    </div>
  );
}
