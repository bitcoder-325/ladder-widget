import { useCallback } from 'react'
import {
  marketStore,
  useEntryIsUpdated,
  useEntryPrev,
  useMarketEntry,
} from '../../store'
import { TableEntryRow } from './TableEntryRow'

interface TableEntryProps {
  id: string
}

export function TableEntry({ id }: TableEntryProps) {
  const entry = useMarketEntry(id)
  const isUpdated = useEntryIsUpdated(id)
  const prev = useEntryPrev(id)

  const onBidsClick = useCallback(() => {
    marketStore.getState().openBidsModal(id)
  }, [id])

  const onAsksClick = useCallback(() => {
    marketStore.getState().openAsksModal(id)
  }, [id])

  if (!entry) return null
  return (
    <TableEntryRow
      price={entry.price}
      bids={entry.bids}
      asks={entry.asks}
      isUpdated={isUpdated}
      prevBids={prev?.bids}
      prevAsks={prev?.asks}
      onBidsClick={onBidsClick}
      onAsksClick={onAsksClick}
    />
  )
}
