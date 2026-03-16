"use client"

import { useState, useEffect } from "react"
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { X, AlertTriangle, CheckCircle, FileText, Loader2, ArrowUpDown } from "lucide-react"

import { getQuestionAnalysis, QuestionAnalysis } from "@/lib/db/analytics"

export function QuestionLevelAnalysis({
    assessmentId,
    onClose
}: {
    assessmentId: string,
    onClose: () => void
}) {
    const [sortKey, setSortKey] = useState("lowest-success")
    const [questions, setQuestions] = useState<QuestionAnalysis[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function loadData() {
            setLoading(true)
            try {
                const { data } = await getQuestionAnalysis(assessmentId)
                if (data) setQuestions(data)
            } catch (error) {
                console.error("Failed to load question analysis", error)
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [assessmentId])

    const sortedQuestions = [...questions].sort((a, b) => {
        if (sortKey === "lowest-success") return a.success - b.success
        if (sortKey === "highest-success") return b.success - a.success
        if (sortKey === "points") return b.points - a.points
        return 0
    })

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-20 gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <p className="text-sm text-muted-foreground">Analyzing responses...</p>
            </div>
        )
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        Question Analysis
                    </h2>
                    <p className="text-sm text-muted-foreground">Detailed performance breakdown per question</p>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                    <X className="h-4 w-4" />
                </Button>
            </div>

            <div className="flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 text-sm font-medium">
                    <ArrowUpDown className="h-4 w-4 text-primary" />
                    <span>Sort by:</span>
                    <Select value={sortKey} onValueChange={setSortKey}>
                        <SelectTrigger className="w-[180px] h-9 bg-white dark:bg-slate-900">
                            <SelectValue placeholder="Sort order" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="lowest-success">Lowest Success Rate</SelectItem>
                            <SelectItem value="highest-success">Highest Success Rate</SelectItem>
                            <SelectItem value="points">Points Value</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid gap-4">
                {sortedQuestions.map((q, index) => (
                    <Card key={q.id} className={`border-none shadow-sm transition-all duration-300 hover:shadow-md ${
                        q.isHard 
                        ? "bg-red-50/30 dark:bg-red-900/5 border-l-4 border-l-red-500" 
                        : "bg-white/50 dark:bg-slate-900/50 border-l-4 border-l-emerald-500"
                    }`}>
                        <CardHeader className="pb-3">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Q{index + 1}</span>
                                        <Badge variant={q.isHard ? "destructive" : "secondary"} className="text-[10px] h-4 px-1">
                                            {q.type}
                                        </Badge>
                                    </div>
                                    <CardTitle className="text-base font-semibold leading-tight">{q.text}</CardTitle>
                                    <span className="text-xs text-muted-foreground">{q.points} Points Available</span>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid md:grid-cols-2 gap-6 items-end">
                                <div className="space-y-3">
                                    <div className="flex justify-between text-xs font-medium">
                                        <span className="text-muted-foreground">Success Rate</span>
                                        <span className={q.success < 60 ? 'text-red-600' : 'text-emerald-600'}>{q.success}%</span>
                                    </div>
                                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-1000 ${q.success < 60 ? 'bg-gradient-to-r from-red-500 to-orange-500' : 'bg-gradient-to-r from-emerald-500 to-teal-500'}`}
                                            style={{ width: `${q.success}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-[10px] text-muted-foreground">
                                        <span>Avg. Score: {q.avg}%</span>
                                        <span>{q.isHard ? 'Action required' : 'Mastered'}</span>
                                    </div>
                                </div>
                                <div className={`p-3 rounded-lg flex gap-3 items-start ${q.isHard ? 'bg-red-50 dark:bg-red-900/10' : 'bg-emerald-50 dark:bg-emerald-900/10'}`}>
                                    {q.isHard ? (
                                        <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                                    ) : (
                                        <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                    )}
                                    <div className="space-y-1">
                                        <p className="text-xs font-semibold uppercase tracking-tight opacity-70">Instructional Insight</p>
                                        <p className="text-xs leading-relaxed">{q.issues}</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t">
                <Button variant="outline" size="sm" onClick={onClose}>Dismiss</Button>
                <Button size="sm" className="bg-gradient-to-r from-blue-600 to-indigo-600 shadow-md">
                    <FileText className="mr-2 h-4 w-4" /> Export Results
                </Button>
            </div>
        </div>
    )
}
