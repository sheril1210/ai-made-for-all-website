'use client';

// Prevent static generation - requires user authentication
export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import Link from 'next/link';
import { Shield, Info, Calendar, Mail, User, Users, Clock, CheckCircle, XCircle, ArrowRight, ExternalLink, Download, Settings, Home, LogIn, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { ConfirmationModal } from '@/components/parent/ConfirmationModal';

interface LinkedChild {
    linkId: string;
    childId: string;
    childName: string;
    childEmail: string;
    age: number;
    ageGroup: string;
    relationship: string;
    status: 'pending' | 'active' | 'rejected';
    linkedAt: string | null;
    createdAt: string;
    invitationUrl?: string;
}

export default function ParentDashboard() {
    // Link existing account state
    const [existingEmail, setExistingEmail] = useState('');
    const [linkingExisting, setLinkingExisting] = useState(false);

    // Create new account state
    const [fullName, setFullName] = useState('');
    const [dobMonth, setDobMonth] = useState('');
    const [dobDay, setDobDay] = useState('');
    const [dobYear, setDobYear] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [creatingNew, setCreatingNew] = useState(false);

    // Linked children state
    const [linkedChildren, setLinkedChildren] = useState<LinkedChild[]>([]);
    const [loadingChildren, setLoadingChildren] = useState(true);

    // Modal state
    const [modalOpen, setModalOpen] = useState(false);
    const [modalType, setModalType] = useState<'link-request' | 'account-created'>('link-request');
    const [modalData, setModalData] = useState<any>({});

    // Error state
    const [error, setError] = useState<string | null>(null);

    // Load linked children on mount
    useEffect(() => {
        loadLinkedChildren();
    }, []);

    async function loadLinkedChildren() {
        try {
            const response = await fetch('/api/parent-child-link/list');
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to load linked children');
            }

            setLinkedChildren(data.linkedChildren || []);
        } catch (err: any) {
            console.error('Error loading linked children:', err);
        } finally {
            setLoadingChildren(false);
        }
    }

    async function handleLinkExisting(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setLinkingExisting(true);

        try {
            const response = await fetch('/api/parent-child-link/request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    childEmail: existingEmail,
                    relationship: 'parent',
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to send link request');
            }

            // Show success modal
            setModalType('link-request');
            setModalData({
                childName: data.childName,
                childEmail: existingEmail,
                linkId: data.linkId,
            });
            setModalOpen(true);

            // Reset form and reload children
            setExistingEmail('');
            await loadLinkedChildren();
        } catch (err: any) {
            setError(err.message || 'Failed to send link request');
        } finally {
            setLinkingExisting(false);
        }
    }

    async function handleResendRequest(child: LinkedChild) {
        setError(null);
        try {
            const response = await fetch('/api/parent-child-link/request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    childEmail: child.childEmail,
                    relationship: child.relationship || 'parent',
                }),
            });

            let data: any;
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                data = await response.json();
            } else {
                // If not JSON, get text and throw generic error if not ok
                const text = await response.text();
                if (!response.ok) {
                    throw new Error(text || 'Server returned an error');
                }
                data = { success: true }; // Fallback
            }

            if (!response.ok) {
                throw new Error(data.error || 'Failed to resend link request');
            }

            // Show success modal
            setModalType('link-request');
            setModalData({
                childName: child.childName,
                childEmail: child.childEmail,
                linkId: data.linkId || child.linkId,
            });
            setModalOpen(true);

            await loadLinkedChildren();
        } catch (err: any) {
            console.error('Error resending request:', err);
            setError(err.message || 'Failed to resend link request');
        }
    }

    async function handleCreateNew(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setCreatingNew(true);

        try {
            // Validate date of birth
            if (!dobMonth || !dobDay || !dobYear) {
                throw new Error('Please enter a valid date of birth');
            }

            const dateOfBirth = `${dobYear}-${dobMonth.padStart(2, '0')}-${dobDay.padStart(2, '0')}`;

            const response = await fetch('/api/parent-child-link/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fullName,
                    dateOfBirth,
                    email: newEmail || undefined,
                    relationship: 'parent',
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to create child account');
            }

            // Show success modal
            setModalType('account-created');
            setModalData({
                childName: data.child.fullName,
                childAge: data.child.age,
                isUnder13: data.consentAutoGranted,
            });
            setModalOpen(true);

            // Reset form and reload children
            setFullName('');
            setDobMonth('');
            setDobDay('');
            setDobYear('');
            setNewEmail('');
            await loadLinkedChildren();
        } catch (err: any) {
            setError(err.message || 'Failed to create child account');
        } finally {
            setCreatingNew(false);
        }
    }

    function formatDate(dateString: string | null) {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    }

    return (
        <div className="min-h-screen bg-[#F8FAFF]">
            <Navbar />

            <div className="max-w-5xl mx-auto py-12 px-6">
                {/* Header Welcome Card */}
                <div className="mb-12">
                    <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">
                        {linkedChildren.length > 0 ? 'Family Dashboard' : "Link Your Child's Account"}
                    </h1>
                    <p className="text-lg text-slate-500 font-medium">
                        {linkedChildren.length > 0
                            ? "View your children's progress and support their AI education journey."
                            : "Monitor your child's learning progress and support their AI education journey."}
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-8 bg-rose-50 border border-rose-100 rounded-2xl p-5 flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
                        <XCircle className="w-6 h-6 text-rose-500 shrink-0" />
                        <p className="text-rose-700 text-sm font-bold">{error}</p>
                    </div>
                )}

                {/* Section 1: Currently Linked Children (Priority) */}
                <div className="mb-16">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Your Children</h2>
                        {!loadingChildren && linkedChildren.length > 0 && (
                            <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
                                <span className="text-slate-500 font-bold text-sm">Total: {linkedChildren.length}</span>
                            </div>
                        )}
                    </div>

                    {loadingChildren ? (
                        <div className="bg-white rounded-[2.5rem] p-20 text-center shadow-xl shadow-slate-200/50 border-none">
                            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
                            <p className="text-slate-500 font-bold text-xl">Loading your family network...</p>
                        </div>
                    ) : linkedChildren.length === 0 ? (
                        <div className="bg-white rounded-[2.5rem] p-20 text-center shadow-xl shadow-slate-200/50 border-none mb-12">
                            <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                <Users className="w-10 h-10 text-slate-300" />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900 mb-2">No children linked yet</h3>
                            <p className="text-slate-500 font-medium max-w-sm mx-auto">
                                Link a child's account below to start monitoring their progress.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6">
                            {linkedChildren.map((child) => (
                                <Card key={child.linkId} className="border-none shadow-lg shadow-slate-200/50 rounded-[2rem] overflow-hidden hover:shadow-xl transition-all group">
                                    <CardContent className="p-0">
                                        <div className="flex flex-col md:flex-row items-stretch">
                                            {/* Left Section: Child Info */}
                                            <div className="p-8 flex-1 flex items-start gap-6 bg-white">
                                                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-blue-200 shrink-0">
                                                    {child.childName.charAt(0)}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <h3 className="text-2xl font-black text-slate-900">{child.childName}</h3>
                                                        <span
                                                            className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${child.status === 'active'
                                                                ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                                                : child.status === 'pending'
                                                                    ? 'bg-amber-100 text-amber-700 border border-amber-200'
                                                                    : 'bg-rose-100 text-rose-700 border border-rose-200'
                                                                }`}
                                                        >
                                                            {child.status}
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-wrap gap-6 text-slate-500 font-bold text-sm">
                                                        <span className="flex items-center gap-2">
                                                            <User className="w-4 h-4 text-blue-500" />
                                                            Age {child.age} ({child.ageGroup})
                                                        </span>
                                                        <span className="flex items-center gap-2">
                                                            <Mail className="w-4 h-4 text-rose-500" />
                                                            {child.childEmail}
                                                        </span>
                                                        <span className="flex items-center gap-2">
                                                            <Calendar className="w-4 h-4 text-emerald-500" />
                                                            {child.status === 'active' ? 'Linked on' : 'Request sent'}: {formatDate(child.linkedAt || child.createdAt)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Right Section: Actions */}
                                            <div className="bg-slate-50/50 p-8 border-t md:border-t-0 md:border-l border-slate-100 flex items-center gap-3 shrink-0">
                                                {child.status === 'active' ? (
                                                    <>
                                                        <Button
                                                            className="rounded-xl font-bold bg-white text-slate-900 border-2 border-slate-200 hover:bg-slate-100 h-12 px-6"
                                                            onClick={() => window.location.href = `/dashboard/parent/child/${child.childId}`}
                                                        >
                                                            <ExternalLink className="w-4 h-4 mr-2" />
                                                            View Progress
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            className="rounded-xl font-bold bg-white text-slate-900 border-2 border-slate-200 hover:bg-slate-100 h-12 w-12 p-0"
                                                            title="Download certificates"
                                                            onClick={() => window.location.href = `/parent/children/${child.childId}/certificates`}
                                                        >
                                                            <Download className="w-5 h-5" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            className="rounded-xl font-bold text-slate-400 hover:text-slate-600 h-12 w-12 p-0"
                                                        >
                                                            <Settings className="w-5 h-5" />
                                                        </Button>
                                                    </>
                                                ) : child.status === 'pending' ? (
                                                    <>
                                                        <Button
                                                            className="rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 h-12 px-6 shadow-lg shadow-blue-100"
                                                            onClick={() => handleResendRequest(child)}
                                                        >
                                                            Resend Request
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            className="rounded-xl font-bold text-rose-500 hover:bg-rose-50 h-12 px-6"
                                                        >
                                                            Cancel
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <Button
                                                        variant="outline"
                                                        className="rounded-xl font-bold text-slate-400 border-2 border-slate-200 h-12 px-6"
                                                    >
                                                        Delete Record
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                {/* Section 2: Link New Child (Secondary) */}
                <div className="mt-20">
                    <h2 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">
                        {linkedChildren.length > 0 ? "Link Another Child" : "Get Started"}
                    </h2>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                        {/* Option 1: Link Existing Account */}
                        <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white hover:shadow-2xl hover:shadow-blue-200/20 transition-all">
                            <CardContent className="p-10">
                                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
                                    <Mail className="w-7 h-7 text-blue-600" />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900 mb-2">Link Existing Account</h2>
                                <p className="text-slate-500 mb-8 font-medium">If your child already has an account on the platform.</p>

                                <form onSubmit={handleLinkExisting} className="space-y-6">
                                    <div>
                                        <Label htmlFor="existingEmail" className="text-slate-800 font-bold text-sm ml-1 mb-2 block">
                                            Child's Email Address
                                        </Label>
                                        <Input
                                            id="existingEmail"
                                            type="email"
                                            value={existingEmail}
                                            onChange={(e) => setExistingEmail(e.target.value)}
                                            placeholder="child@example.com"
                                            required
                                            disabled={linkingExisting}
                                            className="py-6 px-6 bg-slate-50/50 border-slate-200 rounded-2xl text-lg font-semibold focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all"
                                        />
                                    </div>

                                    <div className="flex items-start gap-3 p-5 bg-blue-50/50 rounded-3xl border border-blue-100">
                                        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                                        <p className="text-sm text-blue-800 font-semibold leading-relaxed">
                                            We'll send your child a link request. They must accept before you can view their progress.
                                        </p>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={linkingExisting || !existingEmail}
                                        className="w-full py-7 text-lg font-bold rounded-2xl bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all hover:-translate-y-1 active:scale-95 group"
                                    >
                                        {linkingExisting ? 'Sending Request...' : 'Send Link Request'}
                                        {!linkingExisting && <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        {/* Option 2: Create New Account */}
                        <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white hover:shadow-2xl hover:shadow-emerald-200/20 transition-all">
                            <CardContent className="p-10">
                                <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6">
                                    <User className="w-7 h-7 text-emerald-600" />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900 mb-2">Create New Account</h2>
                                <p className="text-slate-500 mb-8 font-medium">If your child doesn't have an account yet.</p>

                                <form onSubmit={handleCreateNew} className="space-y-6">
                                    <div>
                                        <Label htmlFor="fullName" className="text-slate-800 font-bold text-sm ml-1 mb-2 block">
                                            Child's Full Name *
                                        </Label>
                                        <Input
                                            id="fullName"
                                            type="text"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            placeholder="Enter child's full name"
                                            required
                                            disabled={creatingNew}
                                            className="py-6 px-6 bg-slate-50/50 border-slate-200 rounded-2xl text-lg font-semibold focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <Label className="text-slate-800 font-bold text-sm ml-1 mb-2 block">
                                                Date of Birth *
                                            </Label>
                                            <div className="grid grid-cols-3 gap-2">
                                                <Input
                                                    type="number"
                                                    value={dobMonth}
                                                    onChange={(e) => setDobMonth(e.target.value)}
                                                    placeholder="MM"
                                                    min="1"
                                                    max="12"
                                                    required
                                                    disabled={creatingNew}
                                                    className="py-6 px-2 bg-slate-50/50 border-slate-200 rounded-2xl text-lg font-semibold text-center focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all"
                                                />
                                                <Input
                                                    type="number"
                                                    value={dobDay}
                                                    onChange={(e) => setDobDay(e.target.value)}
                                                    placeholder="DD"
                                                    min="1"
                                                    max="31"
                                                    required
                                                    disabled={creatingNew}
                                                    className="py-6 px-2 bg-slate-50/50 border-slate-200 rounded-2xl text-lg font-semibold text-center focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all"
                                                />
                                                <Input
                                                    type="number"
                                                    value={dobYear}
                                                    onChange={(e) => setDobYear(e.target.value)}
                                                    placeholder="YYYY"
                                                    min="2003"
                                                    max="2015"
                                                    required
                                                    disabled={creatingNew}
                                                    className="py-6 px-2 bg-slate-50/50 border-slate-200 rounded-2xl text-lg font-semibold text-center focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <Label htmlFor="newEmail" className="text-slate-800 font-bold text-sm ml-1 mb-2 block">
                                                Child's Email (Optional)
                                            </Label>
                                            <Input
                                                id="newEmail"
                                                type="email"
                                                value={newEmail}
                                                onChange={(e) => setNewEmail(e.target.value)}
                                                placeholder="child@example.com (optional)"
                                                disabled={creatingNew}
                                                className="py-6 px-6 bg-slate-50/50 border-slate-200 rounded-2xl text-lg font-semibold focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3 p-5 bg-emerald-50/50 rounded-3xl border border-emerald-100">
                                        <Shield className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                                        <p className="text-sm text-emerald-800 font-semibold leading-relaxed">
                                            Account will be created immediately. COPPA parental consent is automatically granted for children under 13.
                                        </p>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={creatingNew || !fullName || !dobMonth || !dobDay || !dobYear}
                                        className="w-full py-7 text-lg font-bold rounded-2xl bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all hover:-translate-y-1 active:scale-95"
                                    >
                                        {creatingNew ? 'Creating Account...' : 'Create & Link Account'}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* Confirmation Modal */}
            <ConfirmationModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                type={modalType}
                {...modalData}
            />
        </div>
    );
}
