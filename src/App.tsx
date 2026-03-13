import { useMarketEntryOrder } from './store'
import { useMarketsConnection } from './markets'
import { MarketModal } from './components/Modal'
import { Table } from './components/Table'

function App() {
  useMarketsConnection()
  const entryIds = useMarketEntryOrder()

  return (
    <>
      <Table entryIds={entryIds} />
      <MarketModal />
    </>
  )
}

export default App
