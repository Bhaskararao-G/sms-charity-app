import { useEffect, useState, useCallback } from "react";
import { Alert, Badge, Card, Form, Modal } from "react-bootstrap";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaTrashRestore,
  FaSearch,
} from "react-icons/fa";

import SButton from "../../../components/shared/Button/Button";
import ConfirmationModal from "../../../components/shared/Modal/ConfirmationModal";
import { useNotifications } from "../../../components/shared/Toast/useNotifications";
import STable from "../../../components/shared/Table/STable";
import TablePagination from "../../../components/shared/Pagination/TablePagination";

import {
  getExpenseCategories,
  createExpenseCategory,
  updateExpenseCategory,
  archiveExpenseCategory,
  activateExpenseCategory,
} from "../../../services/expenseCategoryService";

import ExpenseCategoriesMobileView from "./ExpenseCategoriesMobileView";
import "./ExpenseCategories.css";

const ExpenseCategories = () => {
  const notify = useNotifications();

  const [categories, setCategories] = useState([]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCategories, setTotalCategories] = useState(0);
  const limit = 10;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    categoryName: "",
    description: "",
  });
  const [validationErrors, setValidationErrors] = useState({});
  const [pendingStatusChange, setPendingStatusChange] = useState(null);

  const fetchCategories = useCallback(
    async (params = {}) => {
      try {
        setError("");

        const response = await getExpenseCategories({
          q: params.q ?? searchTerm.trim(),
          status: params.status ?? statusFilter,
          page: params.page ?? currentPage,
          limit,
        });

        setCategories(response.categories || []);
        setTotalCategories(response.totalCategories || 0);
        setCurrentPage(response.currentPage || 1);
        setTotalPages(response.totalPages || 1);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to fetch expense categories.",
        );
      }
    },
    [searchTerm, statusFilter, currentPage],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCategories({
        q: searchTerm.trim(),
        status: statusFilter,
        page: currentPage,
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, statusFilter, currentPage, fetchCategories]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ categoryName: "", description: "" });
    setValidationErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingId(category._id);
    setFormData({
      categoryName: category.categoryName || "",
      description: category.description || "",
    });
    setValidationErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ categoryName: "", description: "" });
    setValidationErrors({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "categoryName") {
      setValidationErrors((prev) => ({
        ...prev,
        categoryName: value.trim() ? "" : "Category name is required.",
      }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.categoryName.trim()) {
      errors.categoryName = "Category name is required.";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const categoryData = {
      categoryName: formData.categoryName.trim(),
      description: formData.description.trim(),
    };

    try {
      setSaving(true);

      if (editingId) {
        await updateExpenseCategory(editingId, categoryData);
        notify("Expense category updated successfully.", "success");
      } else {
        await createExpenseCategory(categoryData);
        notify("Expense category created successfully.", "success");
      }

      setIsModalOpen(false);
      setEditingId(null);
      setFormData({ categoryName: "", description: "" });
      setValidationErrors({});

      await fetchCategories();
    } catch (err) {
      console.error("Save Expense Category Error:", err);
      notify(
        err.response?.data?.message || "Failed to save expense category.",
        "danger",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleArchiveToggle = async (category) => {
    const isInactive = category.status === "inactive";

    try {
      if (isInactive) {
        await activateExpenseCategory(category._id);
      } else {
        await archiveExpenseCategory(category._id);
      }

      notify(
        isInactive
          ? "Expense category restored successfully."
          : "Expense category deletde successfully.",
        "success",
      );

      await fetchCategories();
    } catch (err) {
      console.error("Expense Category Status Error:", err);
      notify(
        err.response?.data?.message || "Failed to update category status.",
        "danger",
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime())
      ? "N/A"
      : parsed.toLocaleDateString("en-IN");
  };

  const categoryColumns = [
    {
      key: "categoryName",
      label: "Category Name",
      render: (category) => (
        <span className="donor-name">{category.categoryName}</span>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (category) => category.description || "N/A",
    },
    {
      key: "status",
      label: "Status",
      render: (category) => (
        <Badge
          bg=""
          className={`status-badge ${
            category.status === "active" ? "status-active" : "status-inactive"
          }`}
        >
          {category.status === "active" ? "Active" : "Deleted"}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Created Date",
      render: (category) => formatDate(category.createdAt),
    },
    {
      key: "actions",
      label: "Actions",
      render: (category) => (
        <div className="action-buttons">
          <SButton
            variant="plain"
            className="edit-btn"
            title="Edit category"
            onClick={() => openEditModal(category)}
          >
            <FaEdit />
          </SButton>

          <SButton
            variant="plain"
            className={
              category.status === "inactive"
                ? "retrieve-btn"
                : "category-delete-btn"
            }
            title={
              category.status === "inactive"
                ? "Restore category"
                : "Delete category"
            }
            onClick={() => setPendingStatusChange(category)}
          >
            {category.status === "inactive" ? <FaTrashRestore /> : <FaTrash />}
          </SButton>
        </div>
      ),
    },
  ];

  return (
    <div className="donations-page">
      <div className="donations-header">
        <div>
          <h2 className="donations-title">Expense Categories</h2>
          <p className="donations-subtitle">
            Manage and organize expense categories.
          </p>
        </div>

        <SButton variant="primary-action" onClick={openAddModal}>
          <FaPlus aria-hidden="true" />
          Add Category
        </SButton>
      </div>

      <Card className="donations-card">
        <div className="donation-toolbar donation-toolbar-desktop d-none d-md-flex">
          <h3 className="donation-section-title">All Expense Categories</h3>

          <div className="donation-toolbar-actions">
            <div className="donation-search">
              <FaSearch className="donation-search-icon" />
              <Form.Control
                type="text"
                placeholder="Search categories..."
                className="donation-search-input"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <Form.Select
              className="donation-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Deleted</option>
            </Form.Select>
          </div>
        </div>

        {error && (
          <Alert variant="danger" className="mx-3 mt-3">
            {error}
          </Alert>
        )}

        <div className="expense-categories-desktop-view d-none d-md-block">
          <STable
            columns={categoryColumns}
            data={categories}
            rowKey="_id"
            className="donations-table"
            emptyMessage="No expense categories found."
            emptyClassName="donations-empty"
            aria-label="Expense Categories"
          />
        </div>

        <div className="expense-categories-mobile-view d-md-none">
          <ExpenseCategoriesMobileView
            categories={categories}
            searchTerm={searchTerm}
            onSearchChange={(value) => {
              setSearchTerm(value);
              setCurrentPage(1);
            }}
            statusFilter={statusFilter}
            onStatusFilterChange={(value) => {
              setStatusFilter(value);
              setCurrentPage(1);
            }}
            onEdit={openEditModal}
            onStatusToggle={setPendingStatusChange}
            formatDate={formatDate}
          />
        </div>

        <TablePagination
          page={currentPage}
          totalPages={totalPages}
          onPageChange={(newPage) => setCurrentPage(newPage)}
          label="Expense categories pagination"
          itemsShown={categories.length}
          totalItems={totalCategories}
          itemLabel="expense categories"
        />
      </Card>

      <Modal
        show={isModalOpen}
        onHide={closeModal}
        backdrop={saving ? "static" : true}
        keyboard={!saving}
        centered
        scrollable
        fullscreen="md-down"
        aria-labelledby="expense-category-form-title"
      >
        <Modal.Header closeButton={!saving}>
          <div>
            <Modal.Title as="h4" id="expense-category-form-title">
              {editingId ? "Edit Expense Category" : "Add New Expense Category"}
            </Modal.Title>
            <p className="mb-0 small text-muted">
              Enter the category details below.
            </p>
          </div>
        </Modal.Header>

        <Modal.Body
          as={Form}
          id="expense-category-form"
          className="dashboard-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <Form.Group className="donation-field mb-3" controlId="category-name">
            <Form.Label className="donation-label">
              Category Name <span className="required-star">*</span>
            </Form.Label>

            <Form.Control
              type="text"
              name="categoryName"
              value={formData.categoryName}
              onChange={handleInputChange}
              isInvalid={!!validationErrors.categoryName}
              placeholder="Enter category name"
            />

            <Form.Control.Feedback type="invalid">
              {validationErrors.categoryName}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group
            className="donation-field"
            controlId="category-description"
          >
            <Form.Label className="donation-label">Description</Form.Label>

            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="donation-textarea"
              placeholder="Enter category description"
            />
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <SButton
            variant="outline-secondary"
            label="Cancel"
            onClick={closeModal}
            disabled={saving}
          />

          <SButton
            type="submit"
            form="expense-category-form"
            label={editingId ? "Update Category" : "Save Category"}
          />
        </Modal.Footer>
      </Modal>

      <ConfirmationModal
        title={
          !pendingStatusChange
            ? ""
            : pendingStatusChange.status === "inactive"
              ? "Restore expense category"
              : "Delete expense category"
        }
        message={
          pendingStatusChange?.status === "inactive"
            ? `Are you sure you want to restore "${pendingStatusChange.categoryName}"?`
            : `Are you sure you want to delete "${pendingStatusChange?.categoryName}"?`
        }
        action={
          !pendingStatusChange
            ? ""
            : pendingStatusChange.status === "inactive"
              ? "Restore"
              : "Delete"
        }
        onCancel={() => setPendingStatusChange(null)}
        onConfirm={() => {
          const category = pendingStatusChange;
          setPendingStatusChange(null);

          if (category) {
            void handleArchiveToggle(category);
          }
        }}
      />
    </div>
  );
};

export default ExpenseCategories;
