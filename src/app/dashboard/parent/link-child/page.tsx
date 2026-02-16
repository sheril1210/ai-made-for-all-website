'use client';

import { useState, useEffect } from 'react';
import { Shield, Info, Calendar, Mail, User, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { ConfirmationModal } from '@/components/parent/ConfirmationModal';

interface LinkedChild {
    linkId: string;
    childId: string;
    childName: string;
    age: number;
    ageGroup: string;
    relationship: string;
    status: 'pending' | 'active' | 'rejected';
    linkedAt: string | null;
    createdAt: string;
}

export default function LinkChildPage() {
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
                childEmail: existingEmail,
                linkId: data.linkId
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

    async function handleResendRequest(child: LinkedChild) {
        setModalType('link-request');
        setModalData({
            childEmail: 'the student', // We don't have the email in the list but we can just say "the student" or similar
            linkId: child.linkId
        });
        setModalOpen(true);
    }

    return (
        <div className="min-h-screen bg-[#F8FAFF] py-16 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-12 text-center">
                    <div className="inline-flex items-center gap-3 bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100 mb-8">
                        <Shield className="w-6 h-6 text-blue-600" />
                        <span className="font-black text-xl text-slate-900">AI MADE FOR ALL</span>
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">
                        Link Your Child's Account
                    </h1>
                    <p className="text-lg text-slate-500 font-medium max-w-2xl mx-auto">
                        Monitor your child's learning progress and support their AI education journey.
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-8 bg-rose-50 border border-rose-100 rounded-2xl p-5 flex items-center gap-4">
                        <XCircle className="w-6 h-6 text-rose-500 shrink-0" />
                        <p className="text-rose-700 text-sm font-bold">{error}</p>
                    </div>
                )}

                <p className="text-center text-slate-600 font-semibold mb-8">Choose how to link your child:</p>

                {/* Option 1: Link Existing Account */}
                <Card className="mb-8 border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden">
                    <CardContent className="p-10">
                        <h2 className="text-2xl font-bold text-slate-900 mb-4">Option 1: Link Existing Student Account</h2>
                        <p className="text-slate-600 mb-6">If your child already has an account on the platform</p>

                        <form onSubmit={handleLinkExisting} className="space-y-6">
                            <div>
                                <Label htmlFor="existingEmail" className="text-slate-800 font-bold text-base ml-1 mb-2 block">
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
                                <p className="text-sm text-blue-800 font-semibold">
                                    We'll send your child a link request. They must accept before you can view their progress.
                                </p>
                            </div>

                            <Button
                                type="submit"
                                disabled={linkingExisting || !existingEmail}
                                className="w-full py-6 text-lg font-bold rounded-2xl bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all hover:-translate-y-1 active:scale-95"
                            >
                                {linkingExisting ? 'Sending Request...' : 'Send Link Request'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Divider */}
                <div className="flex items-center gap-4 mb-8">
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-slate-400 font-bold text-sm">OR</span>
                    <div className="flex-1 h-px bg-slate-200" />
                </div>

                {/* Option 2: Create New Account */}
                <Card className="mb-12 border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden">
                    <CardContent className="p-10">
                        <h2 className="text-2xl font-bold text-slate-900 mb-4">Option 2: Create New Student Account for My Child</h2>
                        <p className="text-slate-600 mb-6">If your child doesn't have an account yet</p>

                        <form onSubmit={handleCreateNew} className="space-y-6">
                            <div>
                                <Label htmlFor="fullName" className="text-slate-800 font-bold text-base ml-1 mb-2 block">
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

                            <div>
                                <Label className="text-slate-800 font-bold text-base ml-1 mb-2 block">
                                    Date of Birth *
                                </Label>
                                <div className="grid grid-cols-3 gap-4">
                                    <Input
                                        type="number"
                                        value={dobMonth}
                                        onChange={(e) => setDobMonth(e.target.value)}
                                        placeholder="MM"
                                        min="1"
                                        max="12"
                                        required
                                        disabled={creatingNew}
                                        className="py-6 px-6 bg-slate-50/50 border-slate-200 rounded-2xl text-lg font-semibold text-center focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all"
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
                                        className="py-6 px-6 bg-slate-50/50 border-slate-200 rounded-2xl text-lg font-semibold text-center focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all"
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
                                        className="py-6 px-6 bg-slate-50/50 border-slate-200 rounded-2xl text-lg font-semibold text-center focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="newEmail" className="text-slate-800 font-bold text-base ml-1 mb-2 block">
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

                            <div className="flex items-start gap-3 p-5 bg-emerald-50/50 rounded-3xl border border-emerald-100">
                                <Info className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                                <p className="text-sm text-emerald-800 font-semibold">
                                    Account will be created immediately. If your child is under 13, parental consent is automatically granted.
                                </p>
                            </div>

                            <Button
                                type="submit"
                                disabled={creatingNew || !fullName || !dobMonth || !dobDay || !dobYear}
                                className="w-full py-6 text-lg font-bold rounded-2xl bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all hover:-translate-y-1 active:scale-95"
                            >
                                {creatingNew ? 'Creating Account...' : 'Create & Link Account'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Currently Linked Children */}
                <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden">
                    <CardContent className="p-10">
                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Currently Linked Children</h2>

                        {loadingChildren ? (
                            <div className="text-center py-12">
                                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                <p className="text-slate-500 font-medium">Loading linked children...</p>
                            </div>
                        ) : linkedChildren.length === 0 ? (
                            <div className="text-center py-12">
                                <p className="text-slate-500 font-medium">No linked children yet. Link a child account above to get started.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {linkedChildren.map((child) => (
                                    <div
                                        key={child.linkId}
                                        className="bg-slate-50 rounded-3xl p-6 border border-slate-100 hover:shadow-md transition-shadow"
                                    >
                                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-xl font-bold text-slate-900">{child.childName}</h3>
                                                    <span
                                                        className={`px-3 py-1 rounded-full text-xs font-bold ${child.status === 'active'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : child.status === 'pending'
                                                                ? 'bg-amber-100 text-amber-700'
                                                                : 'bg-rose-100 text-rose-700'
                                                            }`}
                                                    >
                                                        {child.status.charAt(0).toUpperCase() + child.status.slice(1)}
                                                    </span>
                                                </div>
                                                <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                                                    <span className="flex items-center gap-1.5">
                                                        <User className="w-4 h-4" />
                                                        Age {child.age}
                                                    </span>
                                                    <span className="flex items-center gap-1.5">
                                                        <Calendar className="w-4 h-4" />
                                                        {child.status === 'active' ? 'Linked' : 'Sent'}: {formatDate(child.linkedAt || child.createdAt)}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                {child.status === 'active' && (
                                                    <>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="rounded-xl font-semibold"
                                                            onClick={() => window.location.href = `/dashboard/parent/child/${child.childId}`}
                                                        >
                                                            View Progress
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="rounded-xl font-semibold"
                                                        >
                                                            Manage
                                                        </Button>
                                                    </>
                                                )}
                                                {child.status === 'pending' && (
                                                    <>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="rounded-xl font-semibold"
                                                            onClick={() => handleResendRequest(child)}
                                                        >
                                                            Resend Request
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="rounded-xl font-semibold text-rose-600 hover:text-rose-700"
                                                        >
                                                            Cancel
                                                        </Button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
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
