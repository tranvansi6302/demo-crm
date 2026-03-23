import { Link, useNavigate } from 'react-router-dom'

export default function NotFound404() {
    const navigate = useNavigate()
    return (
        <div className='m-auto flex h-screen w-full flex-col items-center justify-center gap-2'>
            <h1 className='text-[7rem] leading-tight font-bold'>404</h1>

            <span className='font-medium'>Không tìm thấy trang</span>

            <p className='text-muted-foreground text-center'>Trang bạn đang tìm kiếm không tồn tại</p>

            <div className='mt-6 flex gap-4'>
                <button
                    // back lại trang trước đó
                    onClick={() => navigate(-1)}
                    data-slot='button'
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 h-9 px-4 py-2 has-[>svg]:px-3"
                >
                    Quay lại
                </button>
            </div>
        </div>
    )
}
