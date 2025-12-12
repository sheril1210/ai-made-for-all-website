/**
 * Admin Certificate Management Dashboard
 * Story 6.10: Admin Certificate Management & Revocation
 *
 * Allows admins to view, search, filter, and manage certificates
 */

'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Search,
  Eye,
  AlertTriangle,
  RotateCcw,
  Download,
  Filter,
  FileText,
} from 'lucide-react';

interface Certificate {
  id: string;
  certificate_number: string;
  full_name: string;
  course_title: string;
  issued_date: string;
  is_revoked: boolean;
}

export function CertificateManagementDashboard() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'revoked'>('all');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [showRevocationModal, setShowRevocationModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [revocationReason, setRevocationReason] = useState('');
  const [restoreReason, setRestoreReason] = useState('');

  const pageSize = 20;

  useEffect(() => {
    const fetchCertificates = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          pageSize: pageSize.toString(),
          status: statusFilter,
          ...(searchTerm && { search: searchTerm }),
        });

        const res = await fetch(`/api/admin/certificates?${params}`);
        const data = await res.json();

        setCertificates(data.certificates || []);
        setTotalCount(data.total || 0);
      } catch (error) {
        console.error('Error fetching certificates:', error);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(fetchCertificates, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchTerm, statusFilter, page]);

  const handleRevoke = async (certificateId: string) => {
    if (!revocationReason.trim()) {
      alert('Please provide a reason for revocation');
      return;
    }

    try {
      const res = await fetch(`/api/admin/certificates/${certificateId}/revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: revocationReason }),
      });

      if (res.ok) {
        setShowRevocationModal(false);
        setRevocationReason('');
        setPage(1); // Refresh list
      }
    } catch (error) {
      console.error('Error revoking certificate:', error);
      alert('Failed to revoke certificate');
    }
  };

  const handleRestore = async (certificateId: string) => {
    if (!restoreReason.trim()) {
      alert('Please provide a reason for restoration');
      return;
    }

    try {
      const res = await fetch(`/api/admin/certificates/${certificateId}/restore`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: restoreReason }),
      });

      if (res.ok) {
        setShowRestoreModal(false);
        setRestoreReason('');
        setPage(1); // Refresh list
      }
    } catch (error) {
      console.error('Error restoring certificate:', error);
      alert('Failed to restore certificate');
    }
  };

  const handleExport = async () => {
    try {
      const res = await fetch('/api/admin/certificates/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: statusFilter === 'all' ? undefined : statusFilter,
          searchTerm: searchTerm || undefined,
        }),
      });

      const csv = await res.text();
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificates-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error exporting certificates:', error);
      alert('Failed to export certificates');
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Certificate Management</h1>
        <Button onClick={handleExport} variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <div className="flex gap-4 flex-wrap">
          <div className="flex-1 min-w-xs">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Student name, course, or certificate #"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as any);
                setPage(1);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="all">All Certificates</option>
              <option value="active">Active</option>
              <option value="revoked">Revoked</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <Button
          variant={statusFilter === 'all' ? 'default' : 'ghost'}
          onClick={() => {
            setStatusFilter('all');
            setPage(1);
          }}
        >
          All Certificates
        </Button>
        <Button
          variant={statusFilter === 'active' ? 'default' : 'ghost'}
          onClick={() => {
            setStatusFilter('active');
            setPage(1);
          }}
        >
          Active
        </Button>
        <Button
          variant={statusFilter === 'revoked' ? 'default' : 'ghost'}
          onClick={() => {
            setStatusFilter('revoked');
            setPage(1);
          }}
        >
          Revoked
        </Button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Cert #
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Course
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Issued
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {certificates.map((cert) => (
                  <tr key={cert.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-mono text-gray-900">
                      {cert.certificate_number}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {cert.full_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {cert.course_title}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(cert.issued_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          cert.is_revoked
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {cert.is_revoked ? 'REVOKED' : 'ACTIVE'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedCertificate(cert)}
                          className="gap-1"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </Button>
                        {cert.is_revoked ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedCertificate(cert);
                              setShowRestoreModal(true);
                            }}
                            className="gap-1"
                          >
                            <RotateCcw className="w-4 h-4" />
                            Restore
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedCertificate(cert);
                              setShowRevocationModal(true);
                            }}
                            className="gap-1 text-red-600 hover:text-red-700"
                          >
                            <AlertTriangle className="w-4 h-4" />
                            Revoke
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing {(page - 1) * pageSize + 1} to{' '}
              {Math.min(page * pageSize, totalCount)} of {totalCount} certificates
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <span className="px-4 py-2">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Revocation Modal */}
      {showRevocationModal && selectedCertificate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              Revoke Certificate?
            </h2>

            <div className="space-y-4 mb-6 bg-gray-50 p-4 rounded">
              <p className="text-sm text-gray-600">
                Are you sure you want to revoke this certificate?
              </p>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-600">Certificate:</dt>
                  <dd className="font-semibold">{selectedCertificate.certificate_number}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Student:</dt>
                  <dd className="font-semibold">{selectedCertificate.full_name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Course:</dt>
                  <dd className="font-semibold">{selectedCertificate.course_title}</dd>
                </div>
              </dl>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Revocation *
              </label>
              <textarea
                value={revocationReason}
                onChange={(e) => setRevocationReason(e.target.value)}
                placeholder="Enter reason for revocation"
                className="w-full p-3 border border-gray-300 rounded-lg"
                rows={4}
              />
              <p className="text-xs text-gray-500 mt-1">
                This reason will be logged in the audit trail
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => handleRevoke(selectedCertificate.id)}
                className="bg-red-600 hover:bg-red-700"
              >
                Revoke Certificate
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowRevocationModal(false);
                  setRevocationReason('');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Restore Modal */}
      {showRestoreModal && selectedCertificate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Restore Certificate?
            </h2>

            <div className="space-y-4 mb-6 bg-gray-50 p-4 rounded">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-600">Certificate:</dt>
                  <dd className="font-semibold">{selectedCertificate.certificate_number}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Student:</dt>
                  <dd className="font-semibold">{selectedCertificate.full_name}</dd>
                </div>
              </dl>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Restoration *
              </label>
              <textarea
                value={restoreReason}
                onChange={(e) => setRestoreReason(e.target.value)}
                placeholder="Enter reason for restoration"
                className="w-full p-3 border border-gray-300 rounded-lg"
                rows={4}
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => handleRestore(selectedCertificate.id)}
                variant="default"
              >
                Restore Certificate
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowRestoreModal(false);
                  setRestoreReason('');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CertificateManagementDashboard;
