'use client';

import { CheckCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'link-request' | 'account-created';
    childEmail?: string;
    childName?: string;
    childAge?: number;
    isUnder13?: boolean;
    linkId?: string;
}

export function ConfirmationModal({
    isOpen,
    onClose,
    type,
    childEmail,
    childName,
    childAge,
    isUnder13,
    linkId,
}: ConfirmationModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <Card className="max-w-md w-full border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden">
                <CardContent className="p-12 text-center">
                    {type === 'link-request' ? (
                        <>
                            <div className="w-20 h-20 bg-emerald-100 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
                                <CheckCircle className="w-10 h-10 text-emerald-500" />
                            </div>
                            <h1 className="text-2xl font-black text-slate-900 mb-4">Link Request Sent</h1>
                            <p className="text-slate-600 font-medium mb-4">
                                We've sent an invitation to <strong>{childEmail}</strong>
                            </p>

                            {/* Invitation URL for testing/debugging */}
                            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6 text-left">
                                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Invitation URL (Testing Only):</p>
                                <code className="text-xs text-blue-600 break-all font-mono line-clamp-2">
                                    {typeof window !== 'undefined' ? window.location.origin : ''}/parent-child-link/accept?linkId={linkId || '...'}
                                </code>
                                <button
                                    onClick={() => {
                                        if (typeof window !== 'undefined') {
                                            navigator.clipboard.writeText(`${window.location.origin}/parent-child-link/accept?linkId=${linkId}`);
                                            alert('Link copied to clipboard!');
                                        }
                                    }}
                                    className="mt-2 text-xs font-bold text-blue-600 hover:underline"
                                >
                                    Copy Link
                                </button>
                            </div>

                            <p className="text-slate-500 text-sm mb-4">
                                Your child will receive an email with a link to accept your connection request.
                            </p>
                            <p className="text-slate-500 text-sm mb-8">
                                Once they accept, you'll be able to view their learning progress and certificates.
                            </p>
                            <Button
                                onClick={onClose}
                                className="w-full py-6 rounded-2xl bg-blue-600 hover:bg-blue-700 font-bold text-lg shadow-lg shadow-blue-200"
                            >
                                OK
                            </Button>
                        </>
                    ) : (
                        <>
                            <div className="w-24 h-24 bg-gradient-to-tr from-emerald-400 to-green-500 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-emerald-200 rotate-3">
                                <CheckCircle className="w-12 h-12 text-white" />
                            </div>
                            <h1 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">
                                Child Account Created & Linked
                            </h1>
                            <p className="text-slate-600 font-medium mb-6">
                                <strong>{childName}</strong>'s account has been successfully created and linked to your parent account.
                            </p>

                            <div className="bg-slate-50 rounded-3xl p-6 mb-6 text-left">
                                <p className="text-sm font-bold text-slate-500 mb-3">Account Details:</p>
                                <ul className="space-y-2 text-slate-700">
                                    <li className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                                        <span className="font-semibold">Name:</span> {childName}
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                                        <span className="font-semibold">Age:</span> {childAge} years old
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                                        <span className="font-semibold">Status:</span> Active
                                    </li>
                                </ul>
                            </div>

                            {isUnder13 && (
                                <div className="bg-blue-50/50 border border-blue-100 rounded-3xl p-6 mb-6">
                                    <p className="text-blue-800 text-sm font-bold flex items-center justify-center gap-2">
                                        <Sparkles className="w-4 h-4" />
                                        Since {childName} is under 13, COPPA parental consent has been automatically granted.
                                    </p>
                                </div>
                            )}

                            <div className="flex flex-col sm:flex-row gap-4">
                                <Button
                                    onClick={onClose}
                                    variant="outline"
                                    className="flex-1 py-6 px-6 rounded-2xl border-2 font-bold text-lg"
                                >
                                    Done
                                </Button>
                                <Button
                                    onClick={() => window.location.href = '/dashboard/parent'}
                                    className="flex-1 py-6 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-200 text-lg"
                                >
                                    View Dashboard
                                </Button>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
