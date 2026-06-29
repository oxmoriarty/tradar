import { useAppStore } from '@/stores/appStore'

interface Props {
  size?: number
  className?: string
  style?: React.CSSProperties
}

export default function TradarLogo({ size = 44, className, style }: Props) {
  const { theme } = useAppStore()
  const src = theme === 'dark' ? '/tradar-logo-white.svg' : '/tradar-logo-black.svg'

  return (
    <img
      src={src}
      alt="Tradar"
      width={size}
      height={size}
      className={className}
      style={{ objectFit: 'contain', display: 'block', flexShrink: 0, ...style }}
    />
  )
}
