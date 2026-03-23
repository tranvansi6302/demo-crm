import { useEffect, type RefObject } from 'react'

type UseEnterAsTabOptions = {
    skipSelector?: string // selector để bỏ qua Enter, mặc định: '[data-skip-enter]'
    onSubmitShortcut?: () => void
    onActionShortcut?: () => void
    isActived?: boolean
    additionalShortcuts?: { key: string; action: () => void }[]
}

const KEY_SUBMIT = 'F9' // Ctrl + K để submit
const KEY_ACTION = 'F12' // Ctrl + U để thực hiện hành động chung (ví dụ: đóng modal)
// const KEY_ENTER = 'Enter' // Ctrl + Enter nhảy input

export function useEnterAsTab(formRef: RefObject<HTMLFormElement | null>, options?: UseEnterAsTabOptions) {
    const actived = options?.isActived !== false

    useEffect(() => {
        if (!actived) return
        const formEl = formRef.current
        if (!formEl) return

        const skipSelector = options?.skipSelector || '[data-skip-enter]'

        // --- HANDLER CHO LOGIC ENTER/SHIFT+ENTER MẶC ĐỊNH (Gắn vào FORM) ---
        const handleFormKeydown = (e: KeyboardEvent) => {
            if (!actived) return
            const target = e.target as HTMLElement

            if (e.key === KEY_SUBMIT || e.key === KEY_ACTION) {
                return
            }
            if (e.ctrlKey && e.key === 'Enter') {
                return
            }

            // Check for additional shortcuts key to prevent default form handling if necessary
            if (options?.additionalShortcuts?.some((s) => s.key === e.key)) {
                return
            }

            if (e.key !== 'Enter') return // Chỉ xử lý phím Enter

            const isDropdownOrSkipElement =
                target.matches(skipSelector) ||
                target.closest(
                    '[role="combobox"], [data-combobox], [role="listbox"], [data-dropdown], [data-datepicker], [data-upload]'
                )

            let shouldPreventDefaultAndFocusNext = false

            if (e.shiftKey) {
                // Shift + Enter: Luôn chuyển Tab tiếp theo (Next Input)
                e.preventDefault()
                shouldPreventDefaultAndFocusNext = true
            } else {
                // Enter thường: Chỉ chuyển Tab nếu KHÔNG phải là Dropdown/Combobox/Textarea
                if (target.tagName === 'TEXTAREA' || (target as HTMLInputElement).type === 'submit' || isDropdownOrSkipElement) {
                    return // Bỏ qua, để Enter mở menu/xuống dòng
                }

                // Input thường: Chuyển Tab tiếp theo (Next Input)
                e.preventDefault()
                shouldPreventDefaultAndFocusNext = true
            }

            if (shouldPreventDefaultAndFocusNext) {
                const focusable = Array.from(formEl.querySelectorAll<HTMLElement>('input, select, textarea, button')).filter(
                    (el) => !el.hasAttribute('disabled') && el.tabIndex !== -1
                )

                const index = focusable.indexOf(target)
                if (index > -1 && index < focusable.length - 1) {
                    // Chuyển tới input kế tiếp
                    focusable[index + 1].focus()
                }
            }
        }

        // --- HANDLER CHO LOGIC SHORTCUT PHỨC TẠP (Gắn vào DOCUMENT) ---
        const handleDocumentShortcut = (e: KeyboardEvent) => {
            if (!formEl) return
            if (!actived) return

            if (options?.additionalShortcuts) {
                for (const shortcut of options.additionalShortcuts) {
                    if (e.key === shortcut.key && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault()
                        e.stopPropagation()
                        shortcut.action()
                        return
                    }
                }
            }

            if (e.key === KEY_SUBMIT && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault()
                e.stopPropagation()

                if (options?.onSubmitShortcut) {
                    options.onSubmitShortcut()
                } else {
                    const submitButton = formEl.querySelector('button[type="submit"]') as HTMLButtonElement
                    submitButton?.click()
                }
                return
            }

            if (e.key === KEY_ACTION && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault() // Ngăn DevTools
                e.stopPropagation()

                if (options?.onActionShortcut) {
                    options.onActionShortcut()
                }
                return
            }

            // 3. SHORTCUT: Quay lại Input trước đó (Previous Input) - Ctrl + F12
            // Đã đổi từ Ctrl+Enter sang Ctrl+F12 để tránh xung đột
            if (e.key === KEY_ACTION && e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault()
                e.stopPropagation()

                const target = e.target as HTMLElement // Lấy target để biết vị trí hiện tại

                const focusable = Array.from(formEl.querySelectorAll<HTMLElement>('input, select, textarea, button')).filter(
                    (el) => !el.hasAttribute('disabled') && el.tabIndex !== -1
                )

                const index = focusable.indexOf(target)
                if (index > 0) {
                    // Chỉ quay lại nếu không phải là input đầu tiên
                    focusable[index - 1].focus()
                }

                // else if (options?.onPreviousShortcut) {
                //     // Nếu đã là input đầu tiên, thực hiện hành động quay lại khác (nếu có)
                //     options.onPreviousShortcut()
                // }
                return
            }
        }

        formEl.addEventListener('keydown', handleFormKeydown)

        document.addEventListener('keydown', handleDocumentShortcut)

        return () => {
            formEl.removeEventListener('keydown', handleFormKeydown)
            document.removeEventListener('keydown', handleDocumentShortcut)
        }
    }, [formRef, options, actived])
}
