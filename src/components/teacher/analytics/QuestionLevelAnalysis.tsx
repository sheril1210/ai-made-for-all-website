"use client"

import { useState } from "react"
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
import { X, AlertTriangle, CheckCircle, FileText } from "lucide-react"

import { getQuestionAnalysis, QuestionAnalysis } from "@/lib/db/analytics"
import { useEffect } from "react"
import { Loader2 } from "lucide-react"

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
            const { data } = await getQuestionAnalysis(assessmentId)
            if (data) setQuestions(data)
            setLoading(false)
        }
        loadData()
    }, [assessmentId])

    const sortedQuestions = [...questions].sort((a, b) => {
        if (sortKey === "lowest-success") return a.success - b.success
        if (sortKey === "highest-success") return b.success - a.success
        if (sortKey === "points") return b.points - a.points
        return 0
    })

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Question Analysis</h2>
                    <p className="text-muted-foreground">Detailed performance breakdown per question</p>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose}>
                    <X className="h-4 w-4" />
                </Button>
            </div>

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>Sort by:</span>
                    <Select value={sortKey} onValueChange={setSortKey}>
                        <SelectTrigger className="w-[200px] h-8">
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

            <div className="space-y-4">
                {sortedQuestions.map((q) => (
                    <Card key={q.id} className={q.isHard ? "border-l-4 border-l-destructive" : "border-l-4 border-l-green-500"}>
                        <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <CardTitle className="text-base font-medium">Question {q.id}: {q.text}</CardTitle>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline">{q.type}</Badge>
                                        <span className="text-sm text-muted-foreground">{q.points} Points</span>
                                    </div>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid md:grid-cols-2 gap-4 mt-2">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Average Score</span>
                                        <span className="font-semibold">{q.avg}%</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Success Rate ({'>'}70%)</span>
                                        <span className="font-semibold">{q.success}%</span>
                                    </div>
                                    <div className="w-full h-2 rounded-full bg-secondary mt-1">
                                        <div
                                            className={`h-full rounded-full ${q.success < 60 ? 'bg-destructive' : 'bg-green-500'}`}
                                            style={{ width: `${q.success}%` }}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2 bg-muted/50 p-3 rounded-md">
                                    <p className="text-sm font-medium">Insights</p>
                                    <p className="text-sm text-muted-foreground">{q.issues}</p>
                                    {q.isHard && (
                                        <div className="flex items-center gap-2 text-xs text-amber-600 mt-2 font-medium">
                                            <AlertTriangle className="h-3 w-3" />
                                            <span>Challenging for most students</span>
                                        </div>
                                    )}
                                    {!q.isHard && (
                                        <div className="flex items-center gap-2 text-xs text-green-600 mt-2 font-medium">
                                            <CheckCircle className="h-3 w-3" />
                                            <span>Most students answered correctly</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="mt-4 flex justify-end">
                                <Button variant="ghost" size="sm" className="text-xs">
                                    <FileText className="mr-2 h-3 w-3" /> View Responses
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline">Export Report</Button>
                <Button onClick={onClose}>Close</Button>
            </div>
        </div>
    )
}
