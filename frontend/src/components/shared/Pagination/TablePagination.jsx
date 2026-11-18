import { Pagination } from "react-bootstrap";
import { FaAngleLeft, FaAngleRight } from "react-icons/fa";
import "./TablePagination.css";

export default function TablePagination({
  page,
  totalPages,
  loading,
  onPageChange,
  label,
  itemsShown,
  totalItems,
  itemLabel,
}) {
  const lastPage = Math.max(1, totalPages);
  const previousDisabled = page <= 1 || loading;
  const nextDisabled = page >= lastPage || loading;

  return (
    <nav aria-label={label} className="table-pagination">
      <span className="table-pagination__summary">
        Showing <strong>{itemsShown}</strong> of <strong>{totalItems}</strong> {itemLabel}
      </span>

      <Pagination className="table-pagination__controls">
        <Pagination.Prev
          as="button"
          type={previousDisabled ? undefined : "button"}
          disabled={previousDisabled}
          aria-disabled={previousDisabled || undefined}
          onClick={() => onPageChange(page - 1)}
        >
          <FaAngleLeft />
          <span className="d-none d-sm-inline">Previous</span>
        </Pagination.Prev>
        <Pagination.Item active activeLabel="" aria-current="page">
          <span>
            <span className="d-none d-sm-inline">Page </span>
            <strong>{page}</strong> of {lastPage}
          </span>
        </Pagination.Item>
        <Pagination.Next
          as="button"
          type={nextDisabled ? undefined : "button"}
          disabled={nextDisabled}
          aria-disabled={nextDisabled || undefined}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="d-none d-sm-inline">Next</span>
          <FaAngleRight />
        </Pagination.Next>
      </Pagination>
    </nav>
  );
}
