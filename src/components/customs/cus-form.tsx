'use client'

import * as React from 'react'
import {
    Form,
    FormField,
    FormItem,
    FormLabel,
    FormControl,
    FormDescription,
    FormMessage,
    useFormField
} from '~/shadcn/form'
import type { ControllerProps, FieldPath, FieldValues } from 'react-hook-form'
import * as LabelPrimitive from '@radix-ui/react-label'
import { Slot } from '@radix-ui/react-slot'

export interface CustomFormProps<TFieldValues extends FieldValues = FieldValues> extends React.ComponentProps<typeof Form<TFieldValues>> {}

function CustomForm<TFieldValues extends FieldValues = FieldValues>({ ...props }: CustomFormProps<TFieldValues>) {
    return <Form {...props} />
}

export interface CustomFormFieldProps<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> extends ControllerProps<TFieldValues, TName> {}

function CustomFormField<
    TFieldValues extends FieldValues = FieldValues,
    TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>({ ...props }: CustomFormFieldProps<TFieldValues, TName>) {
    return <FormField {...props} />
}

export interface CustomFormItemProps extends React.ComponentProps<'div'> {}

function CustomFormItem({ className, ...props }: CustomFormItemProps) {
    return <FormItem className={className} {...props} />
}

export interface CustomFormLabelProps extends React.ComponentProps<typeof LabelPrimitive.Root> {}

function CustomFormLabel({ className, ...props }: CustomFormLabelProps) {
    return <FormLabel className={className} {...props} />
}

export interface CustomFormControlProps extends React.ComponentProps<typeof Slot> {}

function CustomFormControl({ ...props }: CustomFormControlProps) {
    return <FormControl {...props} />
}

export interface CustomFormDescriptionProps extends React.ComponentProps<'p'> {}

function CustomFormDescription({ className, ...props }: CustomFormDescriptionProps) {
    return <FormDescription className={className} {...props} />
}

export interface CustomFormMessageProps extends React.ComponentProps<'p'> {}

function CustomFormMessage({ className, ...props }: CustomFormMessageProps) {
    return <FormMessage className={className} {...props} />
}

export { CustomForm, CustomFormField, CustomFormItem, CustomFormLabel, CustomFormControl, CustomFormDescription, CustomFormMessage, useFormField }
