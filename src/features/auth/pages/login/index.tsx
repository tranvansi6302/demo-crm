import dashboardDark from '~/assets/bgs/dashboard-dark.png'
import dashboardLight from '~/assets/bgs/dashboard-light.png'
import Logo from '~/assets/imgs/newcenlab-logo.png'
import LangText from '~/components/lang-text'
import { cn } from '~/utils/cns'
import { LoginForm } from './_components/login-form'
import logoErp from '/logo-erp.png'
import { MODE_APP } from '~/config/app.config'
export function LoginPage() {
    return (
        <div className='relative container grid h-svh flex-col items-center justify-center lg:max-w-none lg:grid-cols-2 lg:px-0'>
            <div className='lg:p-8'>
                <div className='mx-auto flex w-full flex-col justify-center space-y-2  sm:w-[480px] p-4'>
                    <div className='mb-4 flex items-center justify-center'>
                        <img className='w-[40%] object-contain px-1' src={MODE_APP === 'newcenlab' ? Logo : logoErp} alt='logo' />
                    </div>
                </div>
                <div className='mx-auto flex w-full max-w-sm flex-col justify-center space-y-2'>
                    <div className='flex flex-col space-y-2 text-start'>
                        <h2 className='text-lg font-semibold tracking-tight'>
                            <LangText langKey='ERP_LOG_TITLE' />
                        </h2>
                        <div className='text-muted-foreground text-sm mb-4'>
                            <LangText langKey='ERP_LOG_SUMMARY_TX' />
                        </div>
                    </div>
                    <LoginForm className='w-full' />
                    {/* <div className='text-muted-foreground px-8 text-center text-sm'>
                        <LangText langKey='ERP_LOG_AGREE_TX' />{' '}
                        <p className='hover:text-primary underline underline-offset-4'>
                            <LangText langKey='ERP_LOG_TERN_LINK' />
                        </p>{' '}
                        <LangText langKey='ERP_LOG_AND_TX' />{' '}
                        <p className='hover:text-primary underline underline-offset-4'>
                            <LangText langKey='ERP_LOG_POLICY_LINK' />
                        </p>
                        .
                    </div> */}
                </div>
            </div>

            <div
                className={cn(
                    'bg-muted relative h-full overflow-hidden max-lg:hidden',
                    '[&>img]:absolute [&>img]:top-[15%] [&>img]:left-20 [&>img]:h-full [&>img]:w-full [&>img]:object-cover [&>img]:object-top-left [&>img]:select-none'
                )}
            >
                <img src={dashboardLight} className='dark:hidden' width={1024} height={1151} alt='Shadcn-Admin' />
                <img src={dashboardDark} className='hidden dark:block' width={1024} height={1138} alt='Shadcn-Admin' />
            </div>
        </div>
    )
}
