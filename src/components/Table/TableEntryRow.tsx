import type { MarketEntry } from '../../store'

interface TableEntryRowProps {
  entry: MarketEntry
}

export function TableEntryRow({ entry }: TableEntryRowProps) {
  return (
    <tr>
      <td>{entry.price}</td>
      <td>{entry.bids}</td>
      <td>{entry.asks}</td>
    </tr>
  )
}
