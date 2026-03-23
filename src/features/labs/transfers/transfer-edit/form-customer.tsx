// import { useFormContext } from 'react-hook-form'
// import { CustomInput } from '~/components/customs/cus-input'
// import { CustomLabel } from '~/components/customs/cus-label'
// import { Input } from '~/shadcn/input'
// import { formatDate } from '~/utils/format'

// interface FormReceiptProps {
//     isView?: boolean
// }

// function FormReceipt({ isView = false }: FormReceiptProps) {
//     const {
//         register,
//         formState: { errors },
//         watch
//     } = useFormContext()

//     const DateInputMask = ({
//         value,
//         onChange,
//         placeholder,
//         className,
//         name,
//         disabled = false
//     }: {
//         value?: string
//         onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
//         placeholder?: string
//         className?: string
//         name?: string
//         disabled?: boolean
//     }) => {
//         const handleInput = (e: React.FormEvent<HTMLInputElement>) => {
//             const input = e.currentTarget
//             let v = input.value.replace(/\D/g, '')
//             if (v.length > 8) v = v.slice(0, 8)
//             if (v.length > 4) {
//                 v = `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`
//             } else if (v.length > 2) {
//                 v = `${v.slice(0, 2)}/${v.slice(2)}`
//             }
//             input.value = v
//             if (onChange) onChange(e as any)
//         }

//         return (
//             <Input
//                 defaultValue={value}
//                 onInput={handleInput}
//                 disabled={disabled}
//                 maxLength={10}
//                 placeholder={placeholder || 'dd/mm/yyyy'}
//                 className={`h-8 rounded ${className}`}
//                 {...(name ? register(name as any) : {})}
//             />
//         )
//     }

//     return (
//         <div className='bg-white dark:bg-[#18181B] px-4 py-3 rounded  border border-gray-200 dark:border-gray-800 flex gap-3 justify-between'>
//             <h2 className='leading-8 font-semibold text-gray-700 dark:text-gray-300 w-[200px]'>Thông tin lưu trữ:</h2>
//             <div className=' grid grid-cols-1 md:grid-cols-3 gap-4 flex-1'>
//                 <div className='flex gap-2 items-center'>
//                     <CustomLabel className='whitespace-nowrap min-w-20'>Số tài liệu</CustomLabel>
//                     {isView ? (
//                         <div className='flex-1 text-gray-700'>{watch('documentNo') || '--'}</div>
//                     ) : (
//                         <CustomInput
//                             placeholder='Nhập số tài liệu...'
//                             className='h-8'
//                             name='documentNo'
//                             register={register}
//                             disabled={isView}
//                         />
//                     )}
//                 </div>
//                 <div className='flex gap-2 items-center'>
//                     <CustomLabel className='whitespace-nowrap min-w-[90px]'>Lần ban hành</CustomLabel>
//                     {isView ? (
//                         <div className='flex-1 text-gray-700'>{watch('version') || '--'}</div>
//                     ) : (
//                         <CustomInput
//                             placeholder='Nhập lần ban hành...'
//                             className='h-8'
//                             name='version'
//                             register={register}
//                             disabled={isView}
//                         />
//                     )}
//                 </div>
//                 <div className='flex gap-2 items-center'>
//                     <CustomLabel className='whitespace-nowrap min-w-[90px]'>Ngày hiệu lực</CustomLabel>
//                     {isView ? (
//                         <div className='flex-1 text-gray-700'>
//                             {watch('effectiveDate') ? formatDate(Number(watch('effectiveDate'))) : '--'}
//                         </div>
//                     ) : (
//                         <DateInputMask disabled={isView} className='h-8' placeholder='dd/mm/yyyy' name='effectiveDate' />
//                     )}
//                 </div>
//             </div>
//         </div>
//     )
// }

// export default FormReceipt
