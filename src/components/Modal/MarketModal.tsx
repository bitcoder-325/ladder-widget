import { useEffect, useRef } from 'react'
import { marketStore } from '../../store'
import { useMarketEntry, useMarketModal } from '../../store'

export function MarketModal() {
  const modal = useMarketModal()
  const entry = useMarketEntry(modal?.entryId ?? '')
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (modal) {
      dialogRef.current?.showModal()
    } else {
      dialogRef.current?.close()
    }
  }, [modal])

  const handleClose = () => marketStore.getState().closeMarketModal()

  const title = modal
    ? modal.type === 'bids'
      ? `Active Bids — ${modal.entryId}`
      : `Active Asks — ${modal.entryId}`
    : ''
  const value = modal && entry ? (modal.type === 'bids' ? entry.bids : entry.asks) : null
  const valueLabel = modal?.type === 'bids' ? 'bids' : 'asks'

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      onClose={handleClose}
      aria-labelledby="market-modal-title"
    >
      {modal && (
        <div className="modal-box">
          <h3 id="market-modal-title" className="font-bold text-lg">
            {title}
          </h3>
          <p className="py-4">
            Current {valueLabel}: <strong>{value ?? '—'}</strong>
          </p>
          <div className="modal-action">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleClose}
            >
              Sell
            </button>
          </div>
        </div>
      )}
      <form method="dialog" className="modal-backdrop">
        <button type="submit">close</button>
      </form>
    </dialog>
  )
}
