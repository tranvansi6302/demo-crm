import { Link, Menu, X } from 'lucide-react'
import { cn } from '~/utils/cns'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '~/components/customs/cus-sidebar'
import { CustomButton } from '~/components/customs/cus-button'

export function AppTitle() {
    const { setOpenMobile } = useSidebar()
    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton size='lg' className='gap-0 py-0 hover:bg-transparent active:bg-transparent' asChild>
                    <div>
                        <Link
                            to='/'
                            onClick={() => setOpenMobile(false)}
                            className='grid flex-1 text-start text-sm leading-tight'
                        >
                            <span className='truncate font-bold'>Shadcn-Admin</span>
                            <span className='truncate text-xs'>Vite + ShadcnUI</span>
                        </Link>
                        <ToggleSidebar />
                    </div>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}

function ToggleSidebar({ className, onClick, ...props }: React.ComponentProps<typeof CustomButton>) {
    const { toggleSidebar } = useSidebar()

    return (
        <CustomButton
            data-sidebar='trigger'
            data-slot='sidebar-trigger'
            mode='soft'
            size='icon'
            className={cn('aspect-square size-8 max-md:scale-125', className)}
            onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                onClick?.(event)
                toggleSidebar()
            }}
            {...props}
        >
            <X className='md:hidden' />
            <Menu className='max-md:hidden' />
            <span className='sr-only'>Toggle Sidebar</span>
        </CustomButton>
    )
}
