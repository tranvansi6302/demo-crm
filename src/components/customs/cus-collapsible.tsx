import * as React from 'react'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '~/shadcn/collapsible'
import * as CollapsiblePrimitive from '@radix-ui/react-collapsible'

export interface CustomCollapsibleProps extends React.ComponentProps<typeof CollapsiblePrimitive.Root> {}

function CustomCollapsible({ ...props }: CustomCollapsibleProps) {
    return <Collapsible {...props} />
}

export interface CustomCollapsibleTriggerProps extends React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger> {}

function CustomCollapsibleTrigger({ ...props }: CustomCollapsibleTriggerProps) {
    return <CollapsibleTrigger {...props} />
}

export interface CustomCollapsibleContentProps extends React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent> {}

function CustomCollapsibleContent({ ...props }: CustomCollapsibleContentProps) {
    return <CollapsibleContent {...props} />
}

export { CustomCollapsible, CustomCollapsibleTrigger, CustomCollapsibleContent }

