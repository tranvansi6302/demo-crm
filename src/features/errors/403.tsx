import { Link, useNavigate } from 'react-router-dom'

export default function Forbidden403() {
    const navigate = useNavigate()
    return (
        <div className='m-auto flex h-screen w-full flex-col items-center justify-center gap-2'>
            <h1 className='text-[7rem] leading-tight font-bold'>403</h1>

            <span className='font-medium'>Không có quyền truy cập</span>

            <p className='text-muted-foreground text-center'>Bạn không có quyền truy cập vào trang này</p>

            <div className='mt-6 flex gap-4'>
                <Link
                    to='/welcome'
                    data-slot='button'
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 h-9 px-4 py-2 has-[>svg]:px-3"
                >
                    Quay lại
                </Link>

                <button
                    data-slot='button'
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive bg-primary text-primary-foreground shadow-xs hover:bg-primary/90 h-9 px-4 py-2 has-[>svg]:px-3"
                    onClick={() => {
                        sessionStorage.clear()
                        localStorage.clear()
                        navigate('/login')
                    }}
                >
                    Trở về đăng nhập
                </button>
            </div>
        </div>
    )
}
