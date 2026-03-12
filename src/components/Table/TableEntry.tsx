import { useMarketEntry } from '../../store'
import { TableEntryRow } from './TableEntryRow'

interface TableEntryProps {
  id: string
}

export function TableEntry({ id }: TableEntryProps) {
  const entry = useMarketEntry(id)
  if (!entry) return null
  return <TableEntryRow entry={entry} />
}
