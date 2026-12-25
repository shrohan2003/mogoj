import { useEffect, useId, useRef } from 'react'
import { SearchIcon } from './Icons'

interface Props {
  label: string
  placeholder: string
  value: string
  onChange: (text: string) => void
}

export function SearchField({ label, placeholder, value, onChange }: Props) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)

  // Somebody may have typed before the script of the page was awake. That text counts.
  useEffect(() => {
    const early = input.current!.value
    if (early !== value) setTimeout(() => onChange(early))
  }, [])

  return (
    <form role="search" className="search" onSubmit={(event) => event.preventDefault()}>
      <label className="hidden" htmlFor={id}>{label}</label>
      <SearchIcon />
      <input ref={input} id={id} type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} autoComplete="off" enterKeyHint="search" />
      {value && <button type="button" onClick={() => onChange('')}>Clear</button>}
    </form>
  )
}
