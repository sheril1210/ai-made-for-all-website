'use client';

import { useState } from 'react';
import {
  ShieldCheck,
  Search,
  Download,
  Filter,
  Users,
  AlertTriangle,
  History,
  TrendingUp,
  Clock,
  ExternalLink,
  ChevronRight,
  UserCheck,
  UserMinus,
  CheckCircle2,
  XCircle,
  MoreVertical,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  useModerationAnalytics,
  useModeratorPerformance,
  useModerationLogs,
  useModerationActions,
} from '@/hooks/analytics/useModerationAnalytics';
import { exportModerationLogToCSV } from '@/lib/utils/moderation-export';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function ModerationDashboard() {
  const [logPage, setLogPage] = useState(1);
  const [logFilters, setLogFilters] = useState({});

  const { data: analytics, isLoading: isLoadingAnalytics } = useModerationAnalytics();
  const { data: performance, isLoading: isLoadingPerformance } = useModeratorPerformance();
  const { data: logsData, isLoading: isLoadingLogs } = useModerationLogs(logPage, logFilters);
  const { overrideDecision, updateRole, isOverriding, isUpdatingRole } = useModerationActions();

  const handleExport = () => {
    if (logsData?.data) {
      exportModerationLogToCSV(logsData.data);
    }
  };

  const stats = [
    {
      title: 'Total Questions',
      value: analytics?.contentStats?.totalQuestions || 0,
      description: 'Questions posted',
      icon: TrendingUp,
      color: 'text-indigo-600',
    },
    {
      title: 'Total Replies',
      value: analytics?.contentStats?.totalReplies || 0,
      description: 'Replies posted',
      icon: Users,
      color: 'text-blue-600',
    },
    {
      title: 'Approval Rate',
      value: `${analytics?.contentStats?.approvalRate || 0}%`,
      description: 'Content approved',
      icon: CheckCircle2,
      color: 'text-green-600',
    },
    {
      title: 'Rejection Rate',
      value: `${analytics?.contentStats?.rejectionRate || 0}%`,
      description: 'Content rejected',
      icon: XCircle,
      color: 'text-red-600',
    },
  ];

  if (isLoadingAnalytics) {
    return <div className="p-8 space-y-6"><Skeleton className="h-20 w-full" /><div className="grid grid-cols-4 gap-4"><Skeleton className="h-32" /><Skeleton className="h-32" /><Skeleton className="h-32" /><Skeleton className="h-32" /></div><Skeleton className="h-96 w-full" /></div>;
  }

  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 border-l-4 border-indigo-600 pl-4">
            Moderation Dashboard
          </h1>
          <p className="text-slate-500 mt-2">
            Monitor platform health, track moderator performance, and manage community quality.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleExport} className="rounded-xl shadow-sm border-slate-200">
            <Download className="h-4 w-4 mr-2" />
            Export Audit Log
          </Button>
        </div>
      </div>

      {/* Section 1: Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm bg-white hover:shadow-md transition-shadow rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color} opacity-80`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Section 2: Recent Activity Table */}
        <Card className="lg:col-span-2 border-none shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50 bg-slate-50/50">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <History className="h-5 w-5 text-indigo-500" />
                Moderation Activity
              </CardTitle>
              <CardDescription>Recent actions across all courses</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Input
                placeholder="Filter logs..."
                className="w-48 h-9 rounded-lg border-slate-200 bg-white"
                onChange={(e) => setLogFilters({ ...logFilters, search: e.target.value })}
              />
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-slate-50/30">
                <TableRow>
                  <TableHead className="w-[150px]">Date</TableHead>
                  <TableHead>Moderator</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Content</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingLogs ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-10">Loading...</TableCell></TableRow>
                ) : logsData?.data?.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-10 text-slate-400">No logs found</TableCell></TableRow>
                ) : (
                  logsData?.data?.map((log: any) => (
                    <TableRow key={log.id} className="hover:bg-slate-50/50 transition-colors">
                      <TableCell className="text-xs text-slate-500">
                        {formatDistanceToNow(new Date(log.created_at))} ago
                      </TableCell>
                      <TableCell className="font-medium text-slate-900">
                        {log.moderator_name || 'System'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={log.action === 'approved' ? 'default' : 'destructive'} className={`${log.action === 'approved' ? 'bg-green-100 text-green-700 hover:bg-green-100' : 'bg-red-100 text-red-700 hover:bg-red-100'} border-none uppercase text-[10px]`}>
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-600 text-sm">
                        <div className="flex items-center gap-1">
                          {log.content_type === 'question' ? 'Question' : 'Reply'}
                          <ExternalLink className="h-3 w-3 text-slate-400" />
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-500 text-sm truncate max-w-[120px]">
                        {log.course_title || 'N/A'}
                      </TableCell>
                      <TableCell className="text-slate-400 text-xs italic">
                        {log.reason || '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl shadow-xl border-slate-100">
                            <DropdownMenuItem onClick={() => overrideDecision({ contentType: log.content_type, contentId: log.content_id, status: log.action === 'approved' ? 'rejected' : 'approved', reason: 'Admin adjustment' })} disabled={isOverriding}>
                              Override Decision
                            </DropdownMenuItem>
                            <DropdownMenuItem>View Content</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Section 3: Content Analytics Charts */}
        <div className="space-y-6">
          <Card className="border-none shadow-sm rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-500" />
                Performance Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: 'Questions', total: analytics?.contentStats?.totalQuestions },
                    { name: 'Replies', total: analytics?.contentStats?.totalReplies },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5 text-indigo-500" />
                Rejection Reasons
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics?.contentStats?.rejectionReasons || []}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="count"
                      nameKey="label"
                    >
                      {(analytics?.contentStats?.rejectionReasons || []).map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4 text-[10px] uppercase font-bold text-slate-400">
                {analytics?.contentStats?.rejectionReasons?.slice(0, 4).map((entry, index) => (
                  <div key={index} className="flex items-center gap-1.5 truncate">
                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                    {entry.label}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Section 4 & 5: Flags & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm rounded-2xl">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Flagging Analytics
            </CardTitle>
            <CardDescription>Target content requiring deep review</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Total Flags</div>
                <div className="text-lg font-bold text-slate-900">{analytics?.flaggedContent?.total || 0}</div>
              </div>
              <div className="p-3 rounded-xl bg-green-50 border border-green-100">
                <div className="text-[10px] uppercase font-bold text-green-600/60 mb-1">Resolved</div>
                <div className="text-lg font-bold text-green-700">{analytics?.flaggedContent?.resolved || 0}</div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                <div className="text-[10px] uppercase font-bold text-amber-600/60 mb-1">Pending</div>
                <div className="text-lg font-bold text-amber-700">{analytics?.flaggedContent?.pending || 0}</div>
              </div>
            </div>
            <div className="space-y-6">
              <div className="flex items-end justify-between border-b pb-4 border-slate-50">
                <div className="text-sm font-medium text-slate-500">False Flag Rate</div>
                <div className="text-2xl font-bold text-slate-900">{analytics?.flaggedContent?.falseFlagRate || 0}%</div>
              </div>
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Most Flagged Items</h4>
                {analytics?.flaggedContent?.topFlagged?.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-sm">No flagged content found</div>
                ) : (
                  analytics?.flaggedContent?.topFlagged?.map((item: any, i: number) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50/50 hover:bg-slate-100 transition-colors cursor-pointer group">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold text-xs">
                          {item.count}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-700 capitalize">{item.flaggable_type} Review</div>
                          <div className="text-[10px] text-slate-400">{item.reason || 'Multiple reports'}</div>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 6: Moderator Performance */}
        <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-50">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-500" />
              Moderator Performance
            </CardTitle>
            <CardDescription>Activity and efficiency across staff</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-slate-50/30">
                <TableRow>
                  <TableHead>Moderator</TableHead>
                  <TableHead>Reviewed</TableHead>
                  <TableHead>Approve %</TableHead>
                  <TableHead>Speed</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingPerformance ? (
                   <TableRow><TableCell colSpan={5} className="text-center py-10">Loading...</TableCell></TableRow>
                ) : performance?.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-10 text-slate-400">No moderators data</TableCell></TableRow>
                ) : (
                  performance?.map((mod: any) => (
                    <TableRow key={mod.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-sm bg-indigo-50 flex items-center justify-center text-indigo-500 font-bold text-[10px]">
                            {mod.name[0]}
                          </div>
                          <div>
                            <div className="text-sm font-medium">{mod.name}</div>
                            <div className="text-[10px] text-slate-400 capitalize">{mod.role}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm font-semibold text-slate-700">{mod.itemsReviewed}</TableCell>
                      <TableCell className="text-sm">{mod.approvalRate}%</TableCell>
                      <TableCell className="text-sm text-slate-500">{mod.avgReviewTimeHours}h</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className={mod.role === 'teacher' ? 'text-red-500 hover:text-red-600 hover:bg-red-50' : 'text-slate-400'}
                          onClick={() => updateRole({ action: 'remove_moderator', userId: mod.id })}
                          disabled={mod.role !== 'teacher' || isUpdatingRole}
                        >
                          <UserMinus className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
