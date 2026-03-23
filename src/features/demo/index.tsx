import { quotationApi } from '../labs/quotations/quotation.api'

// Helper function để làm sạch và decode base64
const base64ToBlob = (base64: string, mimeType: string): Blob => {
    // Loại bỏ data URL prefix nếu có (ví dụ: "data:application/...;base64,")
    const base64Data = base64.includes(',') ? base64.split(',')[1] : base64

    // Loại bỏ whitespace và các ký tự không hợp lệ
    const cleanBase64 = base64Data.trim().replace(/\s/g, '')

    try {
        const byteCharacters = atob(cleanBase64)
        const byteNumbers = new Array(byteCharacters.length)

        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i)
        }

        const byteArray = new Uint8Array(byteNumbers)
        return new Blob([byteArray], { type: mimeType })
    } catch (error) {
        console.error('Lỗi khi decode base64:', error)
        throw new Error('Không thể decode base64 string')
    }
}

const downloadBase64File = (base64: string, fileName: string, fileType: string) => {
    const blob = base64ToBlob(base64, fileType)

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)
}

export default function Demo() {
    // 1. Tải NGAY khi gọi API (isdowload = true) - Server trả về binary Blob
    const downloadDirect = async () => {
        const res = await quotationApi.downFile(true)

        // Khi responseType: 'blob', res sẽ là Blob trực tiếp (do interceptor trả về response.data)
        if (!(res instanceof Blob)) {
            console.error('Lỗi: Response không phải là Blob', res)
            throw new Error('Dữ liệu trả về không đúng định dạng')
        }

        const blob = res
        const fileName = 'HDtemplate.docx'
        const mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

        // Tạo Blob với MIME type đúng (nếu blob chưa có type)
        const finalBlob = blob.type ? blob : new Blob([blob], { type: mimeType })

        const url = URL.createObjectURL(finalBlob)

        const a = document.createElement('a')
        a.href = url
        a.download = fileName
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)

        URL.revokeObjectURL(url)
    }

    // 2. Chỉ tải khi cần (isdowload = false → base64)
    const downloadFromBase64 = async () => {
        const res = await quotationApi.downFile(false)
        console.log(res)

        // Kiểm tra cấu trúc response
        const data = res && typeof res === 'object' && 'data' in res ? res.data : res
        const { fileName, fileType, fileData } = data

        downloadBase64File(fileData, fileName, fileType)
    }

    return (
        <div className='min-h-screen flex items-center justify-center bg-gray-50'>
            <div className='w-full max-w-md rounded-2xl bg-white shadow-lg p-6 space-y-4'>
                <h2 className='text-lg font-semibold text-gray-800'>Tải file báo giá</h2>

                <p className='text-sm text-gray-500'>Chọn cách tải file theo nhu cầu sử dụng</p>

                <button
                    onClick={downloadDirect}
                    className='w-full rounded-xl bg-blue-600 px-4 py-2.5 text-white font-medium
                               hover:bg-blue-700 transition'
                >
                    ⬇️ Tải ngay (download trực tiếp)
                </button>

                <button
                    onClick={downloadFromBase64}
                    className='w-full rounded-xl border border-blue-600 px-4 py-2.5
                               text-blue-600 font-medium hover:bg-blue-50 transition'
                >
                    📄 Tải khi cần (base64)
                </button>
            </div>
        </div>
    )
}
