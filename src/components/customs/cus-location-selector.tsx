import { useEffect, useRef, useMemo } from 'react'
import { type Control, useController } from 'react-hook-form'
import { useQuery } from '@tanstack/react-query'
import { CustomSearchableDropdown } from './cus-searchable-dropdown'
import { CustomLabel } from './cus-label'
import { webLocationApi } from '~/features/category/web-location/web-location.api'
import { useTrans } from '~/hooks/use-trans'
import LangText from '../lang-text'

interface CustomLocationSelectorProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: Control<any>
    provinceFieldName: string
    wardFieldName: string
    provinceLabel?: string
    wardLabel?: string
    provincePlaceholder?: string
    wardPlaceholder?: string
    provinceRequired?: boolean
    wardRequired?: boolean
    errors?: any
    className?: string
    mode?: 'vertical' | 'horizontal'
    labelWidth?: string
}

export function CustomLocationSelector({
    control,
    provinceFieldName,
    wardFieldName,
    provinceLabel = 'Tỉnh/Thành phố',
    wardLabel = 'Phường/Xã',
    provincePlaceholder = 'Chọn tỉnh/thành phố',
    wardPlaceholder = 'Chọn phường/xã',
    provinceRequired = false,
    wardRequired = false,
    errors,
    className,
    mode = 'vertical',
    labelWidth = 'w-32'
}: CustomLocationSelectorProps) {
    const t = useTrans()
    // Get province field value and state
    const { field: provinceField, fieldState: provinceState } = useController({
        control,
        name: provinceFieldName
    })

    // Get ward field value
    const { field: wardField } = useController({
        control,
        name: wardFieldName
    })

    // Fetch provinces (wardPid = 0)
    const { data: provincesData } = useQuery({
        queryKey: ['provinces', 0],
        queryFn: () => webLocationApi.getWards(0),
        staleTime: 5 * 60 * 1000 // Cache for 5 minutes
    })

    // Fetch wards based on selected province
    const { data: wardsData, isLoading: isLoadingWards } = useQuery({
        queryKey: ['wards', provinceField.value],
        queryFn: () => webLocationApi.getWards(provinceField.value),
        enabled: !!provinceField.value && provinceField.value !== 0,
        staleTime: 5 * 60 * 1000
    })

    // Convert to options format - memoized for performance
    const provinceOptions = useMemo(() => {
        return (provincesData || []).map((province) => ({
            value: province.id,
            label: province.name
        }))
    }, [provincesData])

    const wardOptions = useMemo(() => {
        return (wardsData || []).map((ward) => ({
            value: ward.id,
            label: ward.name
        }))
    }, [wardsData])

    // Track if this is the initial load to avoid resetting ward on form load
    const isInitialMount = useRef(true)
    const previousProvinceId = useRef(provinceField.value)

    // Reset ward when province changes (but not on initial load or form reset)
    useEffect(() => {
        // Skip on initial mount
        if (isInitialMount.current) {
            isInitialMount.current = false
            previousProvinceId.current = provinceField.value
            return
        }

        // Only reset if province actually changed
        if (previousProvinceId.current !== provinceField.value) {
            // Only reset ward if the province change was due to user interaction (dirty or touched)
            // This prevents resetting ward when form is populated via reset()
            if (provinceState.isDirty || provinceState.isTouched) {
                wardField.onChange(undefined)
            }
            previousProvinceId.current = provinceField.value
        }
    }, [provinceField.value, wardField, provinceState.isDirty, provinceState.isTouched])

    const isWardDisabled = !provinceField.value || provinceField.value === 0

    const containerClass = mode === 'horizontal' ? `grid grid-cols-2 gap-x-10 w-full ${className || ''}` : className
    const itemClass = mode === 'horizontal' ? 'flex gap-3 items-start' : 'flex items-start gap-3 mt-3'

    return (
        <div className={containerClass}>
            {/* Province Selector */}
            <div className={itemClass}>
                <CustomLabel htmlFor={provinceFieldName} required={provinceRequired} className={`${labelWidth} shrink-0`}>
                    {provinceLabel}
                </CustomLabel>
                <CustomSearchableDropdown
                    control={control}
                    name={provinceFieldName}
                    options={provinceOptions}
                    placeholder={provincePlaceholder}
                    searchPlaceholder={t('ERP_HR_EMP_FORM_SEARCH_PROVINCE')}
                    errors={errors}
                />
            </div>

            {/* Ward Selector - Always show but disabled when no province selected */}
            <div className={itemClass}>
                <CustomLabel htmlFor={wardFieldName} required={wardRequired} className={`${labelWidth} shrink-0`}>
                    {wardLabel}
                </CustomLabel>
                <div className='w-full'>
                    {isWardDisabled ? (
                        <button
                            type='button'
                            disabled
                            className='flex h-9 w-full items-center justify-between rounded-md border border-input bg-muted px-3 py-1 text-sm text-muted-foreground cursor-not-allowed opacity-50'
                        >
                            <span className='text-sm'>
                                <LangText langKey='ERP_HR_EMP_FORM_WARD_HINT' />
                            </span>
                        </button>
                    ) : (
                        <CustomSearchableDropdown
                            control={control}
                            name={wardFieldName}
                            options={wardOptions}
                            placeholder={isLoadingWards ? 'Đang tải...' : wardPlaceholder}
                            searchPlaceholder='Tìm kiếm phường/xã...'
                            errors={errors}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}
