'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
    CheckCircle2,
    XCircle,
    Flag,
    MessageSquare,
    Search,
    ChevronRight,
    User,
    BookOpen,
    Calendar,
    AlertCircle,
    Loader2,
    MoreVertical,
    Check,
    ShieldCheck,
    Trash2,
    Clock,
    ExternalLink
} from 'lucide-react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

type ModerationItem = {
    id: string;
    type: 'question' | 'reply';
    title?: string;
    body: string;
    status: string;
    created_at: string;
    user: {
        id: string;
        username: string | null;
    };
    course: {
        id: string;
        title: string;
    };
    question_title?: string;
    flag_count?: number;
    flag_reasons?: string[];
};

export default function QAModerationPage() {
    const searchParams = useSearchParams();
    const router = useRouter();

    // State
    const [activeTab, setActiveTab] = useState('pending');
    const [items, setItems] = useState<ModerationItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedItems, setSelectedItems] = useState<string[]>([]);

    // Modal states
    const [viewItem, setViewItem] = useState<ModerationItem | null>(null);
    const [viewReplies, setViewReplies] = useState<any[]>([]);
    const [isLoadingReplies, setIsLoadingReplies] = useState(false);
    const [rejectItem, setRejectItem] = useState<ModerationItem | null>(null);
    const [rejectReason, setRejectReason] = useState('');
    const [rejectDetails, setRejectDetails] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchQueue = useCallback(async () => {
        setIsLoading(true);
        try {
            const type = activeTab === 'pending' ? 'pending' :
                activeTab === 'flagged' ? 'flagged' :
                    activeTab === 'approved' ? 'approved' :
                        activeTab === 'rejected' ? 'rejected' : 'log';

            const params = new URLSearchParams({ type });
            const response = await fetch(`/api/qa/moderation?${params.toString()}`);
            const result = await response.json();

            if (result.error) {
                toast.error('Error', { description: result.error });
            } else {
                setItems(result.data || []);
            }
        } catch (error) {
            console.error('Failed to fetch moderation queue:', error);
            toast.error('Connection Error', { description: 'Failed to connect to the server.' });
        } finally {
            setIsLoading(false);
            setSelectedItems([]);
        }
    }, [activeTab]);

    useEffect(() => {
        fetchQueue();
    }, [fetchQueue]);

    useEffect(() => {
        const fetchItemDetails = async () => {
            if (viewItem && viewItem.type === 'question') {
                setIsLoadingReplies(true);
                try {
                    const response = await fetch(`/api/qa/moderation?type=question_detail&questionId=${viewItem.id}`);
                    const result = await response.json();
                    if (result.replies) {
                        setViewReplies(result.replies);
                    }
                } catch (error) {
                    console.error('Failed to fetch replies:', error);
                } finally {
                    setIsLoadingReplies(false);
                }
            } else {
                setViewReplies([]);
            }
        };

        fetchItemDetails();
    }, [viewItem]);

    // Actions
    const handleApprove = async (id: string, type: 'question' | 'reply') => {
        setIsSubmitting(true);
        try {
            const response = await fetch('/api/qa/moderation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contentType: type, contentId: id, action: 'approve' }),
            });

            if (response.ok) {
                toast.success('Approved', { description: 'Content successfully approved.' });
                setItems(prev => prev.filter(item => item.id !== id));
                if (viewItem?.id === id) setViewItem(null);
            } else {
                const err = await response.json();
                toast.error('Error', { description: err.error });
            }
        } catch (error) {
            toast.error('Error', { description: 'Failed to approve content.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReject = async () => {
        if (!rejectItem || !rejectReason) return;
        setIsSubmitting(true);
        try {
            const response = await fetch('/api/qa/moderation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contentType: rejectItem.type,
                    contentId: rejectItem.id,
                    action: 'reject',
                    reason: `${rejectReason}: ${rejectDetails}`.trim(),
                }),
            });

            if (response.ok) {
                toast.success('Rejected', { description: 'Content successfully rejected.' });
                if (rejectItem) {
                    setItems(prev => prev.filter(item => item.id !== rejectItem.id));
                    if (viewItem?.id === rejectItem.id) {
                        setViewItem(null);
                        setViewReplies([]);
                    }
                    setRejectItem(null);
                }
                setRejectReason('');
                setRejectDetails('');
            } else {
                const err = await response.json();
                toast.error('Error', { description: err.error });
            }
        } catch (error) {
            toast.error('Error', { description: 'Failed to reject content.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleBulkApprove = async () => {
        if (selectedItems.length === 0) return;
        setIsSubmitting(true);
        try {
            // Group by type (API currently handles one type at a time for bulk)
            const questions = items.filter(i => selectedItems.includes(i.id) && i.type === 'question').map(i => i.id);
            const replies = items.filter(i => selectedItems.includes(i.id) && i.type === 'reply').map(i => i.id);

            if (questions.length > 0) {
                await fetch('/api/qa/moderation', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ contentType: 'question', contentIds: questions, action: 'approve' }),
                });
            }
            if (replies.length > 0) {
                await fetch('/api/qa/moderation', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ contentType: 'reply', contentIds: replies, action: 'approve' }),
                });
            }

            toast.success('Bulk Approved', { description: `${selectedItems.length} items approved.` });
            setItems(prev => prev.filter(item => !selectedItems.includes(item.id)));
            setSelectedItems([]);
        } catch (error) {
            toast.error('Error', { description: 'Bulk action failed.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDismissFlags = async (id: string, type: 'question' | 'reply') => {
        setIsSubmitting(true);
        try {
            const response = await fetch('/api/qa/moderation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contentType: type, contentId: id, action: 'dismiss_flags' }),
            });

            if (response.ok) {
                toast.success('Flags Dismissed', { description: 'Content remains approved.' });
                setItems(prev => prev.filter(item => item.id !== id));
            } else {
                const err = await response.json();
                toast.error('Error', { description: err.error });
            }
        } catch (error) {
            toast.error('Error', { description: 'Failed to dismiss flags.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredItems = useMemo(() => {
        return items.filter(item =>
            item.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (item.title && item.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (item.user.username && item.user.username.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }, [items, searchQuery]);

    const toggleSelectAll = () => {
        if (selectedItems.length === filteredItems.length) {
            setSelectedItems([]);
        } else {
            setSelectedItems(filteredItems.map(i => i.id));
        }
    };

    const toggleSelectItem = (id: string) => {
        setSelectedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    return (
        <div className="container mx-auto py-6 px-4 max-w-6xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-3">
                        <ShieldCheck className="h-8 w-8 text-indigo-600" />
                        Q&A Moderation Dashboard
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">
                        Ensure community safety and quality across all courses.
                    </p>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full md:w-auto h-auto grid grid-cols-2 md:grid-cols-4 gap-1">
                    <TabsTrigger value="pending" className="rounded-lg py-2 px-6">
                        Pending Approval
                        {items.length > 0 && activeTab === 'pending' && (
                            <Badge className="ml-2 bg-indigo-600 border-none">{items.length}</Badge>
                        )}
                    </TabsTrigger>
                    <TabsTrigger value="flagged" className="rounded-lg py-2 px-6">
                        Flagged Content
                        {items.length > 0 && activeTab === 'flagged' && (
                            <Badge className="ml-2 bg-red-600 border-none">{items.length}</Badge>
                        )}
                    </TabsTrigger>
                    <TabsTrigger value="approved" className="rounded-lg py-2 px-6">All Approved</TabsTrigger>
                    <TabsTrigger value="rejected" className="rounded-lg py-2 px-6">Rejected</TabsTrigger>
                </TabsList>

                <div className="flex flex-col md:flex-row items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Search by title, content, or student name..."
                            className="pl-10 h-10 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {(activeTab === 'pending' || activeTab === 'flagged') && filteredItems.length > 0 && (
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleBulkApprove}
                                className="flex-1 md:flex-none border-green-200 text-green-700 hover:bg-green-50 hover:text-green-800"
                                disabled={selectedItems.length === 0}
                            >
                                Approve Selected ({selectedItems.length})
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    if (selectedItems.length > 0) {
                                        const firstItem = items.find(i => i.id === selectedItems[0]);
                                        if (firstItem) {
                                            setRejectItem({ ...firstItem, body: 'Bulk rejection' });
                                        }
                                    }
                                }}
                                className="flex-1 md:flex-none border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                                disabled={selectedItems.length === 0}
                            >
                                Reject Selected
                            </Button>
                        </div>
                    )}
                </div>

                <TabsContent value={activeTab} className="mt-0">
                    {isLoading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map(i => (
                                <Skeleton key={i} className="h-48 w-full rounded-2xl" />
                            ))}
                        </div>
                    ) : filteredItems.length === 0 ? (
                        <Card className="border-dashed border-2 bg-transparent text-center py-20 rounded-3xl">
                            <div className="flex flex-col items-center gap-4">
                                <div className="h-16 w-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                                    <MessageSquare className="h-8 w-8 text-slate-400" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">No content here</h3>
                                    <p className="text-slate-500 max-w-xs mx-auto mt-1">
                                        Everything is reviewed! All caught up for now.
                                    </p>
                                </div>
                            </div>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 gap-4">
                            {activeTab === 'pending' || activeTab === 'flagged' ? (
                                <div className="flex items-center gap-2 px-4 py-2 text-sm text-slate-500 font-medium">
                                    <Checkbox checked={selectedItems.length === filteredItems.length} onCheckedChange={toggleSelectAll} />
                                    <span>Select All Items</span>
                                </div>
                            ) : null}

                            {filteredItems.map((item) => (
                                <Card key={item.id} className={`overflow-hidden border-slate-200 dark:border-slate-800 rounded-2xl transition-all hover:shadow-md ${selectedItems.includes(item.id) ? 'ring-2 ring-indigo-500 border-indigo-500' : ''}`}>
                                    <div className="flex flex-col sm:flex-row">
                                        {(activeTab === 'pending' || activeTab === 'flagged') && (
                                            <div className="bg-slate-50 dark:bg-slate-900/50 p-4 sm:border-r border-slate-200 dark:border-slate-800 flex items-start justify-center">
                                                <Checkbox checked={selectedItems.includes(item.id)} onCheckedChange={() => toggleSelectItem(item.id)} />
                                            </div>
                                        )}

                                        <div className="flex-1 p-5 space-y-4">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <Badge variant={item.type === 'question' ? 'default' : 'secondary'} className={`uppercase text-[10px] tracking-wider font-extrabold ${item.type === 'question' ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400' : 'bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                                                        {item.type}
                                                    </Badge>
                                                    {activeTab === 'flagged' && (
                                                        <Badge variant="destructive" className="animate-pulse">
                                                            <Flag className="h-3 w-3 mr-1" />
                                                            {item.flag_count} Flags
                                                        </Badge>
                                                    )}
                                                    <div className="flex items-center text-xs text-slate-400 dark:text-slate-500">
                                                        <Clock className="h-3 w-3 mr-1" />
                                                        {formatDistanceToNow(new Date(item.created_at))} ago
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-400">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] border border-slate-200 dark:border-slate-700">
                                                            <User className="h-3 w-3" />
                                                        </span>
                                                        {item.user.username}
                                                    </div>
                                                    <Separator orientation="vertical" className="h-4" />
                                                    <div className="flex items-center gap-1.5">
                                                        <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                                                        <span className="truncate max-w-[150px]">{item.course.title}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                {item.type === 'reply' && item.question_title && (
                                                    <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1">
                                                        Reply to: <span className="text-slate-600 dark:text-slate-300 normal-case italic">"{item.question_title}"</span>
                                                    </div>
                                                )}
                                                {item.title && <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{item.title}</h3>}
                                                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed line-clamp-3">
                                                    {item.body}
                                                </p>
                                            </div>

                                            {activeTab === 'flagged' && item.flag_reasons && (
                                                <div className="bg-red-50 dark:bg-red-900/10 p-3 rounded-lg border border-red-100 dark:border-red-900/30">
                                                    <span className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-tight block mb-1">Flag Reasons</span>
                                                    <div className="flex flex-wrap gap-2">
                                                        {item.flag_reasons.map(reason => (
                                                            <Badge key={reason} variant="outline" className="bg-white/50 border-red-200 text-red-600 capitalize text-[10px]">
                                                                {reason}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                                                <div className="flex gap-2">
                                                    {activeTab === 'pending' && (
                                                        <>
                                                            <Button size="sm" variant="outline" className="rounded-xl" onClick={() => setViewItem(item)}>
                                                                View Full
                                                            </Button>
                                                            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white rounded-xl" onClick={() => handleApprove(item.id, item.type)}>
                                                                Approve
                                                            </Button>
                                                            <Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50 rounded-xl" onClick={() => setRejectItem(item)}>
                                                                Reject
                                                            </Button>
                                                        </>
                                                    )}
                                                    {activeTab === 'flagged' && (
                                                        <>
                                                            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl" onClick={() => handleDismissFlags(item.id, item.type)}>
                                                                Approve (Dismiss Flags)
                                                            </Button>
                                                            <Button size="sm" variant="destructive" className="rounded-xl" onClick={() => setRejectItem(item)}>
                                                                Remove Content
                                                            </Button>
                                                        </>
                                                    )}
                                                    {(activeTab === 'approved' || activeTab === 'rejected') && (
                                                        <Badge variant={activeTab === 'approved' ? 'default' : 'destructive'} className="capitalize py-1 px-4 text-xs">
                                                            {activeTab === 'approved' ? <Check className="h-3 w-3 mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
                                                            {activeTab}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>
            </Tabs>

            {/* View Full Modal */}
            <Dialog open={!!viewItem} onOpenChange={(open) => {
                if (!open) {
                    setViewItem(null);
                    setViewReplies([]);
                }
            }}>
                <DialogContent className="max-w-2xl rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
                    {viewItem && (
                        <div className="flex flex-col max-h-[90vh]">
                            <DialogHeader className="p-6 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                                <div className="flex items-center gap-3 mb-2">
                                    <Badge variant={viewItem.type === 'question' ? 'default' : 'secondary'} className="uppercase text-[10px] font-bold">
                                        {viewItem.type}
                                    </Badge>
                                    <div className="text-xs text-slate-400">
                                        Posted {formatDistanceToNow(new Date(viewItem.created_at))} ago
                                    </div>
                                </div>
                                <DialogTitle className="text-2xl font-bold">{viewItem.title || 'Reviewing Content'}</DialogTitle>
                                <div className="flex items-center gap-4 mt-4 bg-white dark:bg-slate-800 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
                                    <div className="flex items-center gap-2">
                                        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                                            {viewItem.user.username?.[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold">{viewItem.user.username}</div>
                                            <div className="text-[10px] text-slate-400 font-medium uppercase">Student</div>
                                        </div>
                                    </div>
                                    <Separator orientation="vertical" className="h-8" />
                                    <div>
                                        <div className="text-xs text-slate-400 font-medium uppercase">Course</div>
                                        <div className="text-sm font-bold text-indigo-600">{viewItem.course.title}</div>
                                    </div>
                                </div>
                            </DialogHeader>

                            <div className="p-8 overflow-y-auto bg-white dark:bg-slate-950">
                                {viewItem.type === 'reply' && viewItem.question_title && (
                                    <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 italic text-slate-500 text-sm">
                                        Re: "{viewItem.question_title}"
                                    </div>
                                )}
                                <div className="prose prose-slate dark:prose-invert max-w-none">
                                    <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-300 text-lg leading-relaxed">
                                        {viewItem.body}
                                    </p>
                                </div>

                                {viewItem.type === 'question' && (
                                    <div className="mt-10 space-y-6">
                                        <div className="flex items-center gap-2">
                                            <MessageSquare className="h-5 w-5 text-indigo-500" />
                                            <h4 className="text-lg font-bold">Discussion ({viewReplies.length})</h4>
                                        </div>

                                        {isLoadingReplies ? (
                                            <div className="space-y-4">
                                                <Skeleton className="h-20 w-full rounded-2xl" />
                                                <Skeleton className="h-20 w-full rounded-2xl" />
                                            </div>
                                        ) : viewReplies.length === 0 ? (
                                            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-slate-500 text-sm">
                                                No replies yet.
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {viewReplies.map((reply) => (
                                                    <div key={reply.id} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-sm font-bold">{reply.user?.username || 'Unknown'}</span>
                                                                {reply.status === 'pending_moderation' && (
                                                                    <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-200 bg-amber-50">Pending</Badge>
                                                                )}
                                                            </div>
                                                            <span className="text-[10px] text-slate-400">
                                                                {formatDistanceToNow(new Date(reply.created_at))} ago
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap">
                                                            {reply.body}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <DialogFooter className="p-6 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex sm:justify-between items-center">
                                <Button variant="ghost" onClick={() => { setViewItem(null); setViewReplies([]); }} className="rounded-xl">Cancel</Button>
                                <div className="flex gap-3">
                                    <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 rounded-xl px-6" onClick={() => viewItem && setRejectItem(viewItem)}>Reject</Button>
                                    <Button className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-8" onClick={() => viewItem && handleApprove(viewItem.id, viewItem.type)}>Approve Content</Button>
                                </div>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Reject Modal */}
            <Dialog open={!!rejectItem} onOpenChange={(open) => !open && setRejectItem(null)}>
                <DialogContent className="sm:max-w-[450px] rounded-3xl shadow-2xl overflow-hidden p-0 border-none">
                    <DialogHeader className="p-6 bg-red-50 dark:bg-red-950/20 text-red-900 dark:text-red-400">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                                <XCircle className="h-6 w-6 text-red-600" />
                            </div>
                            <DialogTitle className="text-xl">Reject Content</DialogTitle>
                        </div>
                        <DialogDescription className="mt-2 text-red-700/70 dark:text-red-400/70">
                            Why are you rejecting this content? The student will be notified.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="p-6 space-y-5 bg-white dark:bg-slate-950">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Reason (required)</label>
                            <Select onValueChange={setRejectReason} value={rejectReason}>
                                <SelectTrigger className="rounded-xl h-11 border-slate-200 bg-slate-50">
                                    <SelectValue placeholder="Select a reason..." />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-slate-200 shadow-xl">
                                    <SelectItem value="Off-topic">Off-topic</SelectItem>
                                    <SelectItem value="Inappropriate language">Inappropriate language</SelectItem>
                                    <SelectItem value="Spam">Spam</SelectItem>
                                    <SelectItem value="Duplicate">Duplicate</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Additional Details (optional)</label>
                            <Textarea
                                placeholder="Provide context for the student..."
                                className="min-h-[120px] rounded-xl border-slate-200 bg-slate-50 resize-none focus:ring-red-500"
                                value={rejectDetails}
                                onChange={(e) => setRejectDetails(e.target.value)}
                            />
                        </div>
                    </div>

                    <DialogFooter className="p-5 bg-slate-50 dark:bg-slate-900 flex gap-3 sm:gap-0">
                        <Button variant="ghost" className="flex-1 sm:flex-none rounded-xl" onClick={() => setRejectItem(null)}>Cancel</Button>
                        <Button
                            className="flex-1 sm:flex-none bg-red-600 hover:bg-red-700 text-white rounded-xl px-8"
                            onClick={handleReject}
                            disabled={!rejectReason || isSubmitting}
                        >
                            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Rejection'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
