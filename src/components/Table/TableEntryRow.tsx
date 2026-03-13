import { memo } from 'react'

interface TableEntryRowProps {
  price: number
  bids: number
  asks: number
  isUpdated: boolean
  /** When isUpdated, previous values so we can derive flash direction (down = green, up = red). */
  prevBids?: number
  prevAsks?: number
}

function flashClass(prev: number, curr: number): string {
  if (curr < prev) return 'bg-green-950'
  if (curr > prev) return 'bg-red-950'
  return ''
}

function TableEntryRowInner({
  price,
  bids,
  asks,
  isUpdated,
  prevBids,
  prevAsks,
}: TableEntryRowProps) {
  const bidsBg =
    isUpdated && prevBids !== undefined ? flashClass(prevBids, bids) : ''
  const asksBg =
    isUpdated && prevAsks !== undefined ? flashClass(prevAsks, asks) : ''

  return (
    <tr>
      <td>{price}</td>
      <td className={bidsBg}>{bids}</td>
      <td className={asksBg}>{asks}</td>
    </tr>
  )
}

/** Memoized so it only re-renders when price, bids, asks, isUpdated, or prev values change. */
export const TableEntryRow = memo(TableEntryRowInner)
