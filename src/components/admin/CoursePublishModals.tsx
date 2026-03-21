import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertTriangle, CheckCircle, XCircle } from "lucide-react"
import { Course, ValidationResult } from "@/types/course"

interface ModalProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: () => void
    loading?: boolean
}

interface PublishValidationModalProps extends Omit<ModalProps, 'onConfirm'> {
    course: Course
    validation: ValidationResult
    onEdit: () => void
}

export function PublishValidationModal({
    isOpen,
    onClose,
    course,
    validation,
    onEdit,
}: PublishValidationModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-amber-600">
                        <AlertTriangle className="h-5 w-5" />
                        Cannot Publish Course
                    </DialogTitle>
                    <DialogDescription>
                        Course: &quot;{course.title}&quot;
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4 space-y-4">
                    <p className="font-medium text-gray-900">
                        The following requirements must be met before publishing:
                    </p>

                    <div className="space-y-2 text-sm">
                        <div className="flex items-start gap-2">
                            {validation.errors.title ? <XCircle className="h-4 w-4 text-red-500 mt-0.5" /> : <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />}
                            <div>
                                <span className={validation.errors.title ? "text-red-600 font-medium" : "text-gray-700"}>Title</span>
                                {validation.errors.title && <p className="text-red-500 text-xs mt-1">{validation.errors.title}</p>}
                            </div>
                        </div>

                        <div className="flex items-start gap-2">
                            {validation.errors.description ? <XCircle className="h-4 w-4 text-red-500 mt-0.5" /> : <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />}
                            <div>
                                <span className={validation.errors.description ? "text-red-600 font-medium" : "text-gray-700"}>Description</span>
                                {validation.errors.description && <p className="text-red-500 text-xs mt-1">{validation.errors.description}</p>}
                            </div>
                        </div>

                        <div className="flex items-start gap-2">
                            {validation.errors.modules ? <XCircle className="h-4 w-4 text-red-500 mt-0.5" /> : <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />}
                            <div>
                                <span className={validation.errors.modules ? "text-red-600 font-medium" : "text-gray-700"}>Modules</span>
                                {validation.errors.modules && <p className="text-red-500 text-xs mt-1">{validation.errors.modules}</p>}
                            </div>
                        </div>

                        <div className="flex items-start gap-2">
                            {validation.errors.content ? <XCircle className="h-4 w-4 text-red-500 mt-0.5" /> : <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />}
                            <div>
                                <span className={validation.errors.content ? "text-red-600 font-medium" : "text-gray-700"}>Module Content</span>
                                {validation.errors.content && <p className="text-red-500 text-xs mt-1">{validation.errors.content}</p>}
                            </div>
                        </div>

                        <div className="flex items-start gap-2">
                            {validation.errors.metadata ? <XCircle className="h-4 w-4 text-red-500 mt-0.5" /> : <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />}
                            <div>
                                <span className={validation.errors.metadata ? "text-red-600 font-medium" : "text-gray-700"}>Metadata (Age, Region)</span>
                                {validation.errors.metadata && <p className="text-red-500 text-xs mt-1">{validation.errors.metadata}</p>}
                            </div>
                        </div>
                    </div>

                    <p className="text-sm text-gray-500">
                        Please fix these issues before attempting to publish.
                    </p>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={() => { onClose(); onEdit(); }}>Go to Editor</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

interface PublishConfirmationModalProps extends ModalProps {
    course: Course
}

export function PublishConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    loading,
    course,
}: PublishConfirmationModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="h-5 w-5" />
                        Ready to Publish
                    </DialogTitle>
                    <DialogDescription>
                        Course: &quot;{course.title}&quot;
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4 text-sm text-gray-600">
                    <p className="font-medium">All requirements met!</p>
                    <p>Once published, this course will:</p>
                    <ul className="list-disc pl-5 space-y-1">
                        <li>Appear in the public course catalog immediately</li>
                        <li>Be available for student enrollment</li>
                        <li>Show published timestamp: {new Date().toLocaleString()}</li>
                    </ul>
                    <p className="text-xs text-gray-500 mt-2">
                        You can still edit the course after publishing, but changes will be visible to enrolled students immediately.
                    </p>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
                    <Button onClick={onConfirm} disabled={loading} className="bg-green-600 hover:bg-green-700">
                        {loading ? 'Publishing...' : 'Publish Course'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

interface ArchiveConfirmationModalProps extends ModalProps {
    course: Course
    activeEnrollments?: number
}

export function ArchiveConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    loading,
    course,
    activeEnrollments = 0,
}: ArchiveConfirmationModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-amber-600">
                        <AlertTriangle className="h-5 w-5" />
                        Archive Course?
                    </DialogTitle>
                    <DialogDescription>
                        Course: &quot;{course.title}&quot; <br />
                        Current Status: {course.status} <br />
                        Enrollments: {activeEnrollments} students
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4 text-sm text-gray-600">
                    <p>Archiving this course will:</p>
                    <ul className="list-disc pl-5 space-y-1">
                        <li>Remove it from the public catalog (new enrollments blocked)</li>
                        <li>Keep existing student enrollments active</li>
                        <li>Set status to 'archived'</li>
                    </ul>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
                    <Button onClick={onConfirm} disabled={loading} className="bg-amber-600 hover:bg-amber-700">
                        {loading ? 'Archiving...' : 'Archive Course'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

interface UnpublishConfirmationModalProps extends ModalProps {
    course: Course
    activeEnrollments?: number
    onArchive: () => void
}

export function UnpublishConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    loading,
    course,
    activeEnrollments = 0,
    onArchive,
}: UnpublishConfirmationModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-red-600">
                        <AlertTriangle className="h-5 w-5" />
                        Unpublish Course?
                    </DialogTitle>
                    <DialogDescription>
                        Course: &quot;{course.title}&quot; <br />
                        Current Status: {course.status}  <br />
                        Enrollments: {activeEnrollments} students
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4 text-sm text-gray-600">
                    <div className="p-3 bg-red-50 border border-red-100 rounded-md text-red-800">
                        <strong>⚠ WARNING:</strong> Unpublishing will remove the course from the public catalog and block new enrollments.
                        {activeEnrollments > 0 && (
                            <div className="mt-2 text-red-600 font-semibold">
                                This will affect {activeEnrollments} enrolled student(s) who may lose access.
                            </div>
                        )}
                    </div>

                    <p className="mt-2 text-gray-700">
                        💡 Consider &quot;Archive&quot; instead to keep enrolled students&apos; access active.
                    </p>
                </div>
                <DialogFooter className="flex-col sm:flex-row gap-2">
                    <Button variant="outline" onClick={onClose} disabled={loading} className="sm:mr-auto">Cancel</Button>
                    <Button variant="secondary" onClick={() => { onClose(); onArchive(); }} disabled={loading}>
                        Archive Instead
                    </Button>
                    <Button variant="destructive" onClick={onConfirm} disabled={loading}>
                        {loading ? 'Unpublishing...' : 'Unpublish'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

interface SoftDeleteConfirmationModalProps extends ModalProps {
    course: Course
    activeEnrollments?: number
}

export function SoftDeleteConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    loading,
    course,
    activeEnrollments = 0,
}: SoftDeleteConfirmationModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-red-600">
                        <AlertTriangle className="h-5 w-5" />
                        Delete Course?
                    </DialogTitle>
                    <DialogDescription>
                        Course: &quot;{course.title}&quot; <br />
                        Enrollments: {activeEnrollments} students
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4 text-sm text-gray-600">
                    <p className="text-red-700 font-medium">WARNING: Deleting this course will:</p>
                    <ul className="list-disc pl-5 space-y-1 text-red-600">
                        <li>Soft-delete the course</li>
                        <li>Remove from all views except &quot;Deleted&quot; tab</li>
                        <li>Enrolled students will lose access to course content</li>
                    </ul>
                    <p className="text-gray-500 text-xs">
                        You can restore this course from the &quot;Deleted&quot; tab if needed.
                    </p>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
                    <Button variant="destructive" onClick={onConfirm} disabled={loading}>
                        {loading ? 'Deleting...' : 'Delete Course'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
