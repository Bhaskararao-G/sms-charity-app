import "./ProgramsMobileView.css";
import { useState } from "react";
import { Alert, Badge, Form } from "react-bootstrap";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaTrashRestore,
  FaSearch,
  FaEye,
  FaFilter,
} from "react-icons/fa";
import SButton from "../../../components/shared/Button/Button";
import TablePagination from "../../../components/shared/Pagination/TablePagination";
import StatsCards from "../../../components/shared/StatsCards/StatsCards";

function formatDate(date) {
  return date ? new Date(date).toLocaleDateString("en-IN") : "—";
}

function ProgramCard({
  program,
  workflowLabels,
  formatCurrency,
  onView,
  onEdit,
  onStatusChange,
}) {
  const isArchived = program.status === "archived";
  const isClosed = program.workflowState === "closed";

  return (
    <article className="mobile-program-card">
      <div className="mobile-program-card-header">
        <div className="mobile-program-identity">
          <h3>{program.programName}</h3>
          <span className="dashboard-record-id">{program.programId}</span>
        </div>
        <Badge bg="" className={`program-status-badge status-${program.status}`}>
          {isArchived ? "Deleted" : workflowLabels[program.workflowState] || program.status}
        </Badge>
      </div>

      <dl className="mobile-program-details">
        <div>
          <dt>Location</dt>
          <dd>{program.location || "—"}</dd>
        </div>
        <div>
          <dt>Start Date</dt>
          <dd>{formatDate(program.startDate)}</dd>
        </div>
        <div>
          <dt>End Date</dt>
          <dd>{formatDate(program.endDate)}</dd>
        </div>
        <div>
          <dt>Budget</dt>
          <dd><strong className="dashboard-record-amount">{formatCurrency(program.budget)}</strong></dd>
        </div>
      </dl>

      <div className="mobile-program-actions">
        <SButton
          variant="outline-secondary"
          onClick={() => onView(program)}
          aria-label={`View ${program.programName}`}
        >
          <FaEye aria-hidden="true" /> View
        </SButton>
        <SButton
          variant="outline-primary"
          disabled={isArchived || isClosed}
          onClick={() => onEdit(program)}
          aria-label={`Edit ${program.programName}`}
        >
          <FaEdit aria-hidden="true" /> Edit
        </SButton>
        <SButton
          variant={isArchived ? "outline-success" : "outline-danger"}
          className={isArchived ? "mobile-program-restore-btn" : "mobile-program-delete-btn"}
          onClick={() => onStatusChange(program)}
          aria-label={`${isArchived ? "Restore" : "Delete"} ${program.programName}`}
        >
          {isArchived ? <FaTrashRestore aria-hidden="true" /> : <FaTrash aria-hidden="true" />}
          {isArchived ? "Restore" : "Delete"}
        </SButton>
      </div>
    </article>
  );
}

export default function ProgramsMobileView({
  programs,
  totalPrograms,
  totalPages,
  summary,
  formatCurrency,
  workflowLabels,
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  currentPage,
  setCurrentPage,
  loading,
  error,
  onAdd,
  onView,
  onEdit,
  onStatusChange,
}) {
  const [showFilters, setShowFilters] = useState(false);
  const activeFilterCount = statusFilter ? 1 : 0;

  return (
    <section className="programs-mobile-view" aria-label="Programs Management">
      <header className="programs-mobile-header">
        <div>
          <h2 className="programs-title">Programs Management</h2>
          <p className="programs-subtitle">Manage and organize charity programs.</p>
        </div>
        <SButton variant="primary-action" onClick={onAdd}>
          <FaPlus aria-hidden="true" /> Add New Program
        </SButton>
      </header>

      <StatsCards
        label="Program statistics"
        items={[
          { label: "Total Programs", value: totalPrograms, icon: FaSearch },
          {
            label: "Allocated Amount",
            value: formatCurrency(summary.totalAllocatedAmount),
            icon: FaFilter,
            tone: "amber",
          },
        ]}
      />

      <div className="programs-mobile-toolbar">
        <div className="programs-mobile-search">
          <FaSearch aria-hidden="true" />
          <Form.Control
            type="text"
            aria-label="Search programs"
            placeholder="Search programs..."
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <SButton variant="outline-secondary" onClick={() => setShowFilters((value) => !value)}>
          <FaFilter aria-hidden="true" /> Filters
          {activeFilterCount > 0 && ` (${activeFilterCount})`}
        </SButton>
      </div>

      {showFilters && (
        <div className="programs-mobile-filter-panel">
          <Form.Label htmlFor="programs-mobile-status-filter">Filter by status</Form.Label>
          <Form.Select
            id="programs-mobile-status-filter"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">All Status</option>
            <option value="planned">Under verification or planned</option>
            <option value="active">Verified or active</option>
            <option value="completed">Closed or completed</option>
            <option value="archived">Deleted</option>
          </Form.Select>
        </div>
      )}

      {error && <Alert variant="danger">{error}</Alert>}
      {loading && <p className="programs-mobile-message">Loading programs...</p>}
      {!loading && !error && programs.length === 0 && (
        <p className="programs-mobile-empty">No programs found.</p>
      )}

      {!error && programs.length > 0 && (
        <div className="mobile-program-list" aria-busy={loading}>
          {programs.map((program) => (
            <ProgramCard
              key={program.programId}
              program={program}
              workflowLabels={workflowLabels}
              formatCurrency={formatCurrency}
              onView={onView}
              onEdit={onEdit}
              onStatusChange={onStatusChange}
            />
          ))}
        </div>
      )}

      <TablePagination
        page={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        label="Programs pagination"
        itemsShown={programs.length}
        totalItems={totalPrograms}
        itemLabel="programs"
      />
    </section>
  );
}
