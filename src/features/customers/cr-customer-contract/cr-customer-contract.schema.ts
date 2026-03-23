import { z } from 'zod'
import { useTrans } from '~/hooks/use-trans'

// Các hàm tiền xử lý (Preprocessing utilities)
const normalizeSelect = (msg: string) =>
    z.preprocess((val) => {
        const num = Number(val)
        return isNaN(num) ? 0 : num
    }, z.number().min(1, msg))

const normalizeDate = (msg: string) =>
    z.preprocess((val) => {
        const num = Number(val)
        return isNaN(num) ? 0 : num
    }, z.number().min(1, msg))

const optionalNumber = () =>
    z.preprocess((val) => {
        if (val === '' || val === null || val === undefined) return undefined

        const num = Number(val)
        return isNaN(num) ? undefined : num
    }, z.number().optional())

// Schema xác thực Hợp đồng khách hàng (Customer Contract Validation Schema)
export const contractSchema = () => {
    const t = useTrans()

    return z.object({
        // customerId: normalizeSelect(t('Vui lòng chọn khách hàng')),

        contractNumber: z
            .string()
            .trim()
            .min(1, t('Vui lòng nhập số hợp đồng'))
            .max(64, t('Số hợp đồng vượt quá 64 ký tự')),

        title: z
            .string()
            .trim()
            .min(1, t('Vui lòng nhập tên hợp đồng'))
            .max(256, t('Tên hợp đồng vượt quá 256 ký tự')),

        startDate: normalizeDate(t('Vui lòng chọn ngày bắt đầu')),

        endDate: normalizeDate(t('Vui lòng chọn ngày kết thúc')),

        notes: z
            .string()
            .trim()
            .max(512, t('Ghi chú vượt quá 512 kí tự'))
            .optional(),

        // contractsTypeId: normalizeSelect(t('Vui lòng chọn loại hợp đồng')),
        supplierId: normalizeSelect(t('Vui lòng chọn nhà cung cấp')),

        isActived: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 1 : val),
            z.coerce.number().default(1)
        ),

        attachmentUrlBase64: z
            .string().optional(),
        // .min(1, t('Vui lòng tải lên tài liệu đính kèm')),

        // Các trường bổ sung mới (New Added Fields)
        employeeId: optionalNumber(), // Người phụ trách
        payMedId: optionalNumber(), // Hình thức thanh toán
        ctPaymentPhase: z.preprocess((val) => (val === '' ? undefined : Number(val)), z.number().optional()), // Đợt thanh toán
        ctPaymentAmount: z.preprocess((val) => (val === '' ? undefined : Number(val)), z.number().optional()), // Số tiền thanh toán
        ctActualPaymentDate: z.preprocess((val) => (val === '' ? undefined : Number(val)), z.number().optional()), // Ngày thanh toán thực tế
        ctInvoiceNumber: z.string().trim().optional(), // Số hóa đơn
        ctInvoiceDate: z.preprocess((val) => (val === '' ? undefined : Number(val)), z.number().optional()) // Ngày hóa đơn

    })
}

export type CustomerContractFormType = z.infer<ReturnType<typeof contractSchema>>;
