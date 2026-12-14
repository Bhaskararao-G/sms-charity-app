import { useState } from "react";
import { Badge, Button, Form, Offcanvas } from "react-bootstrap";
import {
  FaEdit,
  FaEye,
  FaFilter,
  FaMoneyBillWave,
  FaSearch,
  FaTrash,
  FaTrashRestore,
} from "react-icons/fa";
import SButton from "../../../components/shared/Button/Button";
import "./ExpenseTrackerMobileView.css";

const ExpenseTrackerMobileView = ({
  expenses = [],
  categories = [],
  searchTerm,
  onSearchChange,
  filters,
  onFilterChange,
  onEdit,
  onStatusToggle,
  onViewProgram,
  formatDate,
  formatAmount,
  formatPaymentMethod,
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const activeFilterCount = Object.values(filters || {}).filter(Boolean).length;

  const clearFilters = () => {
    onFilterChange("category", "");
    onFilterChange("status", "");
    onFilterChange("paymentMethod", "");
  };

  return (
    <section className="expense-mobile-view" aria-label="Expenses">
      <div className="expense-mobile-toolbar">
        <div className="expense-mobile-search">
          <FaSearch aria-hidden="true" />
          <Form.Control
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search expenses..."
            aria-label="Search expenses"
          />
        </div>
        <Button
          type="button"
          variant="outline-secondary"
          className="expense-mobile-filter-button"
          onClick={() => setShowFilters(true)}
          aria-label={`Open filters${activeFilterCount ? `, ${activeFilterCount} active` : ""}`}
        >
          <FaFilter aria-hidden="true" />
          Filters
          {activeFilterCount > 0 && (
            <span className="expense-filter-count">{activeFilterCount}</span>
          )}
        </Button>
      </div>

      <Offcanvas
        show={showFilters}
        onHide={() => setShowFilters(false)}
        placement="bottom"
        className="expense-mobile-filter-sheet"
        aria-labelledby="expense-mobile-filter-title"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title id="expense-mobile-filter-title">
            Filter Expenses
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <Form.Group className="mb-3">
            <Form.Label>Category</Form.Label>
            <Form.Select
              value={filters.category}
              onChange={(event) => onFilterChange("category", event.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.categoryName}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Status</Form.Label>
            <Form.Select
              value={filters.status}
              onChange={(event) => onFilterChange("status", event.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="archived">Deleted</option>
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Payment Method</Form.Label>
            <Form.Select
              value={filters.paymentMethod}
              onChange={(event) =>
                onFilterChange("paymentMethod", event.target.value)
              }
              aria-label="Filter by payment method"
            >
              <option value="">All Payments</option>
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
            </Form.Select>
          </Form.Group>

          <div className="expense-mobile-filter-actions">
            <Button type="button" variant="outline-secondary" onClick={clearFilters}>
              Clear filters
            </Button>
            <Button type="button" variant="primary" onClick={() => setShowFilters(false)}>
              Apply filters
            </Button>
          </div>
        </Offcanvas.Body>
      </Offcanvas>

      {expenses.length === 0 ? (
        <div className="expense-mobile-empty">
          <FaMoneyBillWave aria-hidden="true" />
          <span>No expenses found.</span>
        </div>
      ) : (
        <div className="expense-mobile-list">
          {expenses.map((expense) => {
            const isProgram = expense.sourceType === "program";
            const isArchived = expense.status === "archived";

            return (
              <article className="expense-mobile-card" key={expense.id || expense._id}>
                <div className="expense-mobile-card-header">
                  <div className="expense-mobile-identity">
                    <span className="expense-mobile-eyebrow">Expense Category</span>
                    <strong className="expense-mobile-category">
                      {expense.categoryName || "N/A"}
                    </strong>
                    <Badge
                      bg=""
                      className={`expense-mobile-source ${
                        isProgram ? "program" : "manual"
                      }`}
                    >
                      {isProgram ? "Program Expense" : "Manual Expense"}
                    </Badge>
                  </div>
                  <Badge
                    bg=""
                    className={`expense-mobile-status ${
                      isProgram ? "closed" : isArchived ? "deleted" : "active"
                    }`}
                  >
                    {isProgram ? "Closed" : expense.status === "active" ? "Active" : "Deleted"}
                  </Badge>
                </div>

                <div className="expense-mobile-amount-row">
                  <span className="expense-mobile-field-label">
                    <FaMoneyBillWave aria-hidden="true" /> Amount
                  </span>
                  <strong>{formatAmount(expense.amount)}</strong>
                </div>

                <div className="expense-mobile-details">
                  <div className="expense-mobile-detail">
                    <span className="expense-mobile-field-label">Description</span>
                    <strong>{expense.description || "N/A"}</strong>
                  </div>
                  <div className="expense-mobile-detail">
                    <span className="expense-mobile-field-label">Date</span>
                    <strong>{formatDate(expense.date)}</strong>
                  </div>
                  <div className="expense-mobile-detail">
                    <span className="expense-mobile-field-label">Payment</span>
                    <strong>{formatPaymentMethod(expense.paymentMethod)}</strong>
                  </div>
                </div>

                <div className="expense-mobile-card-footer">
                  {isProgram ? (
                    expense.programId ? (
                      <SButton
                        type="button"
                        variant="plain"
                        className="expense-mobile-action view"
                        title="View Program"
                        onClick={() => onViewProgram(expense.programId)}
                      >
                        <FaEye aria-hidden="true" />
                        <span>View Program</span>
                      </SButton>
                    ) : (
                      <span className="expense-mobile-muted">Program ID unavailable</span>
                    )
                  ) : (
                    <>
                      <SButton
                        type="button"
                        variant="plain"
                        className="expense-mobile-action edit"
                        title="Edit expense"
                        onClick={() => onEdit(expense)}
                      >
                        <FaEdit aria-hidden="true" />
                        <span>Edit</span>
                      </SButton>
                      <SButton
                        type="button"
                        variant="plain"
                        className={`expense-mobile-action ${
                          isArchived ? "restore" : "delete"
                        }`}
                        title={isArchived ? "Restore expense" : "Delete expense"}
                        onClick={() => onStatusToggle(expense)}
                      >
                        {isArchived ? (
                          <FaTrashRestore aria-hidden="true" />
                        ) : (
                          <FaTrash aria-hidden="true" />
                        )}
                        <span>{isArchived ? "Restore" : "Delete"}</span>
                      </SButton>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ExpenseTrackerMobileView;
