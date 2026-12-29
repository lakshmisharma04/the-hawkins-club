type SearchBarProps = {
  value: string
  onChange: (value: string) => void
  label?: string
}

export function SearchBar({ value, onChange, label = 'Search the club' }: SearchBarProps) {
  return (
    <label className="search">
      <span className="search-label">{label}</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Try a name, event, or signal…"
        autoComplete="off"
      />
    </label>
  )
}
