import Table from "react-bootstrap/Table";
import "./STable.css";

// Columns use { key, label, render(row, index), cellClassName }.
const STable = ({
  columns,
  data = [],
  rowKey = "id",
  getRowClassName,
  emptyMessage = "No records found.",
  emptyClassName = "text-center text-muted py-4",
  responsive = true,
  className = "",
  ...tableProps
}) => (
  <Table
    {...tableProps}
    responsive={responsive}
    className={`shared-table mb-0 align-middle ${className}`.trim()}
  >
    <thead>
      <tr>
        {columns.map((column) => (
          <th key={column.key} scope="col">
            {column.label}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {data.length > 0 ? (
        data.map((row, index) => (
          <tr key={typeof rowKey === "function" ? rowKey(row) : row[rowKey]} className={getRowClassName?.(row)}>
            {columns.map((column) => (
              <td key={column.key} className={column.cellClassName}>
                {column.render ? column.render(row, index) : row[column.key]}
              </td>
            ))}
          </tr>
        ))
      ) : (
        <tr>
          <td colSpan={columns.length} className={emptyClassName}>
            {emptyMessage}
          </td>
        </tr>
      )}
    </tbody>
  </Table>
);

export default STable;
