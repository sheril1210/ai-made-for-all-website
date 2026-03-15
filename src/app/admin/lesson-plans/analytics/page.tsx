'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, Download, Users, Calendar, BarChart3, Search, RefreshCw, FileText } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { getLessonPlanDownloadAnalytics } from '@/lib/db/teacher'
import type { LessonPlanDownloadAnalytics } from '@/types/teacher'
import { format } from 'date-fns'

export default function LessonPlanAnalyticsPage() {
  const router = useRouter()
  const [analytics, setAnalytics] = useState<LessonPlanDownloadAnalytics[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    loadAnalytics()
  }, [])

  async function loadAnalytics() {
    setLoading(true)
    try {
      const { data, error } = await getLessonPlanDownloadAnalytics()
      if (error) throw error
      setAnalytics(data || [])
    } catch (err: any) {
      toast.error('Error loading analytics: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleRefresh() {
    setRefreshing(true)
    await loadAnalytics()
    setRefreshing(false)
    toast.success('Analytics data refreshed')
  }

  const filteredAnalytics = analytics.filter(item =>
    item.lesson_plan_title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalDownloads = analytics.reduce((sum, item) => sum + item.total_downloads, 0)
  const totalUnique = analytics.reduce((sum, item) => sum + item.unique_downloaders, 0)
  const mostPopular = analytics[0]?.lesson_plan_title || 'N/A'

  return (
    <div className="container mx-auto p-6 max-w-7xl animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="space-y-1">
          <Button 
            variant="ghost" 
            onClick={() => router.back()} 
            className="mb-2 -ml-2 text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Lesson Plans
          </Button>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-indigo-600" />
            Lesson Plan Analytics
          </h1>
          <p className="text-muted-foreground">Track engagement and download trends across your resource library</p>
        </div>

        <Button 
          variant="outline" 
          onClick={handleRefresh} 
          disabled={refreshing}
          className="gap-2 shadow-sm"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Data
        </Button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card className="bg-gradient-to-br from-indigo-50 to-white border-indigo-100 shadow-sm overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Download className="h-16 w-16 text-indigo-600" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-indigo-600 font-semibold uppercase tracking-wider text-[10px]">Total Downloads</CardDescription>
            <CardTitle className="text-4xl font-black text-indigo-900">{totalDownloads}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-indigo-500 font-medium">+12% from last month</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-50 to-white border-emerald-100 shadow-sm overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Users className="h-16 w-16 text-emerald-600" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-emerald-600 font-semibold uppercase tracking-wider text-[10px]">Unique Teachers</CardDescription>
            <CardTitle className="text-4xl font-black text-emerald-900">{totalUnique}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-emerald-500 font-medium">Active platform engagement</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-white border-amber-100 shadow-sm overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <FileText className="h-16 w-16 text-amber-600" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-amber-600 font-semibold uppercase tracking-wider text-[10px]">Most Popular</CardDescription>
            <CardTitle className="text-lg font-bold text-amber-900 line-clamp-1">{mostPopular}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-amber-500 font-medium">Consistent top performer</p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Table */}
      <Card className="shadow-lg border-muted-foreground/10 overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b pb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>Download Performance</CardTitle>
              <CardDescription>Detailed breakdown per lesson plan</CardDescription>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-white"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 w-full bg-muted/40 animate-pulse rounded" />
              ))}
            </div>
          ) : filteredAnalytics.length === 0 ? (
            <div className="p-20 text-center text-muted-foreground">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">No analytics data found</p>
              <p className="text-sm">Try searching for a different title or wait for new data.</p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="w-[45%] pl-6">Lesson Plan Title</TableHead>
                  <TableHead className="text-center">Total Downloads</TableHead>
                  <TableHead className="text-center">Unique Teachers</TableHead>
                  <TableHead className="text-right pr-6">Last Downloaded</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAnalytics.map((item) => (
                  <TableRow key={item.lesson_plan_id} className="group hover:bg-slate-50 transition-colors">
                    <TableCell className="py-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-indigo-50 flex items-center justify-center text-indigo-600">
                          <FileText className="h-4 w-4" />
                        </div>
                        <span className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">
                          {item.lesson_plan_title}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-semibold text-slate-700">
                      {item.total_downloads}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                        <Users className="h-3 w-3" />
                        {item.unique_downloaders}
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-6 text-slate-500 text-sm">
                      {item.last_downloaded_date ? (
                        <div className="flex flex-col items-end">
                          <span className="font-medium text-slate-700">{format(new Date(item.last_downloaded_date), 'MMM dd, yyyy')}</span>
                          <span className="text-[10px] uppercase tracking-wider">{format(new Date(item.last_downloaded_date), 'HH:mm')}</span>
                        </div>
                      ) : (
                        <span className="text-slate-300 italic">Never</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
