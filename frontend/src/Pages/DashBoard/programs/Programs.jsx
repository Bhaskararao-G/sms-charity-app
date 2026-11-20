import { useEffect, useState } from "react";
import { Alert, Badge, Card, Form, Modal, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import {
  FaPlus,
  FaEdit,
  FaArchive,
  FaTrashRestore,
  FaSearch,
  FaFolderOpen,
  FaEye,
} from "react-icons/fa";

import SButton from "../../../components/shared/Button/Button";
import ConfirmationModal from "../../../components/shared/Modal/ConfirmationModal";
import TablePagination from "../../../components/shared/Pagination/TablePagination";
import STable from "../../../components/shared/Table/STable";
import { useNotifications } from "../../../components/shared/Toast/useNotifications";

import {
  getPrograms,
  createProgram,
  updateProgram,
  archiveProgram,
  restoreProgram,
} from "../../../services/programService";

import "./Programs.css";

const emptyForm = {
  programName: "",
  description: "",
  objectives: "",
  startDate: "",
  endDate: "",
  location: "",
  budget: "",
};

const requiredFields = [
  "programName",
  "description",
  "startDate",
  "endDate",
  "location",
  "budget",
];

const Programs = () => {
  const navigate = useNavigate();
  const notify = useNotifications();

  const [programs, setPrograms] = useState([]);
  const [summary, setSummary] = useState({
    totalBudget: 0,
    totalAllocatedAmount: 0,
    remainingBudget: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(5);
  const [totalPrograms, setTotalPrograms] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [validationErrors, setValidationErrors] = useState({});
  const [pendingStatusChange, setPendingStatusChange] = useState(null);

  // =====================================
  // FETCH PROGRAMS
  // =====================================

  const fetchPrograms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPrograms({
        q: searchTerm.trim(),
        status: statusFilter,
        page: currentPage,
        limit,
        sortBy: "createdAt",
        sortOrder: "desc",
      });

      setPrograms(response.programs || []);
      setTotalPrograms(response.totalPrograms || 0);
      setTotalPages(response.totalPages || 0);
      setCurrentPage(response.currentPage || 1);

      setSummary(
        response.summary || {
          totalBudget: 0,
          totalAllocatedAmount: 0,
          remainingBudget: 0,
        },
      );
    } catch (err) {
      console.error("Fetch Programs Error:", err);
      setError(err.response?.data?.message || "Failed to fetch programs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, [searchTerm, statusFilter, currentPage, limit]);

  // =====================================
  // FORMAT CURRENCY
  // =====================================

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  // =====================================
  // FORM VALIDATION
  // =====================================

  const validateField = (name, value) => {
    const trimmedValue = String(value ?? "").trim();

    switch (name) {
      case "programName":
        return trimmedValue ? "" : "Program name is required.";

      case "description":
        return trimmedValue ? "" : "Description is required.";

      case "startDate":
        return trimmedValue ? "" : "Start date is required.";

      case "endDate":
        if (!trimmedValue) return "End date is required.";

        if (
          formData.startDate &&
          new Date(trimmedValue) < new Date(formData.startDate)
        ) {
          return "End date cannot be before start date.";
        }

        return "";

      case "location":
        return trimmedValue ? "" : "Location is required.";

      case "budget":
        if (!trimmedValue) return "Budget is required.";

        if (
          !Number.isFinite(Number(trimmedValue)) ||
          Number(trimmedValue) < 0
        ) {
          return "Enter a valid non-negative budget.";
        }

        return "";

      default:
        return "";
    }
  };

  const validateForm = () => {
    const errors = {};

    requiredFields.forEach((field) => {
      const error = validateField(field, formData[field]);

      if (error) errors[field] = error;
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // =====================================
  // INPUT CHANGE
  // =====================================

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (requiredFields.includes(name)) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    }
  };

  // =====================================
  // OPEN ADD MODAL
  // =====================================

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ ...emptyForm });
    setValidationErrors({});
    setIsModalOpen(true);
  };

  // =====================================
  // OPEN EDIT MODAL
  // =====================================

  const openEditModal = (program) => {
    setEditingId(program.programId);

    setFormData({
      programName: program.programName || "",
      description: program.description || "",
      objectives: Array.isArray(program.objectives)
        ? program.objectives.join("\n")
        : "",
      startDate: program.startDate ? program.startDate.slice(0, 10) : "",
      endDate: program.endDate ? program.endDate.slice(0, 10) : "",
      location: program.location || "",
      budget: String(program.budget ?? ""),
    });

    setValidationErrors({});
    setIsModalOpen(true);
  };

  // =====================================
  // CLOSE MODAL
  // =====================================

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ ...emptyForm });
    setValidationErrors({});
  };

  // =====================================
  // SUBMIT FORM
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const programData = {
      programName: formData.programName.trim(),
      description: formData.description.trim(),
      objectives: formData.objectives
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      startDate: formData.startDate,
      endDate: formData.endDate,
      location: formData.location.trim(),
      budget: Number(formData.budget),
    };

    try {
      if (editingId) {
        await updateProgram(editingId, programData);
        notify("Program updated successfully!", "success");
      } else {
        await createProgram(programData);
        notify("Program created successfully!", "success");
      }

      closeModal();
      setCurrentPage(1);
      await fetchPrograms();
    } catch (err) {
      console.error("Save Program Error:", err);
      notify(
        err.response?.data?.message || "Failed to save program.",
        "danger",
      );
    }
  };

  // =====================================
  // ARCHIVE / RESTORE
  // =====================================

  const handleArchiveToggle = async (program) => {
    const isArchived = program.status === "archived";

    try {
      if (isArchived) {
        await restoreProgram(program.programId);
      } else {
        await archiveProgram(program.programId);
      }

      notify(
        isArchived
          ? "Program restored successfully!"
          : "Program archived successfully!",
        "success",
      );

      await fetchPrograms();
    } catch (err) {
      console.error("Program Status Error:", err);
      notify(
        err.response?.data?.message || "Failed to update program status.",
        "danger",
      );
    }
  };

  // =====================================
  // TABLE COLUMNS
  // =====================================

  const programColumns = [
    {
      key: "programId",
      label: "Program ID",
      render: (program) => (
        <span className="program-id">{program.programId}</span>
      ),
    },
    {
      key: "programName",
      label: "Program Name",
      render: (program) => (
        <div className="program-name-cell">
          <div className="program-avatar">
            {program.programName?.charAt(0).toUpperCase()}
          </div>
          <span className="program-full-name">{program.programName}</span>
        </div>
      ),
    },
    {
      key: "location",
      label: "Location",
    },
    {
      key: "startDate",
      label: "Start Date",
      render: (program) =>
        new Date(program.startDate).toLocaleDateString("en-IN"),
    },
    {
      key: "endDate",
      label: "End Date",
      render: (program) =>
        new Date(program.endDate).toLocaleDateString("en-IN"),
    },
    {
      key: "budget",
      label: "Budget",
      render: (program) => formatCurrency(program.budget),
    },
    {
      key: "status",
      label: "Status",
      render: (program) => (
        <Badge
          bg=""
          className={`program-status-badge status-${program.status}`}
        >
          {program.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (program) => (
        <div className="action-buttons">
          <SButton
            variant="plain"
            className="view-btn"
            title="View program details"
            onClick={() => navigate(`/dashboard/programs/${program.programId}`)}
          >
            <FaEye />
          </SButton>

          <SButton
            variant="plain"
            className="edit-btn"
            title="Edit program"
            disabled={program.status === "archived"}
            onClick={() => openEditModal(program)}
          >
            <FaEdit />
          </SButton>

          <SButton
            variant="plain"
            className={
              program.status === "archived" ? "retrieve-btn" : "archive-btn"
            }
            title={
              program.status === "archived"
                ? "Restore program"
                : "Archive program"
            }
            onClick={() => setPendingStatusChange(program)}
          >
            {program.status === "archived" ? <FaTrashRestore /> : <FaArchive />}
          </SButton>
        </div>
      ),
    },
  ];

  // =====================================
  // PAGE UI
  // =====================================

  return (
    <div className="programs-page">
      {/* PAGE HEADER */}
      <div className="programs-header">
        <div>
          <h2 className="programs-title">Programs Management</h2>
          <p className="programs-subtitle">
            Manage and organize charity programs.
          </p>
        </div>

        <SButton variant="primary-action" onClick={openAddModal}>
          <FaPlus aria-hidden="true" />
          Add New Program
        </SButton>
      </div>

      {/* SUMMARY CARDS */}
      <div className="programs-stats">
        <Card className="program-stat-card">
          <div className="stat-icon total-icon">
            <FaFolderOpen />
          </div>
          <div>
            <h3 className="stat-number">{totalPrograms}</h3>
            <p className="stat-label">Total Programs</p>
          </div>
        </Card>

        <Card className="program-stat-card">
          <div className="stat-icon budget-icon">
            <FaFolderOpen />
          </div>
          <div>
            <h3 className="stat-number">
              {formatCurrency(summary.totalBudget)}
            </h3>
            <p className="stat-label">Total Budget</p>
          </div>
        </Card>

        <Card className="program-stat-card">
          <div className="stat-icon allocated-icon">
            <FaFolderOpen />
          </div>
          <div>
            <h3 className="stat-number">
              {formatCurrency(summary.totalAllocatedAmount)}
            </h3>
            <p className="stat-label">Allocated Amount</p>
          </div>
        </Card>

        <Card className="program-stat-card">
          <div className="stat-icon remaining-icon">
            <FaFolderOpen />
          </div>
          <div>
            <h3 className="stat-number">
              {formatCurrency(summary.remainingBudget)}
            </h3>
            <p className="stat-label">Remaining Budget</p>
          </div>
        </Card>
      </div>

      {/* PROGRAMS TABLE */}
      <Card className="programs-card">
        <div className="program-toolbar">
          <h3 className="program-section-title">All Programs</h3>

          <div className="program-toolbar-actions">
            <div className="program-search">
              <FaSearch className="program-search-icon" />
              <Form.Control
                type="text"
                aria-label="Search programs"
                placeholder="Search programs..."
                className="program-search-input"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <Form.Select
              aria-label="Filter by status"
              className="program-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">All Status</option>
              <option value="planned">Planned</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </Form.Select>
          </div>
        </div>

        {loading && (
          <div className="px-3 pt-3 d-flex align-items-center gap-2">
            <Spinner size="sm" />
            ...
          </div>
        )}

        {error && (
          <Alert variant="danger" className="mx-3 mt-3">
            {error}
          </Alert>
        )}

        <STable
          columns={programColumns}
          data={programs}
          rowKey="programId"
          className="programs-table"
          emptyMessage="No programs found."
          emptyClassName="programs-empty"
          aria-label="Programs"
        />

        <TablePagination
          page={currentPage}
          totalPages={totalPages}
          loading={loading}
          onPageChange={setCurrentPage}
          label="Programs pagination"
          itemsShown={programs.length}
          totalItems={totalPrograms}
          itemLabel="programs"
        />
      </Card>

      {/* ADD / EDIT MODAL */}
      <Modal
        show={isModalOpen}
        onHide={closeModal}
        centered
        scrollable
        size="lg"
        aria-labelledby="program-form-title"
      >
        <Modal.Header closeButton>
          <div>
            <Modal.Title as="h2" id="program-form-title">
              {editingId ? "Edit Program" : "Add New Program"}
            </Modal.Title>
            <p className="mb-0 small text-muted">
              Enter the program information below.
            </p>
          </div>
        </Modal.Header>

        <Modal.Body
          as={Form}
          id="program-form"
          className="dashboard-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <Form.Group className="modal-field">
            <Form.Label className="modal-label">
              Program Name <span className="required-star">*</span>
            </Form.Label>
            <Form.Control
              name="programName"
              value={formData.programName}
              onChange={handleInputChange}
              placeholder="Enter program name"
              isInvalid={!!validationErrors.programName}
            />
            <Form.Control.Feedback type="invalid">
              {validationErrors.programName}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="modal-field">
            <Form.Label className="modal-label">
              Description <span className="required-star">*</span>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter program description"
              isInvalid={!!validationErrors.description}
            />
            <Form.Control.Feedback type="invalid">
              {validationErrors.description}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="modal-field">
            <Form.Label className="modal-label">Objectives</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="objectives"
              value={formData.objectives}
              onChange={handleInputChange}
              placeholder="Enter each objective on a new line"
            />
            <Form.Text muted>Enter one objective per line.</Form.Text>
          </Form.Group>

          <div className="program-form-row">
            <Form.Group className="modal-field">
              <Form.Label className="modal-label">
                Start Date <span className="required-star">*</span>
              </Form.Label>
              <Form.Control
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleInputChange}
                isInvalid={!!validationErrors.startDate}
              />
              <Form.Control.Feedback type="invalid">
                {validationErrors.startDate}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="modal-field">
              <Form.Label className="modal-label">
                End Date <span className="required-star">*</span>
              </Form.Label>
              <Form.Control
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleInputChange}
                min={formData.startDate || undefined}
                isInvalid={!!validationErrors.endDate}
              />
              <Form.Control.Feedback type="invalid">
                {validationErrors.endDate}
              </Form.Control.Feedback>
            </Form.Group>
          </div>

          <Form.Group className="modal-field">
            <Form.Label className="modal-label">
              Location <span className="required-star">*</span>
            </Form.Label>
            <Form.Control
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              placeholder="Enter program location"
              isInvalid={!!validationErrors.location}
            />
            <Form.Control.Feedback type="invalid">
              {validationErrors.location}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="modal-field">
            <Form.Label className="modal-label">
              Budget (₹) <span className="required-star">*</span>
            </Form.Label>
            <Form.Control
              type="number"
              min="0"
              name="budget"
              value={formData.budget}
              onChange={handleInputChange}
              placeholder="Enter program budget"
              isInvalid={!!validationErrors.budget}
            />
            <Form.Control.Feedback type="invalid">
              {validationErrors.budget}
            </Form.Control.Feedback>
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <SButton
            variant="outline-secondary"
            label="Cancel"
            onClick={closeModal}
          />
          <SButton
            type="submit"
            form="program-form"
            label={editingId ? "Update Program" : "Save Program"}
          />
        </Modal.Footer>
      </Modal>

      {/* ARCHIVE / RESTORE CONFIRMATION */}
      <ConfirmationModal
        title={
          (pendingStatusChange?.status === "archived" ? "Restore" : "Archive") +
          " program"
        }
        message={
          pendingStatusChange?.status === "archived"
            ? "Are you sure you want to restore this program?"
            : "Are you sure you want to archive this program?"
        }
        action={
          pendingStatusChange
            ? pendingStatusChange.status === "archived"
              ? "Restore"
              : "Archive"
            : ""
        }
        onCancel={() => setPendingStatusChange(null)}
        onConfirm={() => {
          const selectedProgram = pendingStatusChange;
          setPendingStatusChange(null);

          if (selectedProgram) {
            void handleArchiveToggle(selectedProgram);
          }
        }}
      />
    </div>
  );
};

export default Programs;
