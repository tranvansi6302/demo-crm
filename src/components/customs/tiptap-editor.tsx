import { Color } from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import TextAlign from '@tiptap/extension-text-align'
import { TextStyle } from '@tiptap/extension-text-style'
import Underline from '@tiptap/extension-underline'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { ResizableImage } from 'tiptap-extension-resizable-image'
import {
    AlignCenter,
    AlignJustify,
    AlignLeft,
    AlignRight,
    Bold,
    ChevronDown,
    Heading1,
    Heading2,
    Heading3,
    Heading4,
    Heading5,
    Heading6,
    Highlighter,
    Image as ImageIcon,
    Italic,
    Link as LinkIcon,
    List,
    ListOrdered,
    Quote,
    Redo,
    Strikethrough,
    Underline as UnderlineIcon,
    Undo,
    Upload
} from 'lucide-react'
import { useEffect, useState } from 'react'
import 'tiptap-extension-resizable-image/styles.css'

import { CustomButton } from '~/components/customs/cus-button'
import {
    CustomDialog,
    CustomDialogContent,
    CustomDialogFooter,
    CustomDialogHeader,
    CustomDialogTitle,
    CustomDialogTrigger
} from '~/components/customs/cus-dialog'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { cn } from '~/utils/cns'

const ImageDialog = ({ editor }: { editor: any }) => {
    const [open, setOpen] = useState(false)
    const [tab, setTab] = useState<'upload' | 'url'>('upload')
    const [url, setUrl] = useState('')
    const [file, setFile] = useState<File | null>(null)

    const handleInsert = () => {
        if (tab === 'url' && url) {
            editor.chain().focus().setResizableImage({ src: url }).run()
            setOpen(false)
            setUrl('')
        } else if (tab === 'upload' && file) {
            const reader = new FileReader()
            reader.onload = (e) => {
                const result = e.target?.result as string
                if (result) {
                    editor.chain().focus().setResizableImage({ src: result }).run()
                    setOpen(false)
                    setFile(null)
                }
            }
            reader.readAsDataURL(file)
        }
    }

    return (
        <CustomDialog open={open} onOpenChange={setOpen}>
            {/* <CustomDialogTrigger asChild>
                <button className='p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700' title='Image'>
                    <ImageIcon className='w-4 h-4' />
                </button>
            </CustomDialogTrigger> */}
            <CustomDialogContent className='max-w-md'>
                <CustomDialogHeader>
                    <CustomDialogTitle>Insert Image</CustomDialogTitle>
                </CustomDialogHeader>
                <div className='flex gap-2 mb-4'>
                    <CustomButton mode={tab === 'upload' ? 'default' : 'outline'} onClick={() => setTab('upload')} size='sm'>
                        <Upload className='w-4 h-4 mr-2' /> Upload
                    </CustomButton>
                    <CustomButton mode={tab === 'url' ? 'default' : 'outline'} onClick={() => setTab('url')} size='sm'>
                        <LinkIcon className='w-4 h-4 mr-2' /> URL
                    </CustomButton>
                </div>

                <div className='flex flex-col gap-4'>
                    {tab === 'upload' ? (
                        <div className='grid w-full items-center gap-1.5'>
                            <CustomLabel htmlFor='image-upload'>Upload Image</CustomLabel>
                            <CustomInput
                                id='image-upload'
                                type='file'
                                name='image-upload'
                                accept='image/*'
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                            />
                        </div>
                    ) : (
                        <div className='grid w-full items-center gap-1.5'>
                            <CustomLabel htmlFor='image-url'>Image URL</CustomLabel>
                            <CustomInput
                                id='image-url'
                                type='url'
                                placeholder='https://example.com/image.jpg'
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                            />
                        </div>
                    )}
                </div>

                <CustomDialogFooter>
                    <CustomButton mode='outline' onClick={() => setOpen(false)}>
                        Cancel
                    </CustomButton>
                    <CustomButton onClick={handleInsert}>Insert</CustomButton>
                </CustomDialogFooter>
            </CustomDialogContent>
        </CustomDialog>
    )
}

const LinkDialog = ({ editor }: { editor: any }) => {
    const [open, setOpen] = useState(false)
    const [url, setUrl] = useState('')

    const handleOpen = () => {
        const previousUrl = editor.getAttributes('link').href
        setUrl(previousUrl || '')
        setOpen(true)
    }

    const handleSave = () => {
        if (url === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run()
        } else {
            editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
        }
        setOpen(false)
    }

    return (
        <CustomDialog open={open} onOpenChange={setOpen}>
            <CustomDialogTrigger asChild>
                <button
                    onClick={handleOpen}
                    className={cn(
                        'p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700',
                        editor.isActive('link') ? 'bg-gray-200 dark:bg-gray-700 text-blue-600' : ''
                    )}
                    title='Link'
                >
                    <LinkIcon className='w-4 h-4' />
                </button>
            </CustomDialogTrigger>
            <CustomDialogContent className='max-w-sm'>
                <CustomDialogHeader>
                    <CustomDialogTitle>Insert Link</CustomDialogTitle>
                </CustomDialogHeader>
                <div className='grid w-full items-center gap-1.5'>
                    <CustomLabel htmlFor='link-url'>URL</CustomLabel>
                    <CustomInput
                        id='link-url'
                        type='url'
                        placeholder='https://example.com'
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                    />
                </div>
                <CustomDialogFooter>
                    <CustomButton mode='outline' onClick={() => setOpen(false)}>
                        Cancel
                    </CustomButton>
                    <CustomButton onClick={handleSave}>Save</CustomButton>
                </CustomDialogFooter>
            </CustomDialogContent>
        </CustomDialog>
    )
}

const MenuBar = ({ editor }: { editor: any }) => {
    if (!editor) {
        return null
    }

    const activeAlign = () => {
        if (editor.isActive({ textAlign: 'center' })) return <AlignCenter className='w-4 h-4' />
        if (editor.isActive({ textAlign: 'right' })) return <AlignRight className='w-4 h-4' />
        if (editor.isActive({ textAlign: 'justify' })) return <AlignJustify className='w-4 h-4' />
        return <AlignLeft className='w-4 h-4' />
    }

    const activeFontSize = () => {
        const currentSize = editor.getAttributes('textStyle').fontSize
        if (currentSize) {
            return <span className='text-sm font-medium'>{currentSize}</span>
        }
        return <span className='text-sm font-medium'>Font size</span>
    }

    const setFontSize = (size: string) => {
        editor.chain().focus().setMark('textStyle', { fontSize: size }).run()
    }

    const fontSizes = ['12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px']

    return (
        <div className='flex flex-wrap gap-1 p-2 border-b bg-gray-50 dark:bg-gray-800 dark:border-gray-700 items-center'>
            <div className='flex items-center gap-1'>
                <CustomDropdownMenu>
                    <CustomDropdownMenuTrigger asChild>
                        <button className='flex items-center gap-1 p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-sm font-medium'>
                            {editor.isActive('heading', { level: 1 })
                                ? 'Heading 1'
                                : editor.isActive('heading', { level: 2 })
                                ? 'Heading 2'
                                : editor.isActive('heading', { level: 3 })
                                ? 'Heading 3'
                                : editor.isActive('heading', { level: 4 })
                                ? 'Heading 4'
                                : editor.isActive('heading', { level: 5 })
                                ? 'Heading 5'
                                : editor.isActive('heading', { level: 6 })
                                ? 'Heading 6'
                                : 'Văn bản'}
                            <ChevronDown className='w-3 h-3' />
                        </button>
                    </CustomDropdownMenuTrigger>
                    <CustomDropdownMenuContent onCloseAutoFocus={(e) => e.preventDefault()} className='max-h-60 overflow-y-auto'>
                        <CustomDropdownMenuItem onSelect={() => editor.chain().focus().setParagraph().run()}>
                            Văn bản
                        </CustomDropdownMenuItem>
                        <CustomDropdownMenuItem onSelect={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>
                            <Heading1 className='w-4 h-4 mr-2' /> Heading 1
                        </CustomDropdownMenuItem>
                        <CustomDropdownMenuItem onSelect={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
                            <Heading2 className='w-4 h-4 mr-2' /> Heading 2
                        </CustomDropdownMenuItem>
                        <CustomDropdownMenuItem onSelect={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
                            <Heading3 className='w-4 h-4 mr-2' /> Heading 3
                        </CustomDropdownMenuItem>
                        <CustomDropdownMenuItem onSelect={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}>
                            <Heading4 className='w-4 h-4 mr-2' /> Heading 4
                        </CustomDropdownMenuItem>
                        <CustomDropdownMenuItem onSelect={() => editor.chain().focus().toggleHeading({ level: 5 }).run()}>
                            <Heading5 className='w-4 h-4 mr-2' /> Heading 5
                        </CustomDropdownMenuItem>
                        <CustomDropdownMenuItem onSelect={() => editor.chain().focus().toggleHeading({ level: 6 }).run()}>
                            <Heading6 className='w-4 h-4 mr-2' /> Heading 6
                        </CustomDropdownMenuItem>
                    </CustomDropdownMenuContent>
                </CustomDropdownMenu>
            </div>

            <div className='w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1' />

            <button
                type='button'
                onClick={() => editor.chain().focus().toggleBold().run()}
                disabled={!editor.can().chain().focus().toggleBold().run()}
                className={cn(
                    'p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700',
                    editor.isActive('bold') ? 'bg-gray-200 dark:bg-gray-700 text-blue-600' : ''
                )}
                title='Bold'
            >
                <Bold className='w-4 h-4' />
            </button>
            <button
                type='button'
                onClick={() => editor.chain().focus().toggleItalic().run()}
                disabled={!editor.can().chain().focus().toggleItalic().run()}
                className={cn(
                    'p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700',
                    editor.isActive('italic') ? 'bg-gray-200 dark:bg-gray-700 text-blue-600' : ''
                )}
                title='Italic'
            >
                <Italic className='w-4 h-4' />
            </button>
            <button
                type='button'
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                disabled={!editor.can().chain().focus().toggleUnderline().run()}
                className={cn(
                    'p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700',
                    editor.isActive('underline') ? 'bg-gray-200 dark:bg-gray-700 text-blue-600' : ''
                )}
                title='Underline'
            >
                <UnderlineIcon className='w-4 h-4' />
            </button>
            <button
                type='button'
                onClick={() => editor.chain().focus().toggleStrike().run()}
                disabled={!editor.can().chain().focus().toggleStrike().run()}
                className={cn(
                    'p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700',
                    editor.isActive('strike') ? 'bg-gray-200 dark:bg-gray-700 text-blue-600' : ''
                )}
                title='Strike'
            >
                <Strikethrough className='w-4 h-4' />
            </button>

            <div className='w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1' />

            <button
                type='button'
                onClick={() => editor.chain().focus().toggleHighlight().run()}
                disabled={!editor.can().chain().focus().toggleHighlight().run()}
                className={cn(
                    'p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700',
                    editor.isActive('highlight') ? 'bg-gray-200 dark:bg-gray-700 text-blue-600' : ''
                )}
                title='Highlight'
            >
                <Highlighter className='w-4 h-4' />
            </button>

            <div className='flex items-center gap-1 border-gray-300 dark:border-gray-600 px-1 mx-1'>
                <input
                    type='color'
                    onInput={(event) =>
                        editor
                            .chain()
                            .focus()
                            .setColor((event.target as HTMLInputElement).value)
                            .run()
                    }
                    value={editor.getAttributes('textStyle').color || '#000000'}
                    className='w-6 h-6 p-0 border-0 rounded cursor-pointer'
                    title='Text Color'
                />
            </div>

            <div className='w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1' />

            <CustomDropdownMenu>
                <CustomDropdownMenuTrigger asChild>
                    <button className='p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700' title='Alignment'>
                        {activeAlign()}
                    </button>
                </CustomDropdownMenuTrigger>
                <CustomDropdownMenuContent onCloseAutoFocus={(e) => e.preventDefault()}>
                    <CustomDropdownMenuItem onSelect={() => editor.chain().focus().setTextAlign('left').run()}>
                        <AlignLeft className='w-4 h-4 mr-2' /> Left
                    </CustomDropdownMenuItem>
                    <CustomDropdownMenuItem onSelect={() => editor.chain().focus().setTextAlign('center').run()}>
                        <AlignCenter className='w-4 h-4 mr-2' /> Center
                    </CustomDropdownMenuItem>
                    <CustomDropdownMenuItem onSelect={() => editor.chain().focus().setTextAlign('right').run()}>
                        <AlignRight className='w-4 h-4 mr-2' /> Right
                    </CustomDropdownMenuItem>
                    <CustomDropdownMenuItem onSelect={() => editor.chain().focus().setTextAlign('justify').run()}>
                        <AlignJustify className='w-4 h-4 mr-2' /> Justify
                    </CustomDropdownMenuItem>
                </CustomDropdownMenuContent>
            </CustomDropdownMenu>

            <CustomDropdownMenu>
                <CustomDropdownMenuTrigger asChild>
                    <button className='p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700' title='List'>
                        <List className='w-4 h-4' />
                    </button>
                </CustomDropdownMenuTrigger>
                <CustomDropdownMenuContent onCloseAutoFocus={(e) => e.preventDefault()}>
                    <CustomDropdownMenuItem onSelect={() => editor.chain().focus().toggleBulletList().run()}>
                        <List className='w-4 h-4 mr-2' /> Bullet List
                    </CustomDropdownMenuItem>
                    <CustomDropdownMenuItem onSelect={() => editor.chain().focus().toggleOrderedList().run()}>
                        <ListOrdered className='w-4 h-4 mr-2' /> Ordered List
                    </CustomDropdownMenuItem>
                </CustomDropdownMenuContent>
            </CustomDropdownMenu>

            <CustomDropdownMenu>
                <CustomDropdownMenuTrigger asChild>
                    <button
                        className='flex items-center gap-1 p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700'
                        title='Font Size'
                    >
                        {activeFontSize()}
                        <ChevronDown className='w-3 h-3' />
                    </button>
                </CustomDropdownMenuTrigger>
                <CustomDropdownMenuContent onCloseAutoFocus={(e) => e.preventDefault()}>
                    {fontSizes.map((size) => (
                        <CustomDropdownMenuItem
                            key={size}
                            onSelect={() => setFontSize(size)}
                            className={cn(
                                editor.isActive('textStyle', { fontSize: size })
                                    ? 'bg-gray-200 dark:bg-gray-700 text-blue-600'
                                    : ''
                            )}
                        >
                            {size}
                        </CustomDropdownMenuItem>
                    ))}
                </CustomDropdownMenuContent>
            </CustomDropdownMenu>

            <button
                type='button'
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                className={cn(
                    'p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700',
                    editor.isActive('blockquote') ? 'bg-gray-200 dark:bg-gray-700 text-blue-600' : ''
                )}
                title='Blockquote'
            >
                <Quote className='w-4 h-4' />
            </button>

            <div className='w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1' />

            <LinkDialog editor={editor} />
            <ImageDialog editor={editor} />

            <div className='ml-auto flex items-center gap-1'>
                <button
                    type='button'
                    onClick={() => editor.chain().focus().undo().run()}
                    disabled={!editor.can().chain().focus().undo().run()}
                    className='p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50'
                    title='Undo'
                >
                    <Undo className='w-4 h-4' />
                </button>
                <button
                    type='button'
                    onClick={() => editor.chain().focus().redo().run()}
                    disabled={!editor.can().chain().focus().redo().run()}
                    className='p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50'
                    title='Redo'
                >
                    <Redo className='w-4 h-4' />
                </button>
            </div>
        </div>
    )
}

interface TipTapEditorProps {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
}

// Define CustomTextStyle to support fontSize
const CustomTextStyle = TextStyle.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            fontSize: {
                default: null,
                parseHTML: (element) => element.style.fontSize,
                renderHTML: (attributes) => {
                    if (!attributes.fontSize) {
                        return {}
                    }
                    return {
                        style: `font-size: ${attributes.fontSize}`
                    }
                }
            }
        }
    }
})

export const TipTapEditor = ({ value, onChange, placeholder, className }: TipTapEditorProps) => {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Placeholder.configure({
                placeholder: placeholder || 'Write something...'
            }),
            ResizableImage.configure({
                defaultWidth: 400,
                defaultHeight: 300
            }),
            Link.configure({
                openOnClick: false,
                autolink: true,
                HTMLAttributes: {
                    class: 'cursor-pointer text-blue-600 underline hover:text-blue-800'
                }
            }),
            Underline,
            Highlight,
            TextAlign.configure({
                types: ['heading', 'paragraph']
            }),
            CustomTextStyle,
            Color
        ],
        content: value,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML())
        },
        editorProps: {
            attributes: {
                class: 'prose dark:prose-invert max-w-none focus:outline-none min-h-[150px] p-4 tiptap'
            }
        }
    })

    // Update content if value changes externally (and not just focused)
    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            // Only update if content is really different preventing cursor jumping
            // A simple check might not be enough for complex workflows but works for basic usage
            if (editor.getText() === '' && value === '') return
            // Ideally we shouldn't force update if user is typing, but for React Controlled component pattern:
            // We can check if focused
            if (!editor.isFocused) {
                editor.commands.setContent(value)
            }
        }
    }, [value, editor])

    return (
        <div className={cn('flex flex-col border border-gray-200 rounded overflow-hidden bg-white dark:bg-gray-900', className)}>
            <style>{`
                .tiptap ul {
                    list-style-type: disc !important;
                    padding-left: 1.5rem !important;
                }
                .tiptap ol {
                    list-style-type: decimal !important;
                    padding-left: 1.5rem !important;
                }
                .tiptap blockquote {
                    border-left: 4px solid #e5e7eb;
                    padding-left: 1rem;
                    margin-left: 0;
                    margin-right: 0;
                    font-style: italic;
                    color: #4b5563;
                }
                .tiptap a {
                    color: #2563eb !important;
                    text-decoration: underline !important;
                    cursor: pointer !important;
                }
                .tiptap h1 {
                    font-size: 2.25em !important;
                    font-weight: bold !important;
                    line-height: 1.1;
                    margin-top: 0.5rem;
                    margin-bottom: 0.5rem;
                }
                .tiptap h2 {
                    font-size: 1.875em !important;
                    font-weight: bold !important;
                    margin-top: 0.5rem;
                    margin-bottom: 0.5rem;
                }
                .tiptap h3 {
                    font-size: 1.5em !important;
                    font-weight: bold !important;
                    margin-top: 0.5rem;
                    margin-bottom: 0.5rem;
                }
                .tiptap h4 {
                    font-size: 1.25em !important;
                    font-weight: bold !important;
                    margin-top: 0.5rem;
                    margin-bottom: 0.5rem;
                }
                .tiptap h5 {
                    font-size: 1.125em !important;
                    font-weight: bold !important;
                    margin-top: 0.5rem;
                    margin-bottom: 0.5rem;
                }
                .tiptap h6 {
                    font-size: 1em !important;
                    font-weight: bold !important;
                    margin-top: 0.5rem;
                    margin-bottom: 0.5rem;
                }
            `}</style>
            <MenuBar editor={editor} />
            <div className='flex-1 overflow-y-auto'>
                <EditorContent editor={editor} className='h-full' />
            </div>
        </div>
    )
}
