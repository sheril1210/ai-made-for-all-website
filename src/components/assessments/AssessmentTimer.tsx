'use client'

import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'

interface AssessmentTimerProps {
    timeLimitMinutes: number | null
    startedAt: string
    onExpire: () => void
}

export function AssessmentTimer({
    timeLimitMinutes,
    startedAt,
    onExpire,
}: AssessmentTimerProps) {
    const [timeLeft, setTimeLeft] = useState<number | null>(null)

    useEffect(() => {
        if (!timeLimitMinutes) return

        const calculateTimeLeft = () => {
            const startTime = new Date(startedAt).getTime()
            const limitMs = timeLimitMinutes * 60 * 1000
            const now = new Date().getTime()
            const elapsed = now - startTime
            const remaining = Math.max(0, limitMs - elapsed)

            return Math.floor(remaining / 1000)
        }

        // Initial calculation
        const initialRemaining = calculateTimeLeft()
        setTimeLeft(initialRemaining)

        if (initialRemaining <= 0) {
            onExpire()
            setTimeLeft(0)
            return
        }

        const intervalId = setInterval(() => {
            const remaining = calculateTimeLeft()
            setTimeLeft(remaining)

            if (remaining <= 0) {
                clearInterval(intervalId)
                onExpire()
                setTimeLeft(0)
            }
        }, 1000)

        return () => clearInterval(intervalId)
    }, [timeLimitMinutes, startedAt, onExpire])

    if (!timeLimitMinutes || timeLeft === null) return null

    const minutes = Math.floor(timeLeft / 60)
    const seconds = timeLeft % 60

    const isUrgent = timeLeft < 60 // Less than 1 minute

    return (
        <div className={`flex items-center space-x-2 font-mono text-sm ${isUrgent ? 'text-red-600 font-bold animate-pulse' : 'text-gray-600'}`}>
            <Clock className="w-4 h-4" />
            <span>
                {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
            </span>
        </div>
    )
}
