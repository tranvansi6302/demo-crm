// import { Item, Root as Radio } from '@radix-ui/react-radio-group'
// import { CircleCheck, RotateCcw, Settings } from 'lucide-react'
// import { type SVGProps } from 'react'

// import { IconLayoutCompact } from '~/assets/customs/icon-layout-compact'
// import { IconLayoutDefault } from '~/assets/customs/icon-layout-default'
// import { IconLayoutFull } from '~/assets/customs/icon-layout-full'
// import { IconMenuHorizontal } from '~/assets/customs/icon-menu-horizontal'
// import { IconMenuVertical } from '~/assets/customs/icon-menu-vertical'
// import { IconSidebarFloating } from '~/assets/customs/icon-sidebar-floating'
// import { IconSidebarInset } from '~/assets/customs/icon-sidebar-inset'
// import { IconSidebarSidebar } from '~/assets/customs/icon-sidebar-sidebar'
// import { IconThemeDark } from '~/assets/customs/icon-theme-dark'
// import { IconThemeLight } from '~/assets/customs/icon-theme-light'
// import { IconThemeSystem } from '~/assets/customs/icon-theme-system'
// import { cn } from '~/utils/cns'

// import { type Collapsible, useLayout } from '~/contexts/layout-provider'

// import { CustomButton } from '~/components/customs/cus-button'
// import {
//     CustomSheet,
//     CustomSheetContent,
//     CustomSheetDescription,
//     CustomSheetFooter,
//     CustomSheetHeader,
//     CustomSheetTitle,
//     CustomSheetTrigger
// } from '~/components/customs/cus-sheet'
// import { useSidebar } from '~/components/customs/cus-sidebar'
// import { useTheme } from '~/contexts/theme-provider'

// export function ConfigDrawer() {
//     const { setOpen } = useSidebar()

//     const { resetTheme } = useTheme()
//     const { resetLayout } = useLayout()

//     const handleReset = () => {
//         setOpen(true)

//         resetTheme()
//         resetLayout()
//     }

//     return (
//         <CustomSheet>
//             <CustomSheetTrigger asChild>
//                 <CustomButton
//                     size='icon'
//                     mode='soft'
//                     color={'info'}
//                     aria-label='Open theme settings'
//                     aria-describedby='config-drawer-description'
//                     className='rounded-full size-7'
//                 >
//                     <Settings aria-hidden='true' />
//                 </CustomButton>
//             </CustomSheetTrigger>
//             <CustomSheetContent className='flex flex-col'>
//                 <CustomSheetHeader className='pb-0 text-start'>
//                     <CustomSheetTitle>Cài đặt chủ đề</CustomSheetTitle>
//                     <CustomSheetDescription id='config-drawer-description'>
//                         Điều chỉnh giao diện và bố cục theo sở thích của bạn.
//                     </CustomSheetDescription>
//                 </CustomSheetHeader>
//                 <div className='space-y-6 overflow-y-auto px-4'>
//                     <ThemeConfig />
//                     <MenuConfig />
//                     <SidebarConfig />
//                     <LayoutConfig />
//                 </div>
//                 <CustomSheetFooter className='gap-2'>
//                     <CustomButton color={'error'} onClick={handleReset} aria-label='Reset all settings to default values'>
//                         Reset
//                     </CustomButton>
//                 </CustomSheetFooter>
//             </CustomSheetContent>
//         </CustomSheet>
//     )
// }

// function SectionTitle({
//     title,
//     showReset = false,
//     onReset,
//     className
// }: {
//     title: string
//     showReset?: boolean
//     onReset?: () => void
//     className?: string
// }) {
//     return (
//         <div className={cn('text-muted-foreground mb-2 flex items-center gap-2 text-sm font-semibold', className)}>
//             {title}
//             {showReset && onReset && (
//                 <CustomButton size='icon' mode='soft' className='size-4 rounded-full' onClick={onReset}>
//                     <RotateCcw className='size-3' />
//                 </CustomButton>
//             )}
//         </div>
//     )
// }

// function RadioGroupItem({
//     item,
//     isTheme = false
// }: {
//     item: {
//         value: string
//         label: string
//         icon: (props: SVGProps<SVGSVGElement>) => React.ReactElement
//     }
//     isTheme?: boolean
// }) {
//     return (
//         <Item
//             value={item.value}
//             className={cn('group outline-none', 'transition duration-200 ease-in')}
//             aria-label={`Select ${item.label.toLowerCase()}`}
//             aria-describedby={`${item.value}-description`}
//         >
//             <div
//                 className={cn(
//                     'ring-border relative rounded-[6px] ring-[1px]',
//                     'group-data-[state=checked]:ring-primary group-data-[state=checked]:shadow-2xl',
//                     'group-focus-visible:ring-2'
//                 )}
//                 role='img'
//                 aria-hidden='false'
//                 aria-label={`${item.label} option preview`}
//             >
//                 <CircleCheck
//                     className={cn(
//                         'fill-primary size-6 stroke-white',
//                         'group-data-[state=unchecked]:hidden',
//                         'absolute top-0 right-0 translate-x-1/2 -translate-y-1/2'
//                     )}
//                     aria-hidden='true'
//                 />
//                 <item.icon
//                     className={cn(
//                         !isTheme &&
//                             'stroke-primary fill-primary group-data-[state=unchecked]:stroke-muted-foreground group-data-[state=unchecked]:fill-muted-foreground'
//                     )}
//                     aria-hidden='true'
//                 />
//             </div>
//             <div className='mt-1 text-xs' id={`${item.value}-description`} aria-live='polite'>
//                 {item.label}
//             </div>
//         </Item>
//     )
// }

// function ThemeConfig() {
//     const { defaultTheme, theme, setTheme } = useTheme()
//     return (
//         <div>
//             <SectionTitle title='Theme' showReset={theme !== defaultTheme} onReset={() => setTheme(defaultTheme)} />
//             <Radio
//                 value={theme}
//                 onValueChange={setTheme}
//                 className='grid w-full max-w-md grid-cols-3 gap-4'
//                 aria-label='Select theme preference'
//                 aria-describedby='theme-description'
//             >
//                 {[
//                     {
//                         value: 'system',
//                         label: 'System',
//                         icon: IconThemeSystem
//                     },
//                     {
//                         value: 'light',
//                         label: 'Light',
//                         icon: IconThemeLight
//                     },
//                     {
//                         value: 'dark',
//                         label: 'Dark',
//                         icon: IconThemeDark
//                     }
//                 ].map((item) => (
//                     <RadioGroupItem key={item.value} item={item} isTheme />
//                 ))}
//             </Radio>
//             <div id='theme-description' className='sr-only'>
//                 Choose between system preference, light mode, or dark mode
//             </div>
//         </div>
//     )
// }

// function SidebarConfig() {
//     const { defaultVariant, variant, setVariant } = useLayout()
//     return (
//         <div className='max-md:hidden'>
//             <SectionTitle title='Sidebar' showReset={defaultVariant !== variant} onReset={() => setVariant(defaultVariant)} />
//             <Radio
//                 value={variant}
//                 onValueChange={setVariant}
//                 className='grid w-full max-w-md grid-cols-3 gap-4'
//                 aria-label='Select sidebar style'
//                 aria-describedby='sidebar-description'
//             >
//                 {[
//                     {
//                         value: 'inset',
//                         label: 'Inset',
//                         icon: IconSidebarInset
//                     },
//                     {
//                         value: 'floating',
//                         label: 'Floating',
//                         icon: IconSidebarFloating
//                     },
//                     {
//                         value: 'sidebar',
//                         label: 'Sidebar',
//                         icon: IconSidebarSidebar
//                     }
//                 ].map((item) => (
//                     <RadioGroupItem key={item.value} item={item} />
//                 ))}
//             </Radio>
//             <div id='sidebar-description' className='sr-only'>
//                 Choose between inset, floating, or standard sidebar layout
//             </div>
//         </div>
//     )
// }

// function LayoutConfig() {
//     const { open, setOpen } = useSidebar()
//     const { defaultCollapsible, collapsible, setCollapsible } = useLayout()

//     const radioState = open ? 'default' : collapsible

//     return (
//         <div className='max-md:hidden'>
//             <SectionTitle
//                 title='Layout'
//                 showReset={radioState !== 'default'}
//                 onReset={() => {
//                     setOpen(true)
//                     setCollapsible(defaultCollapsible)
//                 }}
//             />
//             <Radio
//                 value={radioState}
//                 onValueChange={(v) => {
//                     if (v === 'default') {
//                         setOpen(true)
//                         return
//                     }
//                     setOpen(false)
//                     setCollapsible(v as Collapsible)
//                 }}
//                 className='grid w-full max-w-md grid-cols-3 gap-4'
//                 aria-label='Select layout style'
//                 aria-describedby='layout-description'
//             >
//                 {[
//                     {
//                         value: 'default',
//                         label: 'Default',
//                         icon: IconLayoutDefault
//                     },
//                     {
//                         value: 'icon',
//                         label: 'Compact',
//                         icon: IconLayoutCompact
//                     },
//                     {
//                         value: 'offcanvas',
//                         label: 'Full layout',
//                         icon: IconLayoutFull
//                     }
//                 ].map((item) => (
//                     <RadioGroupItem key={item.value} item={item} />
//                 ))}
//             </Radio>
//             <div id='layout-description' className='sr-only'>
//                 Choose between default expanded, compact icon-only, or full layout mode
//             </div>
//         </div>
//     )
// }

// function MenuConfig() {
//     const { defaultMenuMode, menuMode, setMenuMode } = useLayout()
//     return (
//         <div>
//             <SectionTitle
//                 title='Cấu hình Menu'
//                 showReset={menuMode !== defaultMenuMode}
//                 onReset={() => setMenuMode(defaultMenuMode)}
//             />
//             <Radio
//                 value={menuMode}
//                 onValueChange={setMenuMode}
//                 className='grid w-full max-w-md grid-cols-2 gap-4'
//                 aria-label='Select menu mode'
//                 aria-describedby='menu-mode-description'
//             >
//                 {[
//                     {
//                         value: 'vertical',
//                         label: 'Menu dọc',
//                         icon: IconMenuVertical
//                     },
//                     {
//                         value: 'horizontal',
//                         label: 'Menu ngang',
//                         icon: IconMenuHorizontal
//                     }
//                 ].map((item) => (
//                     <RadioGroupItem key={item.value} item={item} />
//                 ))}
//             </Radio>
//             <div id='menu-mode-description' className='sr-only'>
//                 Chọn giữa menu dọc (con nằm dưới cha) hoặc menu ngang (con nằm ở header)
//             </div>
//         </div>
//     )
// }

export function ConfigDrawer() {
    return null
}
