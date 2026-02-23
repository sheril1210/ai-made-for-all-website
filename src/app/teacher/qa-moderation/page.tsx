'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    CheckCircle2,
    XCircle,
    Flag,
    MessageSquare,
    Filter,
    Search,
    ChevronRight,
    User,
    BookOpen,
    Calendar,
    AlertCircle,
    Loader2
} from 'lucide-react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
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
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/contexts/auth';

// ... (types omitted for brevity, but I'll keep them in the ReplacementContent if needed, actually I'll just target the part that changed)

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
        display_name?: string | null;
    };
    course: {
        id: string;
        title: string;
    };
    question_id?: string;
    question?: {
        id: string;
        title: string;
    };
};

export default function QAModerationPage() {
    const searchParams = useSearchParams();
    const initialCourseId = searchParams.get('courseId') || '';

    const [activeTab, setActiveTab] = useState('pending');
    const [items, setItems] = useState<ModerationItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterCourseId, setFilterCourseId] = useState(initialCourseId);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchQueue = useCallback(async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams({
                type: activeTab === 'pending' ? 'pending' :
                    activeTab === 'flagged' ? 'flagged' :
                        activeTab === 'approved' ? 'log' : 'log', // Use log for history
            });

            if (filterCourseId) params.append('courseId', filterCourseId);

            const response = await fetch(`/api/qa/moderation?${params.toString()}`);
            const result = await response.json();

            if (result.error) {
                toast.error('Error', {
                    description: result.error,
                });
            } else {
                // Filter by status if in 'log' mode
                let filteredData = result.data || [];
                if (activeTab === 'approved') {
                    filteredData = filteredData.filter((i: any) => i.status === 'approved');
                } else if (activeTab === 'rejected') {
                    filteredData = filteredData.filter((i: any) => i.status === 'rejected');
                }
                setItems(filteredData);
            }
        } catch (error) {
            console.error('Failed to fetch moderation queue:', error);
            toast.error('Error', {
                description: 'Failed to connect to the server.',
            });
        } finally {
            setIsLoading(false);
        }
    }, [activeTab, filterCourseId]);

    useEffect(() => {
        fetchQueue();
    }, [fetchQueue]);

    const handleModeration = async (id: string, type: 'question' | 'reply', status: 'approved' | 'rejected') => {
        try {
            const response = await fetch('/api/qa/moderation', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    [type === 'question' ? 'questionId' : 'replyId']: id,
                    status,
                }),
            });

            const result = await response.json();

            if (result.error) {
                toast.error('Error', {
                    description: result.error,
                });
            } else {
                toast.success('Success', {
                    description: `Content ${status} successfully.`,
                });

                // Immediately update local state to reflect change
                setItems(prev => prev.filter(item => item.id !== id));

                // Optional: Re-fetch to ensure sync (if needed, but filter is usually enough for UX)
                // fetchQueue(); 
            }
        } catch (error) {
            console.error('Moderation action failed:', error);
            toast.error('Error', {
                description: 'Failed to perform action.',
            });
        }
    };

    const filteredItems = items.filter(item =>
        item.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.title && item.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.user.username && item.user.username.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="container mx-auto py-8 px-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Q&A Moderation</h1>
                    <p className="text-muted-foreground mt-1">Review and manage student questions and replies.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-sm px-3 py-1">
                        Teacher View
                    </Badge>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Filter className="h-4 w-4" />
                                Filters
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Search</label>
                                <div className="relative">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search content or user..."
                                        className="pl-8"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Course ID</label>
                                <Input
                                    placeholder="Filter by Course ID..."
                                    value={filterCourseId}
                                    onChange={(e) => setFilterCourseId(e.target.value)}
                                />
                            </div>
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => {
                                    setFilterCourseId('');
                                    setSearchQuery('');
                                }}
                            >
                                Reset Filters
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <AlertCircle className="h-4 w-4" />
                                Guidelines
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground space-y-2">
                            <p>• Avoid approving spam or offensive content.</p>
                            <p>• Ensure replies are helpful and relevant.</p>
                            <p>• Flag content that violates community standards.</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-3">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-4 mb-8">
                            <TabsTrigger value="pending">Pending</TabsTrigger>
                            <TabsTrigger value="flagged">Flagged</TabsTrigger>
                            <TabsTrigger value="approved">Approved</TabsTrigger>
                            <TabsTrigger value="rejected">Rejected</TabsTrigger>
                        </TabsList>

                        <TabsContent value={activeTab} className="mt-0">
                            <Card>
                                <CardContent className="p-0">
                                    {isLoading ? (
                                        <div className="flex flex-col items-center justify-center py-12">
                                            <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                                            <p className="text-muted-foreground">Loading queue...</p>
                                        </div>
                                    ) : filteredItems.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                                            <div className="bg-muted p-4 rounded-full mb-4">
                                                <MessageSquare className="h-8 w-8 text-muted-foreground" />
                                            </div>
                                            <h3 className="text-lg font-semibold">No items to moderate</h3>
                                            <p className="text-muted-foreground max-w-xs mx-auto">
                                                {searchQuery || filterCourseId
                                                    ? "No items match your current filters."
                                                    : "Everything is caught up! New items will appear here for review."}
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead className="w-[40%]">Content</TableHead>
                                                        <TableHead>User</TableHead>
                                                        <TableHead>Course</TableHead>
                                                        <TableHead>Date</TableHead>
                                                        <TableHead className="text-right">Actions</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {filteredItems.map((item) => (
                                                        <TableRow key={item.id} className="group">
                                                            <TableCell>
                                                                <div className="space-y-1">
                                                                    <div className="flex items-center gap-2">
                                                                        <Badge variant={item.type === 'question' ? 'default' : 'secondary'} className="text-[10px] uppercase font-bold">
                                                                            {item.type}
                                                                        </Badge>
                                                                        {item.title && <span className="font-semibold text-sm line-clamp-1">{item.title}</span>}
                                                                    </div>
                                                                    <p className="text-sm text-muted-foreground line-clamp-2 italic">
                                                                        "{item.body}"
                                                                    </p>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center gap-2">
                                                                    <div className="bg-primary/10 p-1.5 rounded-full">
                                                                        <User className="h-3 w-3 text-primary" />
                                                                    </div>
                                                                    <span className="text-sm">{item.user.username || 'Anonymous'}</span>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center gap-2 max-w-[150px]">
                                                                    <BookOpen className="h-3 w-3 text-muted-foreground shrink-0" />
                                                                    <span className="text-sm truncate">{item.course?.title || item.question?.title || 'Unknown'}</span>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center gap-2 whitespace-nowrap">
                                                                    <Calendar className="h-3 w-3 text-muted-foreground" />
                                                                    <span className="text-xs">{new Date(item.created_at).toLocaleDateString()}</span>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                <div className="flex justify-end gap-2">
                                                                    {activeTab === 'pending' || activeTab === 'flagged' ? (
                                                                        <>
                                                                            <Button
                                                                                size="sm"
                                                                                variant="ghost"
                                                                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                                                onClick={() => handleModeration(item.id, item.type, 'rejected')}
                                                                            >
                                                                                <XCircle className="h-4 w-4 mr-1" />
                                                                                Reject
                                                                            </Button>
                                                                            <Button
                                                                                size="sm"
                                                                                className="bg-green-600 hover:bg-green-700 text-white"
                                                                                onClick={() => handleModeration(item.id, item.type, 'approved')}
                                                                            >
                                                                                <CheckCircle2 className="h-4 w-4 mr-1" />
                                                                                Approve
                                                                            </Button>
                                                                        </>
                                                                    ) : (
                                                                        <Badge variant={item.status === 'approved' ? 'default' : 'destructive'} className="capitalize">
                                                                            {item.status}
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
