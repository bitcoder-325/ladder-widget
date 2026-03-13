import { memo } from 'react'

interface TableEntryRowProps {
  price: number
  bids: number
  asks: number
  isUpdated: boolean
  prevBids?: number
  prevAsks?: number
  onBidsClick?: () => void
  onAsksClick?: () => void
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
  onBidsClick,
  onAsksClick,
}: TableEntryRowProps) {
  const bidsBg =
    isUpdated && prevBids !== undefined ? flashClass(prevBids, bids) : ''
  const asksBg =
    isUpdated && prevAsks !== undefined ? flashClass(prevAsks, asks) : ''

  return (
    <tr>
      <td>{price}</td>
      <td className={bidsBg}>
        <button
          type="button"
          className="btn btn-ghost btn-sm h-full w-full justify-between normal-case"
          onClick={onBidsClick}
          aria-label="View active bids"
        >
          <span>{bids}</span>
          <span>→</span>
        </button>
      </td>
      <td className={asksBg}>
        <button
          type="button"
          className="btn btn-ghost btn-sm h-full w-full justify-between normal-case"
          onClick={onAsksClick}
          aria-label="View active asks"
        >
          <span>{asks}</span>
          <span>→</span>
        </button>
      </td>
    </tr>
  )
}

/** Memoized so it only re-renders when price, bids, asks, isUpdated, or prev values change. */
export const TableEntryRow = memo(TableEntryRowInner)
