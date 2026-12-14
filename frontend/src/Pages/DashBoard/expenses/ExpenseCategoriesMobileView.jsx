import { useState } from "react";
import { Badge, Button, Form, Offcanvas } from "react-bootstrap";
import {
  FaEdit,
  FaFilter,
  FaSearch,
  FaTrash,
  FaTrashRestore,
} from "react-icons/fa";
import SButton from "../../../components/shared/Button/Button";
import "./ExpenseCategoriesMobileView.css";

const ExpenseCategoriesMobileView = ({
  categories = [],
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onEdit,
  onStatusToggle,
  formatDate,
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const activeFilterCount = statusFilter ? 1 : 0;

  return (
    <section className="expense-categories-mobile" aria-label="Expense Categories">
      <div className="expense-category-mobile-toolbar">
        <div className="expense-category-mobile-search">
          <FaSearch aria-hidden="true" />
          <Form.Control
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search categories..."
            aria-label="Search categories"
          />
        </div>
        <Button
          type="button"
          variant="outline-secondary"
          className="expense-category-mobile-filter-button"
          onClick={() => setShowFilters(true)}
          aria-label={`Open filters${activeFilterCount ? `, ${activeFilterCount} active` : ""}`}
        >
          <FaFilter aria-hidden="true" />
          Filters
          {activeFilterCount > 0 && (
            <span className="expense-category-filter-count">{activeFilterCount}</span>
          )}
        </Button>
      </div>

      <Offcanvas
        show={showFilters}
        onHide={() => setShowFilters(false)}
        placement="bottom"
        className="expense-category-mobile-filter-sheet"
        aria-labelledby="expense-category-mobile-filter-title"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title id="expense-category-mobile-filter-title">
            Filter Expense Categories
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <Form.Group className="mb-4">
            <Form.Label>Status</Form.Label>
            <Form.Select
              value={statusFilter}
              onChange={(event) => onStatusFilterChange(event.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Deleted</option>
            </Form.Select>
          </Form.Group>
          <div className="expense-category-mobile-filter-actions">
            <Button
              type="button"
              variant="outline-secondary"
              onClick={() => onStatusFilterChange("")}
            >
              Clear filters
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => setShowFilters(false)}
            >
              Apply filters
            </Button>
          </div>
        </Offcanvas.Body>
      </Offcanvas>

      {categories.length === 0 ? (
        <div className="expense-category-mobile-empty">
          <span>No expense categories found.</span>
        </div>
      ) : (
        <div className="expense-category-mobile-list">
          {categories.map((category) => {
            const isInactive = category.status === "inactive";
            return (
              <article className="expense-category-mobile-card" key={category._id}>
                <div className="expense-category-mobile-card-header">
                  <div className="expense-category-mobile-identity">
                    <span className="expense-category-mobile-eyebrow">Category Name</span>
                    <strong>{category.categoryName || "N/A"}</strong>
                  </div>
                  <Badge
                    bg=""
                    className={`expense-category-mobile-status ${
                      isInactive ? "deleted" : "active"
                    }`}
                  >
                    {isInactive ? "Deleted" : "Active"}
                  </Badge>
                </div>

                <div className="expense-category-mobile-details">
                  <div className="expense-category-mobile-detail">
                    <span className="expense-category-mobile-label">Description</span>
                    <strong>{category.description || "N/A"}</strong>
                  </div>
                  <div className="expense-category-mobile-detail">
                    <span className="expense-category-mobile-label">Created Date</span>
                    <strong>{formatDate(category.createdAt)}</strong>
                  </div>
                </div>

                <div className="expense-category-mobile-card-footer">
                  <SButton
                    type="button"
                    variant="plain"
                    className="expense-category-mobile-action edit"
                    title="Edit category"
                    onClick={() => onEdit(category)}
                  >
                    <FaEdit aria-hidden="true" />
                    <span>Edit</span>
                  </SButton>
                  <SButton
                    type="button"
                    variant="plain"
                    className={`expense-category-mobile-action ${
                      isInactive ? "restore" : "delete"
                    }`}
                    title={isInactive ? "Restore category" : "Delete category"}
                    onClick={() => onStatusToggle(category)}
                  >
                    {isInactive ? (
                      <FaTrashRestore aria-hidden="true" />
                    ) : (
                      <FaTrash aria-hidden="true" />
                    )}
                    <span>{isInactive ? "Restore" : "Delete"}</span>
                  </SButton>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ExpenseCategoriesMobileView;
