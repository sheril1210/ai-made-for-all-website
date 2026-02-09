import { supabase } from '@/lib/supabase/client'
import { SupabaseClient } from '@supabase/supabase-js'

export interface OverallPerformanceData {
    week: string
    score: number
}

export interface AssessmentStat {
    id: string
    title: string
    avg: number
    pass: number
    attempts: number
    type: string
    date: string
}

export interface StudentPerformanceStat {
    id: string
    name: string
    avg: number
    completed: number
    failed: number
    image?: string
    lastAttempt?: string
    recommendation?: string
}

export interface QuestionAnalysis {
    id: string
    text: string
    type: string
    points: number
    avg: number
    success: number
    issues: string
    isHard: boolean
}

/**
 * Get overall performance trends (Avg score over time)
 * Aggregates all student attempts for the teacher's classes/courses
 */
export async function getOverallPerformance(
    teacherId: string,
    client: SupabaseClient = supabase
): Promise<{ data: OverallPerformanceData[]; stats: { passRate: number; graded: number; total: number; pending: number }; error: Error | null }> {
    try {
        // 1. Get attempts related to teacher's classes (simplified: get all attempts for now, or filter by teacher's created courses if possible)
        // ideally we filter by classes the teacher owns.
        // For this MVP generic implementation, we'll fetch attempts connected to assessments in modules.

        // Fetch all attempts for now to calculate aggregates
        // In a real optimized scenario, we would filter by teacher's classes via joins.
        const { data: attempts, error } = await client
            .from('student_assessment_attempts')
            .select(`
                score,
                submitted_at,
                status
            `)
            .in('status', ['submitted', 'graded'])
            .not('score', 'is', null)
            .order('submitted_at', { ascending: true })

        if (error) throw error

        // Calculate Overall Stats
        const totalAttempts = attempts?.length || 0
        const passedAttempts = attempts?.filter(a => (a.score || 0) >= 70).length || 0 // Assuming 70 is pass
        const passRate = totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0

        // Mocking "Pending" as it's not strictly tracking pending grading in this simple schema yet
        // In reality, specific status 'pending_review' would be used.
        const pending = 0;

        // Group by Week for the chart
        const weeks: { [key: string]: { total: number; count: number } } = {}

        attempts?.forEach(attempt => {
            if (!attempt.submitted_at || !attempt.score) return
            const date = new Date(attempt.submitted_at)
            // Simple grouping: "Week X" relative to current or absolute dates
            // Let's use simplified date string for grouping
            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

            if (!weeks[dateStr]) {
                weeks[dateStr] = { total: 0, count: 0 }
            }
            weeks[dateStr].total += attempt.score
            weeks[dateStr].count += 1
        })

        // formatted data for chart (taking last 6 entries/dates)
        const chartData = Object.keys(weeks).map(key => ({
            week: key,
            score: Math.round(weeks[key].total / weeks[key].count)
        })).slice(-6)

        return {
            data: chartData,
            stats: {
                passRate,
                graded: totalAttempts,
                total: totalAttempts + pending,
                pending
            },
            error: null
        }
    } catch (err) {
        return { data: [], stats: { passRate: 0, graded: 0, total: 0, pending: 0 }, error: err instanceof Error ? err : new Error('Unknown error') }
    }
}

/**
 * Get Breakdown by Assessment
 */
export async function getAssessmentStats(
    teacherId: string,
    client: SupabaseClient = supabase
): Promise<{ data: AssessmentStat[]; error: Error | null }> {
    try {
        const { data: assessments, error } = await client
            .from('assessments')
            .select(`
                id,
                title,
                student_assessment_attempts (
                    score,
                    status,
                    submitted_at
                )
            `)

        if (error) throw error

        const stats: AssessmentStat[] = assessments.map((assessment: any) => {
            const attempts = assessment.student_assessment_attempts?.filter((a: any) => ['submitted', 'graded'].includes(a.status) && a.score !== null) || []
            const count = attempts.length
            const totalScore = attempts.reduce((sum: number, a: any) => sum + (a.score || 0), 0)
            const avg = count > 0 ? Math.round(totalScore / count) : 0
            const passed = attempts.filter((a: any) => (a.score || 0) >= 70).length
            const passRate = count > 0 ? Math.round((passed / count) * 100) : 0

            // Determine type naively or if field exists
            const type = assessment.title.toLowerCase().includes('quiz') ? 'Quiz' :
                assessment.title.toLowerCase().includes('project') ? 'Project' : 'Assignment'

            const lastDate = attempts.length > 0
                ? new Date(attempts[attempts.length - 1].submitted_at).toLocaleDateString()
                : 'N/A'

            return {
                id: assessment.id,
                title: assessment.title,
                avg,
                pass: passRate,
                attempts: count,
                type,
                date: lastDate
            }
        })

        return { data: stats, error: null }
    } catch (err) {
        return { data: [], error: err instanceof Error ? err : new Error('Unknown error') }
    }
}

/**
 * Get Student Performance List
 */
export async function getStudentPerformance(
    teacherId: string,
    client: SupabaseClient = supabase
): Promise<{ data: StudentPerformanceStat[]; error: Error | null }> {
    try {
        // Fetch students via attempts to see who has been active
        // Ideally we fetch from 'teacher_class_students' but for "Assessment Analytics" we want existing attempts
        const { data: attempts, error } = await client
            .from('student_assessment_attempts')
            .select(`
                user_id,
                score,
                status,
                submitted_at,
                profiles:user_id (
                    id,
                    full_name,
                    email,
                    avatar_url
                ),
                assessments (
                    title
                )
            `)
            .in('status', ['submitted', 'graded'])

        if (error) {
            console.error("Debug: Error fetching student attempts:", error)
            throw error
        }

        console.log(`Debug: Found ${attempts?.length || 0} attempts for student performance`)

        const studentMap: { [key: string]: StudentPerformanceStat & { totalScore: number, attemptsDetails: any[] } } = {}

        attempts?.forEach((attempt: any) => {
            const studentId = attempt.profiles?.id

            if (!studentId) {
                console.warn("Debug: Attempt missing profile/studentId:", attempt.id, attempt.user_id)
                return
            }

            if (!studentMap[studentId]) {
                studentMap[studentId] = {
                    id: studentId,
                    name: attempt.profiles?.full_name || attempt.profiles?.email || 'Unknown',
                    avg: 0,
                    completed: 0,
                    failed: 0,
                    image: attempt.profiles?.avatar_url,
                    totalScore: 0,
                    attemptsDetails: []
                }
            }

            const stats = studentMap[studentId]
            const score = attempt.score || 0
            stats.completed += 1
            stats.totalScore += score
            if (score < 70) stats.failed += 1

            stats.attemptsDetails.push({
                title: attempt.assessments?.title,
                score,
                date: attempt.submitted_at
            })
        })

        console.log(`Debug: Processed ${Object.keys(studentMap).length} students`)

        const studentStats = Object.values(studentMap).map(s => {
            const avg = s.completed > 0 ? Math.round(s.totalScore / s.completed) : 0

            // Determine last attempt and recommendation
            const last = s.attemptsDetails.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
            const lastAttempt = last ? `${last.title} (${last.score}%)` : 'N/A'

            let recommendation = "Keep up the good work!"
            if (avg < 60) recommendation = "Needs immediate intervention & tutoring"
            else if (avg < 70) recommendation = "Assign remedial practice exercises"
            else if (avg > 90) recommendation = "Encourage advanced topics"

            return {
                id: s.id,
                name: s.name,
                avg,
                completed: s.completed,
                failed: s.failed,
                image: s.image,
                lastAttempt,
                recommendation
            }
        })

        return { data: studentStats, error: null }
    } catch (err) {
        return { data: [], error: err instanceof Error ? err : new Error('Unknown error') }
    }
}

/**
 * Get Question Level Analysis
 */
export async function getQuestionAnalysis(
    assessmentId: string, // string now, consistent with UUID
    client: SupabaseClient = supabase
): Promise<{ data: QuestionAnalysis[]; error: Error | null }> {
    try {
        // Fetch questions
        const { data: questions, error: qError } = await client
            .from('questions')
            .select('*')
            .eq('assessment_id', assessmentId)
            .order('sequence')

        if (qError) throw qError

        // Fetch answers for this assessment's attempts
        // We need attempts first
        const { data: attempts } = await client
            .from('student_assessment_attempts')
            .select('id')
            .eq('assessment_id', assessmentId)

        const attemptIds = attempts?.map(a => a.id) || []

        // Fetch answers
        const { data: answers } = await client
            .from('student_answers')
            .select('*')
            .in('attempt_id', attemptIds)

        const result = questions.map(q => {
            const qAnswers = answers?.filter(a => a.question_id === q.id) || []
            const total = qAnswers.length

            // Calculate avg score (assuming score is in student_answers, if not we check is_correct)
            // student_answers has 'score' (if graded) and 'is_correct'
            // If manual grading, might be null. Assume auto-graded/is_correct populated.

            const correctCount = qAnswers.filter(a => a.is_correct).length
            const successRate = total > 0 ? Math.round((correctCount / total) * 100) : 0

            // Estimate average points
            const totalPointsReceived = qAnswers.reduce((sum, a) => sum + (a.score || 0), 0)
            const avgScore = total > 0 ? Math.round((totalPointsReceived / (total * q.points)) * 100) : 0 // Percentage of max points
            // If points is 0 avoid NaN
            const finalAvg = q.points > 0 ? avgScore : (total > 0 ? Math.round((totalPointsReceived / total) * 100) : 0)

            return {
                id: q.id,
                text: q.question_text || "Question Text",
                type: q.question_type,
                points: q.points,
                avg: finalAvg,
                success: successRate,
                // Mock insight generation
                issues: successRate < 50 ? "High failure rate detected" : "Generally well understood",
                isHard: successRate < 60
            }
        })

        return { data: result, error: null }
    } catch (err) {
        return { data: [], error: err instanceof Error ? err : new Error('Unknown error') }
    }
}

/**
 * Debug: Get counts of attempts and their statuses
 */
export async function getAnalyticsDebugInfo(
    teacherId: string,
    client: SupabaseClient = supabase
): Promise<{ total: number; submitted: number; samples: any[]; error: Error | null }> {
    try {
        console.log("Debug: Fetching analytics debug info for teacher:", teacherId)

        // Count all attempts visible to this user
        const { count: total, error: countError } = await client
            .from('student_assessment_attempts')
            .select('*', { count: 'exact', head: true })

        if (countError) {
            console.error("Debug: Error counting attempts:", countError)
            throw countError
        }

        // Count submitted attempts
        const { count: submitted, error: submittedError } = await client
            .from('student_assessment_attempts')
            .select('*', { count: 'exact', head: true })
            .in('status', ['submitted', 'graded'])

        if (submittedError) {
            console.error("Debug: Error counting submitted attempts:", submittedError)
            throw submittedError
        }

        // Get a few samples to check structure
        const { data: samples, error: samplesError } = await client
            .from('student_assessment_attempts')
            .select('id, status, score, submitted_at, user_id')
            .limit(5)
            .order('submitted_at', { ascending: false })

        if (samplesError) {
            console.error("Debug: Error fetching samples:", samplesError)
            throw samplesError
        }

        console.log("Debug: Analytics Info:", { total, submitted, samples })
        return { total: total || 0, submitted: submitted || 0, samples: samples || [], error: null }
    } catch (err) {
        console.error("Debug: Analytics Debug Error:", err)
        return { total: 0, submitted: 0, samples: [], error: err instanceof Error ? err : new Error('Unknown error') }
    }
}
