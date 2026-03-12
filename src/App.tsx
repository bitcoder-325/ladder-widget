import { useMarketEntryOrder } from './store'
import { useMarketsConnection } from './markets'
import { Table } from './components/Table'

function App() {
  useMarketsConnection()
  const entryIds = useMarketEntryOrder()

  return <Table entryIds={entryIds} />
}

export default App
