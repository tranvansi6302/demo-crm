import { Check, ShieldMinus, Trash2, X } from 'lucide-react' // Giả sử dùng lucide-react, thay đổi nếu khác
import { cn } from '~/utils/cns'
import LangText from './lang-text'

interface TableStatusProps {
    isActive: boolean | number // Đầu vào: true/1 -> active, false/0 -> inactive,
    isEm?: boolean
}

export default function TableStatus({ isActive, isEm }: TableStatusProps) {
    // Chuyển đổi isActive thành số nguyên để dễ dàng so sánh
    const statusValue = Number(isActive)

    let icon
    let text
    let textColor

    switch (statusValue) {
        case 1: // Trạng thái 1: Hoạt động (Tương đương với true )
            icon = <Check className='size-3.5' />
            text = isEm ? <span>Đang làm việc</span> : <LangText langKey='ERP_COMMON_ACTIVE' />
            textColor = 'text-green-600'
            break
        case 0: // Trạng thái 0: Không hoạt động (Tương đương với false )
            icon = <X className='size-3.5' />
            text = isEm ? <span>Ngừng làm việc</span> : <LangText langKey='ERP_COMMON_INACTIVE' />
            textColor = 'text-gray-500'
            break
        case 2: // Trạng thái 2: Đã xóa (Trạng thái mới)
            icon = <ShieldMinus className='size-3.5' /> // Sử dụng icon Thùng rác
            text = isEm ? <span>Đã xóa</span> : <span>Đã xóa</span>
            textColor = 'text-red-500' // Màu đỏ cho trạng thái đã xóa
            break
        default: // Mặc định cho trường hợp không xác định
            icon = <X className='size-3.5' />
            text = <span>Không rõ</span>
            textColor = 'text-gray-400'
            break
    }

    return (
        <div className={cn('font-medium flex items-center gap-2', textColor)}>
            {icon}
            {/* Chỉ 1 text duy nhất */}
            {text}
        </div>
    )
}

// export default function TableStatus({ isActive, isEm }: TableStatusProps) {
//     const active = Boolean(isActive) // Boolean() sẽ convert 1/true -> true, 0/false -> false
//     return (
//         <div className={cn('font-medium flex items-center gap-2', active ? 'text-green-600' : 'text-gray-500')}>
//             {active ? (
//                 <>
//                     <Check className='size-3.5' />

//                     {/* Chỉ 1 text duy nhất */}
//                     {isEm ? <span>Đang làm việc</span> : <LangText langKey='ERP_COMMON_ACTIVE' />}
//                 </>
//             ) : (
//                 <>
//                     <X className='size-3.5' />

//                     {/* Chỉ 1 text duy nhất */}
//                     {isEm ? <span>Ngừng làm việc</span> : <LangText langKey='ERP_COMMON_INACTIVE' />}
//                 </>
//             )}
//         </div>
//     )
// }
