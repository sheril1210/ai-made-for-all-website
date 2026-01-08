'use client'

import { useRef, useState, useEffect } from 'react'
import {
    Bold,
    Italic,
    List,
    ListOrdered,
    Link as LinkIcon,
    Image as ImageIcon,
    Heading1,
    Heading2,
    Undo,
    Redo,
    Underline as UnderlineIcon,
} from 'lucide-react'
import { uploadImage } from '@/lib/storage/upload'
import { cn } from '@/lib/utils'

interface RichTextEditorProps {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    minHeight?: string
}

export function RichTextEditor({
    value,
    onChange,
    placeholder,
    minHeight = '300px',
}: RichTextEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null)
    const [isFocused, setIsFocused] = useState(false)
    const isInternalUpdate = useRef(false)

    // Sync external value with editor content
    useEffect(() => {
        if (editorRef.current && !isInternalUpdate.current) {
            const currentHTML = editorRef.current.innerHTML
            if (currentHTML !== value && (value !== '' || currentHTML !== '<p><br></p>')) {
                editorRef.current.innerHTML = value || '<p><br></p>'
            }
        }
        isInternalUpdate.current = false
    }, [value])

    // Set default paragraph separator on mount
    useEffect(() => {
        document.execCommand('defaultParagraphSeparator', false, 'p')
    }, [])

    const execCommand = (command: string, valueProp?: string) => {
        if (!editorRef.current) return

        editorRef.current.focus()

        if (command === 'insertUnorderedList' || command === 'insertOrderedList') {
            document.execCommand(command, false, valueProp)
        } else {
            document.execCommand(command, false, valueProp)
        }

        handleInput()
    }

    const handleInput = () => {
        if (editorRef.current) {
            const html = editorRef.current.innerHTML
            isInternalUpdate.current = true

            // Normalize empty states for parent
            const isEmpty = html === '' || html === '<p><br></p>' || html === '<br>' || html === '<div><br></div>' || html === '<div></div>'
            onChange(isEmpty ? '' : html)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Tab') {
            e.preventDefault()
            document.execCommand('insertHTML', false, '&nbsp;&nbsp;&nbsp;&nbsp;')
        }

        if (e.ctrlKey || e.metaKey) {
            switch (e.key.toLowerCase()) {
                case 'b':
                    e.preventDefault()
                    execCommand('bold')
                    break
                case 'i':
                    e.preventDefault()
                    execCommand('italic')
                    break
                case 'u':
                    e.preventDefault()
                    execCommand('underline')
                    break
                case 'z':
                    e.preventDefault()
                    if (e.shiftKey) execCommand('redo')
                    else execCommand('undo')
                    break
            }
        }
    }

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault()
        const text = e.clipboardData.getData('text/plain')

        if (text.match(/\.(jpeg|jpg|gif|png|webp)$/) != null) {
            execCommand('insertImage', text)
        } else {
            const selection = window.getSelection()
            if (selection && selection.rangeCount > 0) {
                const range = selection.getRangeAt(0)
                range.deleteContents()
                range.insertNode(document.createTextNode(text))
                range.collapse(false)
            }
        }
    }

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const result = await uploadImage(file, 'module-images')
        if (result.success) {
            execCommand('insertImage', result.url)
        } else {
            alert(result.error || 'Failed to upload image')
        }
    }

    const fileInputRef = useRef<HTMLInputElement>(null)

    return (
        <div
            className={cn(
                "border rounded-xl overflow-hidden bg-white transition-all duration-200 flex flex-col",
                isFocused ? "ring-4 ring-indigo-500/10 border-indigo-500 shadow-lg" : "border-slate-200 shadow-sm"
            )}
            style={{ minHeight }}
        >
            {/* Toolbar */}
            <div className="flex flex-wrap gap-1 p-2 bg-slate-50 border-b border-slate-100 sticky top-0 z-10">
                <ToolbarButton
                    onClick={() => execCommand('bold')}
                    title="Bold (Ctrl+B)"
                    icon={<Bold size={16} />}
                />
                <ToolbarButton
                    onClick={() => execCommand('italic')}
                    title="Italic (Ctrl+I)"
                    icon={<Italic size={16} />}
                />
                <ToolbarButton
                    onClick={() => execCommand('underline')}
                    title="Underline (Ctrl+U)"
                    icon={<UnderlineIcon size={16} />}
                />

                <div className="w-px h-6 bg-slate-200 mx-1 self-center" />

                <ToolbarButton
                    onClick={() => execCommand('insertUnorderedList')}
                    title="Bullet List"
                    icon={<List size={16} />}
                />
                <ToolbarButton
                    onClick={() => execCommand('insertOrderedList')}
                    title="Numbered List"
                    icon={<ListOrdered size={16} />}
                />

                <div className="w-px h-6 bg-slate-200 mx-1 self-center" />

                <ToolbarButton
                    onClick={() => execCommand('formatBlock', 'h1')}
                    title="Heading 1"
                    icon={<Heading1 size={16} />}
                />
                <ToolbarButton
                    onClick={() => execCommand('formatBlock', 'h2')}
                    title="Heading 2"
                    icon={<Heading2 size={16} />}
                />

                <div className="w-px h-6 bg-slate-200 mx-1 self-center" />

                <ToolbarButton
                    onClick={() => {
                        const url = prompt('Enter the link URL:')
                        if (url) execCommand('createLink', url)
                    }}
                    title="Add Link"
                    icon={<LinkIcon size={16} />}
                />
                <ToolbarButton
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload Image"
                    icon={<ImageIcon size={16} />}
                />
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageUpload}
                />

                <div className="w-px h-6 bg-slate-200 mx-1 self-center" />

                <ToolbarButton
                    onClick={() => execCommand('undo')}
                    title="Undo (Ctrl+Z)"
                    icon={<Undo size={16} />}
                />
                <ToolbarButton
                    onClick={() => execCommand('redo')}
                    title="Redo (Ctrl+Shift+Z)"
                    icon={<Redo size={16} />}
                />
            </div>

            {/* Editable Area */}
            <div
                ref={editorRef}
                contentEditable
                onInput={handleInput}
                onKeyDown={handleKeyDown}
                onFocus={() => setIsFocused(true)}
                onBlur={() => {
                    setIsFocused(false)
                    handleInput()
                }}
                onPaste={handlePaste}
                className="p-6 focus:outline-none overflow-y-auto overflow-x-hidden flex-1 text-slate-700 font-medium editor-content"
                data-placeholder={placeholder}
            />

            <style jsx>{`
                .editor-content {
                    min-height: 200px;
                    line-height: 1.6;
                    color: #334155;
                }
                .editor-content:empty:before {
                    content: attr(data-placeholder);
                    color: #94a3b8;
                    cursor: text;
                    font-style: italic;
                    font-weight: 500;
                    font-size: 0.875rem;
                    pointer-events: none;
                }
                .editor-content p {
                    margin-bottom: 1rem;
                }
                .editor-content ul {
                    list-style-type: disc !important;
                    list-style-position: outside !important;
                    padding-left: 2rem !important;
                    margin: 1rem 0 !important;
                    display: block !important;
                }
                .editor-content ol {
                    list-style-type: decimal !important;
                    list-style-position: outside !important;
                    padding-left: 2rem !important;
                    margin: 1rem 0 !important;
                    display: block !important;
                }
                .editor-content li {
                    display: list-item !important;
                    margin-bottom: 0.25rem !important;
                }
                .editor-content h1 {
                    font-size: 1.875rem;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 1.5rem 0 1rem 0;
                }
                .editor-content h2 {
                    font-size: 1.5rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin: 1.25rem 0 0.75rem 0;
                }
                .editor-content b, .editor-content strong {
                    font-weight: 700;
                    color: #0f172a;
                }
                .editor-content a {
                    color: #4f46e5;
                    text-decoration: underline;
                }
            `}</style>
        </div>
    )
}

function ToolbarButton({
    onClick,
    icon,
    title,
}: {
    onClick: () => void
    icon: React.ReactNode
    title: string
}) {
    return (
        <button
            type="button"
            onMouseDown={(e) => {
                e.preventDefault() // Prevents focus theft from the editor
                onClick()
            }}
            title={title}
            className="p-2 hover:bg-white hover:text-indigo-600 hover:shadow-sm rounded-lg transition-all text-slate-500 flex items-center justify-center min-w-[36px] h-[36px]"
        >
            {icon}
        </button>
    )
}
