import * as React from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '~/shadcn/tooltip'
import * as TooltipPrimitive from '@radix-ui/react-tooltip'

export interface CustomTooltipProviderProps extends React.ComponentProps<typeof TooltipPrimitive.Provider> {}

function CustomTooltipProvider({ delayDuration = 0, ...props }: CustomTooltipProviderProps) {
    return <TooltipProvider delayDuration={delayDuration} {...props} />
}

export interface CustomTooltipProps extends React.ComponentProps<typeof TooltipPrimitive.Root> {}

function CustomTooltip({ ...props }: CustomTooltipProps) {
    return <Tooltip {...props} />
}

export interface CustomTooltipTriggerProps extends React.ComponentProps<typeof TooltipPrimitive.Trigger> {}

function CustomTooltipTrigger({ ...props }: CustomTooltipTriggerProps) {
    return <TooltipTrigger {...props} />
}

export interface CustomTooltipContentProps extends React.ComponentProps<typeof TooltipPrimitive.Content> {}

function CustomTooltipContent({ className, sideOffset = 0, children, ...props }: CustomTooltipContentProps) {
    return (
        <TooltipContent className={className} sideOffset={sideOffset} {...props}>
            {children}
        </TooltipContent>
    )
}

export { CustomTooltip, CustomTooltipTrigger, CustomTooltipContent, CustomTooltipProvider }
