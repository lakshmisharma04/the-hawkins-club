type AvatarProps = {
  name: string
  imageUrl?: string
  className?: string
}

export function Avatar({ name, imageUrl, className = '' }: AvatarProps) {
  return (
    <span className={`avatar ${className}`} aria-hidden="true">
      {imageUrl ? <img src={imageUrl} alt="" /> : name.trim().slice(0, 1).toUpperCase()}
    </span>
  )
}
