import { useLangStore } from '~/stores/lang.store'

interface Props extends React.HTMLAttributes<HTMLSpanElement> {
    langKey: string
    fallback?: string
    className?: string
}

export default function LangText({ langKey, fallback, className, ...rest }: Props) {
    const { lang, langData } = useLangStore()

    const item = langData.find((x) => x.id === langKey)

    const text = (() => {
        if (!item) return fallback || langKey
        if (lang === 'VI') return item.langVN || fallback || langKey
        return item.langEN || fallback || langKey
    })()

    return (
        <span lang-key={langKey} {...rest} className={className}>
            {text}
        </span>
    )
}
