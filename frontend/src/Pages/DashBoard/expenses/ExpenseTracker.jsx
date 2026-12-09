import { useCallback, useEffect, useState } from "react";
import { Alert, Badge, Card, Form, Modal, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import {
  FaPlus,
  FaEdit,
  FaArchive,
  FaTrashRestore,
  FaSearch,
  FaMoneyBillWave,
  FaTrash,
  FaEye,
  FaHandHoldingHeart,
  FaWallet,
} from "react-icons/fa";

import { getDonations } from "../../../services/donationService";

import SButton from "../../../components/shared/Button/Button";
import ConfirmationModal from "../../../components/shared/Modal/ConfirmationModal";
import TablePagination from "../../../components/shared/Pagination/TablePagination";
import { useNotifications } from "../../../components/shared/Toast/useNotifications";
import STable from "../../../components/shared/Table/STable";
import StatsCards from "../../../components/shared/StatsCards/StatsCards";

import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  archiveExpense,
  activateExpense,
} from "../../../services/expenseTrackerService";

import { getExpenseCategories } from "../../../services/expenseCategoryService";

import "./ExpenseTracker.css";

const emptyForm = {
  category: "",
  amount: "",
  date: new Date().toISOString().slice(0, 10),
  paymentMethod: "",
  description: "",
};

const requiredFields = ["category", "amount", "date", "paymentMethod"];

const emptySummary = {
  totalAmount: 0,
  manualAmount: 0,
  programAmount: 0,
};

const ExpenseTracker = () => {
  const notify = useNotifications();
  const navigate = useNavigate();

  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  const [filters, setFilters] = useState({
    status: "",
    category: "",
    paymentMethod: "",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalExpenses, setTotalExpenses] = useState(0);

  const [summary, setSummary] = useState(emptySummary);
  const [donationTotal, setDonationTotal] = useState(0);

  const limit = 10;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ ...emptyForm });
  const [validationErrors, setValidationErrors] = useState({});

  const [pendingAction, setPendingAction] = useState(null);

  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setCurrentPage(1);
  };

  // Fetch total donations
  useEffect(() => {
    let active = true;

    const fetchDonationTotal = async () => {
      try {
        const response = await getDonations({
          page: 1,
          limit: 1,
        });

        if (active) {
          setDonationTotal(Number(response.summary?.totalAmount || 0));
        }
      } catch (error) {
        console.error("Fetch Donation Summary Error:", error);
      }
    };

    fetchDonationTotal();

    return () => {
      active = false;
    };
  }, []);

  // Fetch expenses
  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getExpenses({
        q: searchTerm.trim(),
        ...filters,
        page: currentPage,
        limit,
      });

      const records = response.expenses || [];

      setExpenses(
        records.map((item) => {
          const isProgram =
            item.sourceType === "program" ||
            item.source === "program" ||
            item.isProgramExpense === true;

          return {
            id: item._id,

            categoryId: item.category?._id || item.category || "",

            categoryName: isProgram
              ? "Program"
              : item.category?.categoryName || "N/A",

            amount: Number(item.amount || 0),
            date: item.date,
            paymentMethod: item.paymentMethod || "",

            description: isProgram
              ? item.program?.programName ||
                item.description ||
                "Program expense"
              : item.description || "",

            status: item.status || "active",

            sourceType: isProgram ? "program" : "manual",

            programName: item.program?.programName || "",

            programId: isProgram
              ? item.programId ||
                item.program?._id ||
                item.program?.programId ||
                ""
              : "",
          };
        }),
      );

      setTotalExpenses(response.totalExpenses || 0);
      setCurrentPage(response.currentPage || 1);
      setTotalPages(response.totalPages || 1);
      setSummary(response.summary || emptySummary);
    } catch (err) {
      console.error("Fetch Expenses Error:", err);

      setError(err.response?.data?.message || "Failed to fetch expenses.");
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filters, currentPage]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchExpenses();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchExpenses]);

  // Fetch active categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getExpenseCategories({
          status: "active",
          page: 1,
          limit: 100,
        });

        setCategories(response.categories || []);
      } catch (err) {
        console.error("Fetch Expense Categories Error:", err);
      }
    };

    fetchCategories();
  }, []);

  // Validation
  const validateField = (name, value) => {
    const text = String(value ?? "").trim();

    switch (name) {
      case "category":
        return text ? "" : "Please select an expense category.";

      case "amount":
        if (!text) return "Expense amount is required.";

        if (!/^\d+(\.\d{1,2})?$/.test(text) || Number(text) <= 0) {
          return "Enter a valid amount greater than zero.";
        }

        return "";

      case "date":
        if (!text) return "Expense date is required.";

        if (Number.isNaN(new Date(text).getTime())) {
          return "Please enter a valid date.";
        }

        return "";

      case "paymentMethod":
        return ["cash", "upi", "bank_transfer", "cheque"].includes(text)
          ? ""
          : "Please select a payment method.";

      default:
        return "";
    }
  };

  const validateForm = () => {
    const errors = {};

    requiredFields.forEach((field) => {
      const message = validateField(field, formData[field]);

      if (message) {
        errors[field] = message;
      }
    });

    setValidationErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setValidationErrors((prev) => ({
      ...prev,
      [name]: validateField(name, value),
    }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;

    if (requiredFields.includes(name)) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ ...emptyForm });
    setValidationErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (expense) => {
    if (expense.sourceType === "program") return;

    setEditingId(expense.id);

    setFormData({
      category: expense.categoryId,
      amount: String(expense.amount),

      date: expense.date
        ? new Date(expense.date).toISOString().slice(0, 10)
        : "",

      paymentMethod: expense.paymentMethod,
      description: expense.description,
    });

    setValidationErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ ...emptyForm });
    setValidationErrors({});
  };

  // Create / Update Expense
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const expenseData = {
      category: formData.category,
      amount: Number(formData.amount),
      date: formData.date,
      paymentMethod: formData.paymentMethod,
      description: formData.description.trim(),
    };

    try {
      setSaving(true);

      if (editingId) {
        await updateExpense(editingId, expenseData);

        notify("Expense updated successfully.", "success");
      } else {
        await createExpense(expenseData);

        notify("Expense created successfully.", "success");
      }

      setIsModalOpen(false);
      setEditingId(null);
      setFormData({ ...emptyForm });
      setValidationErrors({});

      setCurrentPage(1);
      setSearchTerm("");

      setFilters({
        status: "",
        category: "",
        paymentMethod: "",
      });

      await fetchExpenses();
    } catch (err) {
      console.error("Save Expense Error:", err);

      notify(
        err.response?.data?.message || "Failed to save expense.",
        "danger",
      );
    } finally {
      setSaving(false);
    }
  };

  // Archive / Activate
  const handleStatusToggle = async (expense) => {
    if (expense.sourceType === "program") return;

    const isArchived = expense.status === "archived";

    try {
      if (isArchived) {
        await activateExpense(expense.id);
      } else {
        await archiveExpense(expense.id);
      }

      notify(
        isArchived
          ? "Expense activated successfully."
          : "Expense archived successfully.",
        "success",
      );

      await fetchExpenses();
    } catch (err) {
      notify(
        err.response?.data?.message || "Failed to update expense status.",
        "danger",
      );
    }
  };

  // Delete
  const handleDelete = async (expense) => {
    if (!expense || expense.sourceType === "program") return;

    try {
      await deleteExpense(expense.id);

      notify("Expense deleted successfully.", "success");

      await fetchExpenses();
    } catch (err) {
      notify(
        err.response?.data?.message || "Failed to delete expense.",
        "danger",
      );
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? "N/A"
      : parsed.toLocaleDateString("en-IN");
  };

  // Format amount
  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  // Format payment method
  const formatPaymentMethod = (method) => {
    if (!method) return "Multiple";

    return (
      {
        cash: "Cash",
        upi: "UPI",
        bank_transfer: "Bank Transfer",
        cheque: "Cheque",
      }[method] || method
    );
  };

  // Table columns
  const expenseColumns = [
    {
      key: "categoryName",
      label: "Category",

      render: (expense) => (
        <span
          className={`expense-category-name ${
            expense.sourceType === "program"
              ? "expense-category-program"
              : "expense-category-manual"
          }`}
        >
          {expense.categoryName}
        </span>
      ),
    },

    {
      key: "description",
      label: "Description",

      render: (expense) => (
        <span className="expense-description">
          {expense.description || "N/A"}
        </span>
      ),
    },

    {
      key: "amount",
      label: "Amount",

      render: (expense) => (
        <strong className="dashboard-record-amount">
          {formatAmount(expense.amount)}
        </strong>
      ),
    },

    {
      key: "date",
      label: "Date",
      render: (expense) => formatDate(expense.date),
    },

    {
      key: "paymentMethod",
      label: "Payment",

      render: (expense) => (
        <Badge bg="" className="payment-badge">
          {formatPaymentMethod(expense.paymentMethod)}
        </Badge>
      ),
    },

    {
      key: "status",
      label: "Status",
      render: (expense) => {
        if (expense.sourceType === "program") {
          return (
            <Badge bg="" className="status-badge status-closed">
              Closed
            </Badge>
          );
        }

        return (
          <Badge
            bg=""
            className={`status-badge ${
              expense.status === "active" ? "status-active" : "status-inactive"
            }`}
          >
            {expense.status === "active" ? "Active" : "Archived"}
          </Badge>
        );
      },
    },

    {
      key: "actions",
      label: "Actions",

      render: (expense) =>
        expense.sourceType === "program" ? (
          expense.programId ? (
            <SButton
              variant="plain"
              className="view-btn"
              title="View Program"
              onClick={() =>
                navigate(`/dashboard/programs/${expense.programId}`)
              }
            >
              <FaEye /> View Program
            </SButton>
          ) : (
            <span className="text-muted">Program ID unavailable</span>
          )
        ) : (
          <div className="action-buttons">
            <SButton
              variant="plain"
              className="edit-btn"
              title="Edit expense"
              onClick={() => openEditModal(expense)}
            >
              <FaEdit />
            </SButton>

            <SButton
              variant="plain"
              className={
                expense.status === "archived" ? "retrieve-btn" : "archive-btn"
              }
              title={
                expense.status === "archived"
                  ? "Activate expense"
                  : "Archive expense"
              }
              onClick={() =>
                setPendingAction({
                  type: "status",
                  expense,
                })
              }
            >
              {expense.status === "archived" ? (
                <FaTrashRestore />
              ) : (
                <FaArchive />
              )}
            </SButton>

            <SButton
              variant="plain"
              className="expense-delete-btn"
              title="Delete expense"
              onClick={() =>
                setPendingAction({
                  type: "delete",
                  expense,
                })
              }
            >
              <FaTrash />
            </SButton>
          </div>
        ),
    },
  ];

  return (
    <div className="expense-tracker-page">
      {/* Header */}
      <div className="donations-header">
        <div>
          <h2 className="donations-title">Expense Tracker</h2>

          <p className="donations-subtitle">
            Track manual expenses and completed program expenses.
          </p>
        </div>

        <SButton variant="primary-action" onClick={openAddModal}>
          <FaPlus aria-hidden="true" />
          Add Expense
        </SButton>
      </div>

      {/* Statistics */}
      <StatsCards
        label="Expense statistics"
        items={[
          {
            label: "Total Donations",
            value: formatAmount(donationTotal),
            icon: FaHandHoldingHeart,
            tone: "green",
          },
          {
            label: "Total Expenses",
            value: formatAmount(summary.totalAmount),
            icon: FaMoneyBillWave,
          },
          {
            label: "Available Balance",
            value: formatAmount(donationTotal - summary.totalAmount),
            icon: FaWallet,
            tone: "violet",
          },
        ]}
      />

      {/* Expenses Table */}
      <Card className="donations-card">
        <div className="donation-toolbar">
          <h3 className="donation-section-title">All Expenses</h3>

          <div className="donation-toolbar-actions">
            {/* Search */}
            <div className="donation-search">
              <FaSearch className="donation-search-icon" />

              <Form.Control
                type="text"
                placeholder="Search expenses..."
                aria-label="Search expenses"
                className="donation-search-input"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            {/* Category Filter */}
            <Form.Select
              className="donation-filter"
              value={filters.category}
              onChange={(e) => handleFilterChange("category", e.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.categoryName}
                </option>
              ))}
            </Form.Select>

            {/* Status Filter */}
            <Form.Select
              className="donation-filter"
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </Form.Select>

            {/* Payment Filter */}
            <Form.Select
              className="donation-filter"
              value={filters.paymentMethod}
              onChange={(e) =>
                handleFilterChange("paymentMethod", e.target.value)
              }
              aria-label="Filter by payment method"
            >
              <option value="">All Payments</option>
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
            </Form.Select>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <p
            className="px-3 pt-3 d-flex align-items-center gap-2"
            role="status"
          >
            <Spinner as="span" size="sm" />
            Loading expenses...
          </p>
        )}

        {/* Error */}
        {error && (
          <Alert variant="danger" className="mx-3 mt-3">
            {error}
          </Alert>
        )}

        {/* Table */}
        <STable
          columns={expenseColumns}
          data={expenses}
          rowKey="id"
          className="expense-tracker-table"
          emptyMessage="No expenses found."
          emptyClassName="donations-empty"
          aria-label="Expense Tracker"
        />

        {/* Pagination */}
        <TablePagination
          page={currentPage}
          totalPages={totalPages}
          loading={loading}
          onPageChange={setCurrentPage}
          label="Expense pagination"
          itemsShown={expenses.length}
          totalItems={totalExpenses}
          itemLabel="expenses"
        />
      </Card>

      {/* Add / Edit Expense Modal */}
      <Modal
        show={isModalOpen}
        onHide={closeModal}
        backdrop={saving ? "static" : true}
        keyboard={!saving}
        centered
        scrollable
        aria-labelledby="expense-form-title"
      >
        <Modal.Header closeButton={!saving}>
          <div>
            <Modal.Title as="h4" id="expense-form-title">
              {editingId ? "Edit Expense" : "Add New Expense"}
            </Modal.Title>

            <p className="mb-0 small text-muted">
              Enter the expense details below.
            </p>
          </div>
        </Modal.Header>

        <Modal.Body
          as={Form}
          id="expense-form"
          className="dashboard-form"
          onSubmit={handleSubmit}
          noValidate
        >
          {/* Category */}
          <Form.Group className="expense-field mb-3">
            <Form.Label className="donation-label">
              Expense Category <span className="required-star">*</span>
            </Form.Label>

            <Form.Select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              onBlur={handleBlur}
              isInvalid={!!validationErrors.category}
            >
              <option value="">Select expense category</option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.categoryName}
                </option>
              ))}
            </Form.Select>

            <Form.Control.Feedback type="invalid">
              {validationErrors.category}
            </Form.Control.Feedback>

            {!categories.length && (
              <p className="donation-hint">
                No active categories available. Please create an expense
                category first.
              </p>
            )}
          </Form.Group>

          {/* Amount */}
          <Form.Group className="expense-field mb-3">
            <Form.Label className="donation-label">
              Amount (₹) <span className="required-star">*</span>
            </Form.Label>

            <Form.Control
              type="number"
              name="amount"
              min="0.01"
              step="0.01"
              placeholder="Enter expense amount"
              value={formData.amount}
              onChange={handleInputChange}
              onBlur={handleBlur}
              isInvalid={!!validationErrors.amount}
            />

            <Form.Control.Feedback type="invalid">
              {validationErrors.amount}
            </Form.Control.Feedback>
          </Form.Group>

          {/* Date */}
          <Form.Group className="expense-field mb-3">
            <Form.Label className="donation-label">
              Expense Date <span className="required-star">*</span>
            </Form.Label>

            <Form.Control
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              onBlur={handleBlur}
              isInvalid={!!validationErrors.date}
            />

            <Form.Control.Feedback type="invalid">
              {validationErrors.date}
            </Form.Control.Feedback>
          </Form.Group>

          {/* Payment Method */}
          <Form.Group className="expense-field mb-3">
            <Form.Label className="donation-label">
              Payment Method <span className="required-star">*</span>
            </Form.Label>

            <Form.Select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleInputChange}
              onBlur={handleBlur}
              isInvalid={!!validationErrors.paymentMethod}
            >
              <option value="">Select payment method</option>

              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
            </Form.Select>

            <Form.Control.Feedback type="invalid">
              {validationErrors.paymentMethod}
            </Form.Control.Feedback>
          </Form.Group>

          {/* Description */}
          <Form.Group className="dashboard-form-full-width">
            <Form.Label className="donation-label">Description</Form.Label>

            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="donation-textarea"
              placeholder="Enter expense description"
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
            form="expense-form"
            loading={saving}
            label={editingId ? "Update Expense" : "Save Expense"}
          />
        </Modal.Footer>
      </Modal>

      {/* Confirmation Modal */}
      <ConfirmationModal
        title={
          pendingAction?.type === "delete"
            ? "Delete expense"
            : pendingAction?.expense?.status === "archived"
              ? "Activate expense"
              : "Archive expense"
        }
        message={
          pendingAction?.type === "delete"
            ? "Are you sure you want to permanently delete this expense?"
            : pendingAction?.expense?.status === "archived"
              ? "Are you sure you want to activate this expense?"
              : "Are you sure you want to archive this expense?"
        }
        action={
          !pendingAction
            ? ""
            : pendingAction.type === "delete"
              ? "Delete"
              : pendingAction.expense?.status === "archived"
                ? "Activate"
                : "Archive"
        }
        onCancel={() => setPendingAction(null)}
        onConfirm={async () => {
          const action = pendingAction;

          if (!action) return;

          setPendingAction(null);

          if (action.type === "delete") {
            await handleDelete(action.expense);
          } else {
            await handleStatusToggle(action.expense);
          }
        }}
      />
    </div>
  );
};

export default ExpenseTracker;
