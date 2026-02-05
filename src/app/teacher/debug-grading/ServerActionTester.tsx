'use client'

import { useState } from 'react'
import { getGradingQueue } from '@/lib/actions/teacher-grading'

export function ServerActionTester({ teacherId }: { teacherId: string }) {
    const [result, setResult] = useState<any>(null)
    const [loading, setLoading] = useState(false)

    const handleTest = async () => {
        setLoading(true)
        try {
            const res = await getGradingQueue(teacherId)
            setResult(res)
        } catch (e: any) {
            setResult({ error: e.message })
        }
        setLoading(false)
    }

    return (
        <div className="mt-4">
            <button
                onClick={handleTest}
                className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
                disabled={loading}
            >
                {loading ? 'Testing...' : 'Test getGradingQueue()'}
            </button>
            {result && (
                <pre className="mt-4 bg-gray-100 p-4 rounded overflow-auto h-64 text-xs">
                    {JSON.stringify(result, null, 2)}
                </pre>
            )}
        </div>
    )
}
