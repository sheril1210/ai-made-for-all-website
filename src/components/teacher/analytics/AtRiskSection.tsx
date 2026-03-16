"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, Send, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SendMessageModal } from "../SendMessageModal"

interface AtRiskStudent {
    student_id: string
    student_name: string
    status: 'at_risk' | 'inactive'
    reasons: string[]
}

interface AtRiskSectionProps {
    data: AtRiskStudent[]
}

export function AtRiskSection({ data }: AtRiskSectionProps) {
    const [selectedStudent, setSelectedStudent] = useState<{ id: string, name: string } | null>(null)

    if (data.length === 0) {
        return (
            <Card className="border-none shadow-sm bg-green-50/50 dark:bg-green-950/20 backdrop-blur-md">
                <CardContent className="flex items-center gap-4 p-6">
                    <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-full">
                        <User className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                        <p className="font-semibold text-green-800 dark:text-green-300">No students at risk</p>
                        <p className="text-sm text-green-600 dark:text-green-400">All students are on track with their learning goals.</p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="border-none shadow-sm bg-amber-50/50 dark:bg-amber-950/20 backdrop-blur-md border border-amber-200/50 dark:border-amber-800/50">
            <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold flex items-center gap-2 text-amber-700 dark:text-amber-500">
                    <AlertTriangle className="h-5 w-5" />
                    ⚠️ {data.length} student{data.length > 1 ? 's' : ''} need attention
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid gap-3 md:grid-cols-2">
                    {data.map((student) => (
                        <div 
                            key={student.student_id} 
                            className="flex items-center justify-between p-3 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-amber-100 dark:border-amber-900/50 shadow-sm"
                        >
                            <div className="flex gap-3">
                                <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center">
                                    <User className="h-5 w-5 text-amber-600 dark:text-amber-500" />
                                </div>
                                <div>
                                    <p className="font-semibold text-sm">{student.student_name}</p>
                                    <div className="flex flex-col gap-0.5">
                                        {student.reasons.map((reason, idx) => (
                                            <p key={idx} className="text-xs text-muted-foreground">• {reason}</p>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => setSelectedStudent({ id: student.student_id, name: student.student_name })}
                                className="h-8 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/30 dark:border-amber-800 gap-1"
                            >
                                <Send className="h-3 w-3" />
                                <span className="text-xs">Send Message</span>
                            </Button>
                        </div>
                    ))}
                </div>

                {selectedStudent && (
                    <SendMessageModal 
                        isOpen={!!selectedStudent}
                        onClose={() => setSelectedStudent(null)}
                        studentId={selectedStudent.id}
                        studentName={selectedStudent.name}
                    />
                )}
            </CardContent>
        </Card>
    )
}
