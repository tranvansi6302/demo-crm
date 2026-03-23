import { type SVGProps } from 'react'

export function IconMenuHorizontal(props: SVGProps<SVGSVGElement>) {
    return (
        <svg data-name='icon-menu-horizontal' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 79.86 51.14' {...props}>
            {/* Sidebar container - same as vertical with parent and children */}
            <g strokeLinecap='round' strokeMiterlimit={10}>
                <rect x={5.84} y={5.02} width={19.14} height={40} rx={2} ry={2} opacity={0.8} />
                <g stroke='#fff'>
                    {/* Parent menu item */}
                    <circle cx={10.98} cy={9.91} r={2.54} fill='#fff' opacity={0.8} />
                    <path fill='none' opacity={0.8} strokeWidth='2px' d='M15.53 8.65L21.25 8.65' />

                    {/* Child menu items indented - same as vertical */}
                    <path fill='none' opacity={0.72} strokeWidth='2px' d='M11.02 17.39L21.25 17.39' />
                    <path fill='none' opacity={0.55} strokeWidth='2px' d='M11.02 20.88L18.4 20.88' />
                    <path fill='none' opacity={0.48} strokeWidth='2px' d='M11.02 24.6L19.54 24.6' />
                </g>
            </g>

            {/* Main content area */}
            <rect x={29.63} y={5.02} width={45.47} height={40} rx={2} ry={2} opacity={0.3} />

            {/* Header main row */}
            <path
                d='M75.1 6.68v1.45c0 .63-.49 1.14-1.09 1.14H30.72c-.6 0-1.09-.51-1.09-1.14V6.68c0-.62.49-1.14 1.09-1.14h43.29c.6 0 1.09.52 1.09 1.14z'
                opacity={0.5}
            />

            {/* ADDITIONAL: Horizontal menu tabs row - this is the difference from vertical */}
            <g opacity={0.75}>
                {/* Tabs container background */}
                <path
                    d='M75.1 10.5v2.8c0 .4-.49.7-1.09.7H30.72c-.6 0-1.09-.3-1.09-.7v-2.8c0-.4.49-.7 1.09-.7h43.29c.6 0 1.09.3 1.09.7z'
                    opacity={0.6}
                />
                {/* Horizontal menu tab items */}
                <g stroke='#fff' strokeWidth='1.2px'>
                    {/* Active tab with background */}
                    <rect x={31} y={11} width={8} height={2} rx={0.5} ry={0.5} fill='#fff' opacity={0.3} />
                    <path fill='none' opacity={0.9} d='M32 12L37 12' />

                    {/* Other tabs */}
                    <path fill='none' opacity={0.6} d='M40 12L45 12' />
                    <path fill='none' opacity={0.5} d='M47 12L52 12' />
                </g>
            </g>
        </svg>
    )
}
