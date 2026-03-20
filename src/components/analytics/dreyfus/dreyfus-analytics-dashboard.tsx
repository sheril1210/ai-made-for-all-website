'use client';

import React, { useState } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, RefreshCw, AlertTriangle, Lightbulb, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DreyfusAnalyticsSnapshot } from '@/lib/actions/admin-analytics';
import Link from 'next/link';

interface DashboardProps {
    initialData: DreyfusAnalyticsSnapshot;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];
const STAGE_COLORS = {
    Beginner: '#94a3b8',
    Intermediate: '#60a5fa',
    Competent: '#34d399',
    Proficient: '#fbbf24',
    Expert: '#f87171'
};

export function DreyfusAnalyticsDashboard({ initialData }: DashboardProps) {
    const [data, setData] = useState<DreyfusAnalyticsSnapshot>(initialData);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Function to handle manual refresh (in a real app, this would re-fetch data)
    const handleRefresh = () => {
        setIsRefreshing(true);
        // Simulate refresh delay
        setTimeout(() => {
            setIsRefreshing(false);
            // Here we would call a server action to revalidate tag if using fetch, 
            // or just router.refresh() if using server components
            window.location.reload();
        }, 1000);
    };

    const exportToCSV = (data: any[], filename: string) => {
        const headers = Object.keys(data[0] || {}).join(',');
        const rows = data.map(obj => Object.values(obj).join(',')).join('\n');
        const csvContent = `data:text/csv;charset=utf-8,${headers}\n${rows}`;
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${filename}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Dreyfus Progression Analytics</h1>
                    <p className="text-slate-600">Platform-wide skill advancement tracking</p>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-500">
                        Last updated: {new Date(data.lastUpdated).toLocaleTimeString()}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        className="gap-2"
                    >
                        <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Section 1: Stage Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Stage Distribution</CardTitle>
                        <CardDescription>Active users by current stage</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data.stageDistribution as any}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="count"
                                    >
                                        {data.stageDistribution.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="space-y-2 mt-4">
                            {data.stageDistribution.map((item, index) => (
                                <div key={item.stage} className="flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                        <span className="font-medium">{item.stage}</span>
                                    </div>
                                    <div className="text-slate-600">
                                        {item.count} users ({item.percentage}%)
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="w-full mt-4 border border-dashed"
                            onClick={() => exportToCSV(data.stageDistribution, 'stage_distribution')}
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Export to CSV
                        </Button>
                    </CardContent>
                </Card>

                {/* Section 2: Progression Trends */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Progression Trends (Last 90 Days)</CardTitle>
                        <CardDescription>Number of users advancing to new stages per month</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                    data={data.progressionTrends}
                                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="month" />
                                    <YAxis />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                                    />
                                    <Legend />
                                    <Line
                                        type="monotone"
                                        dataKey="usersAdvanced"
                                        name="Users Advanced"
                                        stroke="#3b82f6"
                                        strokeWidth={3}
                                        activeDot={{ r: 8 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
                            <h4 className="text-sm font-semibold text-slate-800 mb-2 flex items-center gap-2">
                                <Lightbulb className="w-4 h-4 text-amber-500" />
                                Key Insights
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600">
                                <div>
                                    • Peak advancement: <strong>{Math.max(...data.progressionTrends.map(t => t.usersAdvanced))} users</strong>
                                </div>
                                <div>
                                    • Total advised inputs: <strong>{data.progressionTrends.reduce((a, b) => a + b.usersAdvanced, 0)}</strong>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end mt-4">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => exportToCSV(data.progressionTrends, 'progression_trends')}
                            >
                                <Download className="w-4 h-4 mr-2" />
                                Export CSV
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Section 3: Course Completion */}
            <Card>
                <CardHeader>
                    <CardTitle>Course Completion by Stage</CardTitle>
                    <CardDescription>Average number of courses completed per user</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={data.courseCompletionByStage}
                                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="stage" />
                                <YAxis />
                                <Tooltip cursor={{ fill: '#f8fafc' }} />
                                <Bar dataKey="averageCourses" name="Avg Courses" fill="#6366f1" radius={[4, 4, 0, 0]}>
                                    {data.courseCompletionByStage.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={Object.values(STAGE_COLORS)[index % 5]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex justify-between items-center mt-4">
                        <div className="text-sm text-slate-500">
                            * Higher stages naturally require more courses updates.
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => exportToCSV(data.courseCompletionByStage, 'course_completion')}
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Export CSV
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Section 4: Certificate Issuance */}
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle>Certificate Issuance</CardTitle>
                            <CardDescription>Overview of certification metrics</CardDescription>
                        </div>
                        <Button variant="ghost" size="sm" className="gap-2">
                            View All Certs <ExternalLink className="w-4 h-4" />
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                            <p className="text-sm text-blue-600 font-medium">Total Certificates</p>
                            <p className="text-2xl font-bold text-blue-900 mt-1">{data.certificateIssuance.total}</p>
                        </div>
                        <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                            <p className="text-sm text-green-600 font-medium">Issued This Month</p>
                            <p className="text-2xl font-bold text-green-900 mt-1">{data.certificateIssuance.thisMonth}</p>
                        </div>
                        <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                            <p className="text-sm text-purple-600 font-medium">Avg Per Day (30d)</p>
                            <p className="text-2xl font-bold text-purple-900 mt-1">{data.certificateIssuance.averagePerDay}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Popular Courses */}
                        <div>
                            <h4 className="font-semibold text-slate-900 mb-4">Most Popular Courses</h4>
                            <div className="space-y-3">
                                {data.certificateIssuance.popularCourses.map((course, idx) => (
                                    <div key={idx} className="flex justify-between items-center p-2 hover:bg-slate-50 rounded">
                                        <div className="flex items-center gap-3">
                                            <span className="text-slate-400 font-mono text-sm">0{idx + 1}</span>
                                            <span className="font-medium text-slate-700">{course.courseTitle}</span>
                                        </div>
                                        <Badge variant="secondary">{course.count} certs</Badge>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Certificates */}
                        <div>
                            <h4 className="font-semibold text-slate-900 mb-4">Recent Certificates</h4>
                            <div className="space-y-4">
                                {data.certificateIssuance.recentCertificates.map((cert, idx) => (
                                    <div key={idx} className="flex justify-between items-start text-sm border-b border-slate-100 pb-3 last:border-0">
                                        <div>
                                            <p className="font-medium text-slate-900">{cert.studentName}</p>
                                            <p className="text-slate-500">{cert.courseTitle}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-slate-400 text-xs">{cert.date}</p>
                                            <Link href="#" className="text-blue-600 hover:text-blue-700 text-xs font-medium">
                                                View
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Section 5: Stage Advancement Rate */}
            <Card>
                <CardHeader>
                    <CardTitle>Stage Advancement Rate</CardTitle>
                    <CardDescription>Detailed funnel analysis of user progression</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        {Object.entries(data.stageAdvancementRate.avgWeeksToAdvance).map(([key, value]) => (
                            <div key={key} className="p-4 border rounded-lg">
                                <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">
                                    {key.replace(/([A-Z])/g, ' $1').trim()}
                                </p>
                                <p className="text-xl font-bold text-slate-900">{value} weeks</p>
                                <p className="text-xs text-slate-400 mt-1">Average time</p>
                            </div>
                        ))}
                    </div>

                    <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
                        <h4 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-amber-500" />
                            Dropout Analysis & Insights
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>Beginner Dropout Rate</span>
                                        <span className="font-medium">{data.stageAdvancementRate.dropoutRates.beginner}%</span>
                                    </div>
                                    <div className="w-full bg-slate-200 rounded-full h-2">
                                        <div className="bg-slate-400 h-2 rounded-full" style={{ width: `${data.stageAdvancementRate.dropoutRates.beginner}%` }} />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>Intermediate Dropout Rate</span>
                                        <span className="font-medium text-red-600">{data.stageAdvancementRate.dropoutRates.intermediate}%</span>
                                    </div>
                                    <div className="w-full bg-slate-200 rounded-full h-2">
                                        <div className="bg-red-500 h-2 rounded-full" style={{ width: `${data.stageAdvancementRate.dropoutRates.intermediate}%` }} />
                                    </div>
                                </div>
                            </div>

                            <div className="text-sm text-slate-600 space-y-2">
                                <p><strong>Observation:</strong> Intermediate stage shows the highest dropout rate ({data.stageAdvancementRate.dropoutRates.intermediate}%), indicating a potential difficulty spike.</p>
                                <p><strong>Recommendation:</strong> Consider adding more scaffolded projects or mentorship opportunities for Intermediate users to help them bridge the gap to Competent.</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end mt-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => exportToCSV([data.stageAdvancementRate], 'advancement_data')}
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Export Analysis
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
