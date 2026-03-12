import { TableEntry } from './TableEntry'

interface TableProps {
  entryIds: string[]
}

export function Table({ entryIds }: TableProps) {
  return (
    <div>
      <table className="table">
        <thead>
          <tr>
            <th className="w-3/5">Price</th>
            <th>Bids</th>
            <th>Asks</th>
          </tr>
        </thead>
        <tbody>
          {entryIds.map((id) => (
            <TableEntry key={id} id={id} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
