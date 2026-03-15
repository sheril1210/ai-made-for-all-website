'use client'

import { useState, useTransition } from 'react'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, CheckCircle2, Send } from 'lucide-react'
import { sendMessageToStudentAction } from '@/app/actions/teacher'

interface SendMessageModalProps {
  isOpen: boolean
  onClose: () => void
  studentId: string
  studentName: string
}

export function SendMessageModal({ 
  isOpen, 
  onClose, 
  studentId, 
  studentName 
}: SendMessageModalProps) {
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const formData = new FormData()
    formData.append('studentId', studentId)
    formData.append('studentName', studentName)
    formData.append('subject', subject)
    formData.append('message', message)

    startTransition(async () => {
      try {
        const result = await sendMessageToStudentAction({}, formData)
        
        if (result.success) {
          setSuccess(true)
          setSubject('')
          setMessage('')
          setTimeout(() => {
            setSuccess(false)
            onClose()
          }, 2000)
        } else if (result.errors) {
          const firstError = Object.values(result.errors)[0][0]
          setError(firstError || result.message || 'Failed to send message')
        } else {
          setError(result.message || 'Failed to send message')
        }
      } catch (err) {
        setError('An unexpected error occurred. Please try again.')
      }
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Send Message to Student</DialogTitle>
          <DialogDescription>
            This message will be sent as a notification to the student.
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-lg text-green-700">Message Sent!</h3>
              <p className="text-muted-foreground">Your message has been delivered to {studentName}.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 py-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="to">To</Label>
              <Input 
                id="to" 
                value={studentName} 
                disabled 
                className="bg-muted text-muted-foreground border-none" 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="e.g., Great Progress on AI Ethics"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                maxLength={200}
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Type your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={6}
                maxLength={2000}
                disabled={isPending}
                className="resize-none"
              />
              <div className="text-[10px] text-right text-muted-foreground">
                {message.length}/2000 characters
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isPending || !subject.trim() || !message.trim()}
                className="gap-2"
              >
                {isPending ? (
                  <>Sending...</>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
