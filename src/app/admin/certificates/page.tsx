/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/no-unescaped-entities */
'use client';

// Prevent static generation - requires admin authentication
export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
    DialogFooter,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import {
    Award,
    Search,
    Eye,
    RotateCcw,
    AlertTriangle,
    Download,
    Loader2,
    FileText,
    Ban,
    CheckCircle2
} from 'lucide-react';
import {
    getAdminCertificates,
    exportCertificatesToCSV,
    getCertificateStatistics
} from '@/lib/admin-certificates';
import { revokeCertificate, restoreCertificate } from './actions';
import { supabaseClient } from '@/lib/supabase/client';

export default function AdminCertificatesPage() {
    const router = useRouter();

    // Data State
    const [loading, setLoading] = useState(true);
    const [certificates, setCertificates] = useState<any[]>([]);
    const [adminId, setAdminId] = useState<string>('');
    const [stats, setStats] = useState({ total: 0, active: 0, revoked: 0 });
    const [totalCount, setTotalCount] = useState(0);

    // Filters State
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'revoked'>('all');
    const [dateRangeFilter, setDateRangeFilter] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, _setPageSize] = useState(20);

    // Modal States
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [revokeModalOpen, setRevokeModalOpen] = useState(false);
    const [restoreModalOpen, setRestoreModalOpen] = useState(false);
    const [successModalOpen, setSuccessModalOpen] = useState(false);

    // Selected Item State
    const [selectedCert, setSelectedCert] = useState<any>(null);
    const [actionReason, setActionReason] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [successDetails, setSuccessDetails] = useState<any>(null);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setCurrentPage(1);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // Initial Load & Auth Check
    useEffect(() => {
        checkAdmin();
        loadStats();
    }, []);

    // Data Fetching
    useEffect(() => {
        if (adminId) {
            fetchCertificates();
        }
    }, [adminId, currentPage, pageSize, statusFilter, dateRangeFilter, debouncedSearch]);

    async function checkAdmin() {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (!session) {
            router.push('/login');
            return;
        }
        // Simple check, real protection is RLS + Layout check
        setAdminId(session.user.id);
    }

    async function loadStats() {
        try {
            const statsData = await getCertificateStatistics();
            setStats(statsData);
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    async function fetchCertificates() {
        setLoading(true);
        try {
            // Calculate date filters
            let startDate: Date | undefined;
            const endDate: Date | undefined = undefined; // Assuming 'all' means up to now

            if (dateRangeFilter === 'last_month') {
                const d = new Date();
                d.setMonth(d.getMonth() - 1);
                startDate = d;
            } else if (dateRangeFilter === 'last_year') {
                const d = new Date();
                d.setFullYear(d.getFullYear() - 1);
                startDate = d;
            }

            const { certificates: data, total } = await getAdminCertificates(
                {
                    status: statusFilter,
                    searchTerm: debouncedSearch,
                    startDate,
                    endDate
                },
                currentPage,
                pageSize
            );

            setCertificates(data);
            setTotalCount(total);
        } catch (error) {
            console.error('Error fetching certificates:', error);
        } finally {
            setLoading(false);
        }
    }

    async function handleExport() {
        try {
            const csv = await exportCertificatesToCSV({
                status: statusFilter,
                searchTerm: debouncedSearch,
            });

            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `certificates-export-${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (error) {
            console.error('Error exporting:', error);
            alert('Failed to export certificates');
        }
    }

    // Actions
    async function handleView(cert: any) {
        setSelectedCert(cert);
        setViewModalOpen(true);
    }

    function openRevokeModal(cert: any) {
        setSelectedCert(cert);
        setActionReason('');
        setRevokeModalOpen(true);
    }

    function openRestoreModal(cert: any) {
        setSelectedCert(cert);
        setActionReason('');
        setRestoreModalOpen(true);
    }

    async function confirmRevoke() {
        if (!selectedCert || !actionReason) return;

        setActionLoading(true);
        try {
            const result = await revokeCertificate(selectedCert.id, actionReason, adminId);

            if (!result.success) throw new Error(result.error);

            setRevokeModalOpen(false);

            setSuccessMessage('Certificate Revoked');
            setSuccessDetails({
                certNumber: selectedCert.certificate_number,
                student: selectedCert.full_name,
                action: 'Revoked',
                message: 'The certificate is now invalid and the student has been notified.'
            });
            setSuccessModalOpen(true);

            fetchCertificates();
            loadStats();
        } catch (error) {
            console.error('Error revoking certificate:', error);
            alert('Failed to revoke certificate');
        } finally {
            setActionLoading(false);
        }
    }

    async function confirmRestore() {
        if (!selectedCert || !actionReason) return;

        setActionLoading(true);
        try {
            const result = await restoreCertificate(selectedCert.id, actionReason, adminId);

            if (!result.success) throw new Error(result.error);

            setRestoreModalOpen(false);

            setSuccessMessage('Certificate Restored');
            setSuccessDetails({
                certNumber: selectedCert.certificate_number,
                student: selectedCert.full_name,
                action: 'Restored',
                message: 'The certificate is now valid again and the student has been notified.'
            });
            setSuccessModalOpen(true);

            fetchCertificates();
            loadStats();
        } catch (error) {
            console.error('Error restoring certificate:', error);
            alert('Failed to restore certificate');
        } finally {
            setActionLoading(false);
        }
    }

    // Render Helpers
    const getStatusBadge = (isRevoked: boolean) => {
        if (isRevoked) {
            return (
                <Badge variant="destructive" className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-rose-200 uppercase">
                    REVOKED
                </Badge>
            );
        }
        return (
            <Badge variant="default" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200 uppercase">
                ACTIVE
            </Badge>
        );
    };

    const totalPages = Math.ceil(totalCount / pageSize);

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header Section */}
            <div className="bg-slate-900 pt-8 pb-20 relative overflow-hidden">
                {/* Decor */}
                <div className="absolute top-0 right-0 w-1/2 h-full bg-indigo-500/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-1/3 h-full bg-emerald-500/10 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

                <div className="max-w-7xl mx-auto px-4 relative z-10">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mt-10">
                        <div className="space-y-2">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-xl border border-white/10">
                                    <Award className="w-8 h-8 text-amber-400" />
                                </div>
                                <div>
                                    <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
                                        Certificate <span className="text-indigo-400">Control</span>
                                    </h1>
                                    <p className="text-slate-400 font-medium text-sm tracking-tight">
                                        MANAGE & REVOKE STUDENT CERTIFICATIONS
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Stats Cards */}
                        <div className="flex items-center gap-4">
                            <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 backdrop-blur-sm text-center min-w-[100px]">
                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Total Issued</p>
                                <p className="text-2xl font-black text-white">{stats.total}</p>
                            </div>
                            <div className="px-4 py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20 backdrop-blur-sm text-center min-w-[100px]">
                                <p className="text-[10px] text-emerald-400 uppercase font-black tracking-widest mb-1">Active</p>
                                <p className="text-2xl font-black text-emerald-400">{stats.active}</p>
                            </div>
                            <div className="px-4 py-2 bg-rose-500/10 rounded-xl border border-rose-500/20 backdrop-blur-sm text-center min-w-[100px]">
                                <p className="text-[10px] text-rose-400 uppercase font-black tracking-widest mb-1">Revoked</p>
                                <p className="text-2xl font-black text-rose-400">{stats.revoked}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 -mt-8 relative z-20">

                {/* Filters Card */}
                <div className="bg-white/80 backdrop-blur-2xl rounded-3xl border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 mb-8">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">

                        {/* Search */}
                        <div className="md:col-span-5 space-y-1.5">
                            <Label htmlFor="search" className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">
                                Deep Search
                            </Label>
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                <Input
                                    id="search"
                                    placeholder="Student, Course, or Cert #..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 h-11 bg-slate-50 border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
                                />
                            </div>
                        </div>

                        {/* Status Filter */}
                        <div className="md:col-span-3 space-y-1.5">
                            <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">
                                Status
                            </Label>
                            <Select value={statusFilter} onValueChange={(v) => {
                                setStatusFilter(v as 'all' | 'active' | 'revoked');
                                setCurrentPage(1);
                            }}>
                                <SelectTrigger className="h-11 bg-slate-50 border-slate-200 rounded-xl font-bold text-slate-700">
                                    <SelectValue placeholder="All Status" />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-slate-200">
                                    <SelectItem value="all" className="font-bold">All Certificates</SelectItem>
                                    <SelectItem value="active" className="font-bold text-emerald-600">Active</SelectItem>
                                    <SelectItem value="revoked" className="font-bold text-rose-600">Revoked</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Date Filter */}
                        <div className="md:col-span-3 space-y-1.5">
                            <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">
                                Date Range
                            </Label>
                            <Select value={dateRangeFilter} onValueChange={(v) => {
                                setDateRangeFilter(v);
                                setCurrentPage(1);
                            }}>
                                <SelectTrigger className="h-11 bg-slate-50 border-slate-200 rounded-xl font-bold text-slate-700">
                                    <SelectValue placeholder="All Time" />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-slate-200">
                                    <SelectItem value="all" className="font-bold">All Time</SelectItem>
                                    <SelectItem value="last_month" className="font-bold">Last Month</SelectItem>
                                    <SelectItem value="last_year" className="font-bold">Last Year</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Export Button */}
                        <div className="md:col-span-1">
                            <Button
                                onClick={handleExport}
                                variant="outline"
                                className="w-full h-11 rounded-xl border-slate-200 text-slate-600 font-bold hover:bg-slate-50"
                                title="Export CSV"
                            >
                                <Download className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Certificates Table */}
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden mb-12">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/80 border-b border-slate-100 italic">
                                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">Cert Number</TableHead>
                                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">Student</TableHead>
                                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">Course</TableHead>
                                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">Issued Date</TableHead>
                                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">Status</TableHead>
                                <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-widest text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="px-6 py-20 text-center">
                                        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-4" />
                                        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Loading Certificates...</p>
                                    </TableCell>
                                </TableRow>
                            ) : certificates.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="px-6 py-20 text-center text-slate-400">
                                        <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                        <p className="font-bold">No certificates found matching your filters</p>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                certificates.map((cert) => (
                                    <TableRow key={cert.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                                        <TableCell className="px-6 py-4 font-mono text-xs font-bold text-slate-600">
                                            {cert.certificate_number}
                                        </TableCell>
                                        <TableCell className="px-6 py-4">
                                            <div className="font-bold text-slate-900">{cert.full_name}</div>
                                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                                {cert.dreyfus_stage}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-6 py-4">
                                            <div className="font-bold text-slate-700 max-w-[200px] truncate" title={cert.course_title}>
                                                {cert.course_title}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-6 py-4 text-xs font-bold text-slate-500">
                                            {new Date(cert.issued_date).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell className="px-6 py-4">
                                            {getStatusBadge(cert.is_revoked)}
                                        </TableCell>
                                        <TableCell className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleView(cert)}
                                                    className="h-8 w-8 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                                                    title="View Details"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </Button>

                                                {cert.is_revoked ? (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => openRestoreModal(cert)}
                                                        className="h-8 w-8 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50"
                                                        title="Restore Certificate"
                                                    >
                                                        <RotateCcw className="w-4 h-4" />
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => openRevokeModal(cert)}
                                                        className="h-8 w-8 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                                        title="Revoke Certificate"
                                                    >
                                                        <Ban className="w-4 h-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>

                    {/* Pagination */}
                    {certificates.length > 0 && (
                        <div className="flex items-center justify-between px-8 py-6 bg-slate-50/50 border-t border-slate-100">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                Showing {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, totalCount)} of {totalCount}
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                    disabled={currentPage === 1}
                                    className="h-8 text-xs font-bold"
                                >
                                    Previous
                                </Button>
                                <div className="flex items-center gap-2 px-2">
                                    <span className="text-xs font-bold text-slate-600">
                                        Page {currentPage} of {totalPages || 1}
                                    </span>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                    disabled={currentPage >= totalPages}
                                    className="h-8 text-xs font-bold"
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* View Modal */}
            <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Certificate Details</DialogTitle>
                    </DialogHeader>

                    {selectedCert && (
                        <div className="space-y-6 pt-4">
                            {/* Preview Box */}
                            <div className="border border-slate-200 rounded-xl p-8 bg-slate-50 text-center relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <Award className="w-32 h-32" />
                                </div>

                                <h3 className="text-2xl font-serif text-slate-900 mb-2">Certificate of Achievement</h3>
                                <p className="text-slate-500 mb-8">This certifies that</p>

                                <h2 className="text-3xl font-bold text-indigo-900 mb-4">{selectedCert.full_name}</h2>

                                <p className="text-slate-500 mb-2">Has successfully completed</p>
                                <h4 className="text-xl font-bold text-slate-800 mb-8">{selectedCert.course_title}</h4>

                                <div className="flex justify-center gap-8 text-sm text-slate-600">
                                    <div>
                                        <p className="uppercase tracking-widest text-[10px] font-bold text-slate-400">Date Issued</p>
                                        <p className="font-bold">{new Date(selectedCert.issued_date).toLocaleDateString()}</p>
                                    </div>
                                    <div>
                                        <p className="uppercase tracking-widest text-[10px] font-bold text-slate-400">Certificate No</p>
                                        <p className="font-mono font-bold">{selectedCert.certificate_number}</p>
                                    </div>
                                </div>
                            </div>

                            {/* info grid */}
                            <div className="grid grid-cols-2 gap-4 text-xs">
                                <div className="p-4 bg-slate-50 rounded-xl">
                                    <p className="uppercase tracking-widest text-[10px] font-black text-slate-400 mb-1">Student Email</p>
                                    <p className="font-bold text-slate-700">{selectedCert.profiles?.email || 'N/A'}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-xl">
                                    <p className="uppercase tracking-widest text-[10px] font-black text-slate-400 mb-1">Status</p>
                                    {getStatusBadge(selectedCert.is_revoked)}
                                </div>
                                <div className="col-span-2 p-4 bg-slate-50 rounded-xl flex justify-between items-center">
                                    <div>
                                        <p className="uppercase tracking-widest text-[10px] font-black text-slate-400 mb-1">Verification URL</p>
                                        <p className="font-mono text-indigo-600 font-medium truncate max-w-xs">{selectedCert.verification_url}</p>
                                    </div>
                                    <Button size="sm" variant="outline" onClick={() => window.open(selectedCert.verification_url, '_blank')}>
                                        Visit URL
                                    </Button>
                                </div>
                            </div>

                            <DialogFooter className="gap-2 sm:gap-0">
                                <Button variant="outline" onClick={() => setViewModalOpen(false)}>Close</Button>
                                {selectedCert.is_revoked ? (
                                    <Button onClick={() => { setViewModalOpen(false); openRestoreModal(selectedCert); }} className="bg-emerald-600 hover:bg-emerald-700">
                                        Restore Certificate
                                    </Button>
                                ) : (
                                    <Button onClick={() => { setViewModalOpen(false); openRevokeModal(selectedCert); }} variant="destructive">
                                        Revoke Certificate
                                    </Button>
                                )}
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Revoke Modal */}
            <Dialog open={revokeModalOpen} onOpenChange={setRevokeModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-rose-600">
                            <AlertTriangle className="w-5 h-5" />
                            Revoke Certificate?
                        </DialogTitle>
                        <DialogDescription>
                            This action will invalidate the certificate and notify the student.
                        </DialogDescription>
                    </DialogHeader>

                    {selectedCert && (
                        <div className="space-y-4 pt-4">
                            <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800">
                                <p className="font-bold mb-2">WARNING: This action will:</p>
                                <ul className="list-disc pl-4 space-y-1">
                                    <li>Mark certificate {selectedCert.certificate_number} as REVOKED</li>
                                    <li>Make it invalid for verification</li>
                                    <li>Send an email notification to the student</li>
                                    <li>Log this action in the permanent audit trail</li>
                                </ul>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="revokeReason">Reason for Revocation <span className="text-rose-500">*</span></Label>
                                <Input
                                    id="revokeReason"
                                    placeholder="e.g. Plagiarism detected in final assessment"
                                    value={actionReason}
                                    onChange={(e) => setActionReason(e.target.value)}
                                    className="border-slate-300"
                                />
                                <p className="text-[10px] text-slate-500">This reason will be logged and visible to other admins.</p>
                            </div>

                            <DialogFooter>
                                <Button variant="outline" onClick={() => setRevokeModalOpen(false)} disabled={actionLoading}>Cancel</Button>
                                <Button variant="destructive" onClick={confirmRevoke} disabled={!actionReason || actionLoading}>
                                    {actionLoading ? 'Revoking...' : 'Revoke Certificate'}
                                </Button>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Restore Modal */}
            <Dialog open={restoreModalOpen} onOpenChange={setRestoreModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-emerald-600">
                            <CheckCircle2 className="w-5 h-5" />
                            Restore Certificate?
                        </DialogTitle>
                        <DialogDescription>
                            This will make the certificate valid again.
                        </DialogDescription>
                    </DialogHeader>

                    {selectedCert && (
                        <div className="space-y-4 pt-4">
                            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-800">
                                <p className="font-bold mb-2">Restoring Certificate {selectedCert.certificate_number}:</p>
                                <p>The student will be notified that their certificate has been reinstated. This action will be logged.</p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="restoreReason">Reason for Restoration <span className="text-rose-500">*</span></Label>
                                <Input
                                    id="restoreReason"
                                    placeholder="e.g. Investigation cleared student of misconduct"
                                    value={actionReason}
                                    onChange={(e) => setActionReason(e.target.value)}
                                    className="border-slate-300"
                                />
                            </div>

                            <DialogFooter>
                                <Button variant="outline" onClick={() => setRestoreModalOpen(false)} disabled={actionLoading}>Cancel</Button>
                                <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={confirmRestore} disabled={!actionReason || actionLoading}>
                                    {actionLoading ? 'Restoring...' : 'Restore Certificate'}
                                </Button>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Success Modal */}
            <Dialog open={successModalOpen} onOpenChange={setSuccessModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-emerald-600">
                            <CheckCircle2 className="w-5 h-5" />
                            {successMessage}
                        </DialogTitle>
                    </DialogHeader>

                    {successDetails && (
                        <div className="space-y-4 py-4">
                            <p className="text-slate-600 text-sm">Certificate <strong>{successDetails.certNumber}</strong> for <strong>{successDetails.student}</strong> has been successfully {successDetails.action.toLowerCase()}.</p>

                            <div className="bg-slate-50 p-4 rounded-xl space-y-2">
                                <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
                                    <CheckCircle2 className="w-4 h-4" />
                                    Status Updated
                                </div>
                                <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
                                    <CheckCircle2 className="w-4 h-4" />
                                    Student Notified
                                </div>
                                <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
                                    <CheckCircle2 className="w-4 h-4" />
                                    Audit Log Updated
                                </div>
                            </div>

                            <DialogFooter>
                                <Button onClick={() => setSuccessModalOpen(false)}>Close</Button>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
