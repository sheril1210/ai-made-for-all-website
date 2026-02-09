"use client"

import { useState } from "react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Search, Mail, User, AlertCircle } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

import { StudentPerformanceStat } from "@/lib/db/analytics"

interface StudentPerformanceProps {
    data: StudentPerformanceStat[]
}

export function StudentPerformance({ data }: StudentPerformanceProps) {
    const [filter, setFilter] = useState("all")
    const [searchTerm, setSearchTerm] = useState("")

    const filteredStudents = data.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase())
        if (filter === "struggling") return matchesSearch && student.avg < 70
        if (filter === "high-performers") return matchesSearch && student.avg >= 90
        return matchesSearch
    })

    // Group struggling students for the highlight section
    const strugglingStudents = data.filter(s => s.avg < 70)

    return (
        <div className="space-y-6">
            {/* Struggling Students Highlight Section */}
            {filter !== "high-performers" && strugglingStudents.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-amber-600">
                        <AlertCircle className="h-5 w-5" />
                        Struggling Students ({strugglingStudents.length})
                    </h3>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {strugglingStudents.map(student => (
                            <Card key={student.id} className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800">
                                <CardContent className="p-4 space-y-3">
                                    <div className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarImage src={student.image} />
                                            <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-medium">{student.name}</p>
                                            <p className="text-sm text-muted-foreground">{student.avg}% Average</p>
                                        </div>
                                    </div>
                                    <div className="text-sm space-y-1">
                                        <p><span className="text-muted-foreground">Failed:</span> {student.failed} assessments</p>
                                        <p><span className="text-muted-foreground">Last:</span> {student.lastAttempt}</p>
                                    </div>
                                    <div className="bg-white dark:bg-background p-2 rounded text-xs border">
                                        💡 <strong>Recommend:</strong> {student.recommendation}
                                    </div>
                                    <div className="flex gap-2 pt-1">
                                        <Button size="sm" variant="outline" className="flex-1 h-8 text-xs">Profile</Button>
                                        <Button size="sm" className="flex-1 h-8 text-xs">Message</Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between gap-4 pt-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search students..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Select value={filter} onValueChange={setFilter}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter students" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Students</SelectItem>
                        <SelectItem value="struggling">Struggling ({'<'} 70%)</SelectItem>
                        <SelectItem value="high-performers">High Performers ({'>'} 90%)</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Student</TableHead>
                            <TableHead>Avg Score</TableHead>
                            <TableHead>Completed</TableHead>
                            <TableHead>Failed Attempts</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredStudents.map((student) => (
                            <TableRow key={student.id}>
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-2">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={student.image} />
                                            <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        {student.name}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <span className={student.avg < 70 ? "text-destructive font-bold" : "font-medium"}>
                                        {student.avg}%
                                    </span>
                                </TableCell>
                                <TableCell>{student.completed}</TableCell>
                                <TableCell>{student.failed}</TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Button variant="ghost" size="icon" title="View Profile">
                                            <User className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" title="Send Message">
                                            <Mail className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
