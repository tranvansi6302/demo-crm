// import { Check, Globe2 } from 'lucide-react'
// import { useLangStore } from '~/stores/lang.store'
// import { cn } from '~/utils/cns'
// import { CustomButton } from './customs/cus-button'
// import {
//     CustomDropdownMenu,
//     CustomDropdownMenuContent,
//     CustomDropdownMenuItem,
//     CustomDropdownMenuTrigger
// } from './customs/cus-dropdown-menu'
// import LangText from './lang-text'

// export function LangSwitch() {
//     const { lang, setLang } = useLangStore()

//     return (
//         <CustomDropdownMenu modal={false}>
//             <CustomDropdownMenuTrigger asChild>
//                 <CustomButton mode='outline' size='icon' className='scale-95 rounded-full border-none'>
//                     <Globe2 className='size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90' />
//                 </CustomButton>
//             </CustomDropdownMenuTrigger>
//             <CustomDropdownMenuContent align='end'>
//                 <CustomDropdownMenuItem onClick={() => setLang('VI')}>
//                     <LangText langKey='ERP_LANG_VI' />
//                     <Check size={14} className={cn('ms-auto', lang !== 'VI' && 'hidden')} />
//                 </CustomDropdownMenuItem>
//                 <CustomDropdownMenuItem onClick={() => setLang('EN')}>
//                     <LangText langKey='ERP_LANG_EN' />
//                     <Check size={14} className={cn('ms-auto', lang !== 'EN' && 'hidden')} />
//                 </CustomDropdownMenuItem>
//             </CustomDropdownMenuContent>
//         </CustomDropdownMenu>
//     )
// }

export function LangSwitch() {
    return <></>
}
