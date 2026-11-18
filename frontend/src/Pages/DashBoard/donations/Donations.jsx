import { useEffect, useState } from "react";
import {
  getDonations,
  createDonation,
  updateDonation,
  archiveDonation,
  activateDonation,
  downloadDonationReceipt,
} from "../../../services/donationService";
import { getMembers } from "../../../services/memberService";
import { getOrganizations } from "../../../services/organizationService";
import {
  FaPlus,
  FaEdit,
  FaArchive,
  FaTrashRestore,
  FaSearch,
  FaTimes,
  FaHandHoldingHeart,
  FaRupeeSign,
  FaDownload,
} from "react-icons/fa";
import STable from "../../../components/shared/Table/STable";
import "./Donations.css";

const emptyForm = {
  donorType: "individual",
  user: "",
  organization: "",
  amount: "",
  paymentMethod: "",
  purpose: "",
  donationDate: new Date().toISOString().slice(0, 10),
};

const requiredFields = ["donorType", "amount", "paymentMethod", "donationDate"];

const Donations = () => {
  const [donations, setDonations] = useState([]);
  const [members, setMembers] = useState([]);
  const [organizations, setOrganizations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    donorType: "",
    paymentMethod: "",
  });

  const [totalDonations, setTotalDonations] = useState(0);
  const [donationSummary, setDonationSummary] = useState({
    totalCount: 0,
    totalAmount: 0,
    individualCount: 0,
    individualAmount: 0,
    organizationCount: 0,
    organizationAmount: 0,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(5);
  const [totalPages, setTotalPages] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ ...emptyForm });
  const [validationErrors, setValidationErrors] = useState({});

  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setCurrentPage(1);
  };

  // Fetch donations
  useEffect(() => {
    const fetchDonations = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDonations({
          q: searchTerm.trim(),
          ...filters,
          page: currentPage,
          limit,
        });

        const formattedDonations = (response.donations || []).map((item) => ({
          id: item._id,
          receiptNumber:
            item.receiptNumber || item.receipt?.receiptNumber || "N/A",
          donorType: item.donorType,
          donorName:
            item.donorType === "organization"
              ? item.organization?.name || "N/A"
              : item.user?.fullName || "N/A",
          userId: item.user?._id || item.user || "",
          organizationId: item.organization?._id || item.organization || "",
          amount: Number(item.amount || 0),
          paymentMethod: item.paymentMethod,
          purpose: item.purpose || "",
          donationDate: item.donationDate,
          status: item.status || "active",
        }));

        setDonations(formattedDonations);
        setTotalDonations(response.totalDonations || 0);
        setDonationSummary(
          response.summary || {
            totalCount: 0,
            totalAmount: 0,
            individualCount: 0,
            individualAmount: 0,
            organizationCount: 0,
            organizationAmount: 0,
          },
        );
        setCurrentPage(response.currentPage || 1);
        setTotalPages(response.totalPages || 1);
      } catch (err) {
        console.error("Fetch Donations Error:", err);
        setError(err.response?.data?.message || "Failed to fetch donations.");
      } finally {
        setLoading(false);
      }
    };

    fetchDonations();
  }, [searchTerm, filters, currentPage, limit]);

  // Fetch active members and organizations for donor dropdowns
  useEffect(() => {
    const fetchDonorOptions = async () => {
      try {
        const [memberResponse, organizationResponse] = await Promise.all([
          getMembers({ status: "active", page: 1, limit: 100 }),
          getOrganizations(),
        ]);

        setMembers(
          (memberResponse.members || []).filter(
            (item) => item.user?.status === "active",
          ),
        );

        setOrganizations(
          (organizationResponse.organizations || []).filter(
            (item) => item.status === "active",
          ),
        );
      } catch (err) {
        console.error("Fetch Donor Options Error:", err);
      }
    };

    fetchDonorOptions();
  }, []);

  // Field validation
  const validateField = (name, value) => {
    const text = String(value ?? "").trim();

    switch (name) {
      case "donorType":
        return ["individual", "organization"].includes(text)
          ? ""
          : "Please select donor type.";

      case "user":
        if (formData.donorType === "individual" && !text) {
          return "Please select an individual donor.";
        }
        return "";

      case "organization":
        if (formData.donorType === "organization" && !text) {
          return "Please select an organization.";
        }
        return "";

      case "amount":
        if (!text) return "Donation amount is required.";
        if (!/^\d+(\.\d{1,2})?$/.test(text) || Number(text) <= 0) {
          return "Enter a valid amount greater than zero.";
        }
        return "";

      case "paymentMethod":
        return text ? "" : "Please select a payment method.";

      case "donationDate":
        if (!text) return "Donation date is required.";
        if (Number.isNaN(new Date(text).getTime())) {
          return "Please enter a valid donation date.";
        }
        return "";

      default:
        return "";
    }
  };

  const validateForm = () => {
    const errors = {};

    requiredFields.forEach((field) => {
      const message = validateField(field, formData[field]);
      if (message) errors[field] = message;
    });

    const donorField =
      formData.donorType === "individual" ? "user" : "organization";

    const donorError = validateField(donorField, formData[donorField]);
    if (donorError) errors[donorField] = donorError;

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "donorType") {
      setFormData((prev) => ({
        ...prev,
        donorType: value,
        user: "",
        organization: "",
      }));

      setValidationErrors((prev) => ({
        ...prev,
        donorType: "",
        user: "",
        organization: "",
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));

    const error = validateField(name, value);
    setValidationErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (
      requiredFields.includes(name) ||
      name === "user" ||
      name === "organization"
    ) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    }
  };

  const getInputClass = (field) =>
    `modal-input ${validationErrors[field] ? "input-invalid" : ""}`;

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ ...emptyForm });
    setValidationErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (donation) => {
    setEditingId(donation.id);

    setFormData({
      donorType: donation.donorType,
      user: donation.userId,
      organization: donation.organizationId,
      amount: String(donation.amount),
      paymentMethod: donation.paymentMethod || "",
      purpose: donation.purpose || "",
      donationDate: donation.donationDate
        ? new Date(donation.donationDate).toISOString().slice(0, 10)
        : "",
    });

    setValidationErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ ...emptyForm });
    setValidationErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const donationData = {
      donorType: formData.donorType,
      amount: Number(formData.amount),
      paymentMethod: formData.paymentMethod,
      purpose: formData.purpose.trim(),
      donationDate: formData.donationDate,
      ...(formData.donorType === "individual"
        ? { user: formData.user }
        : { organization: formData.organization }),
    };

    try {
      setSaving(true);

      if (editingId) {
        await updateDonation(editingId, donationData);
        alert("Donation updated successfully!");
      } else {
        await createDonation(donationData);
        alert("Donation created successfully!");
      }

      closeModal();
      setCurrentPage(1);
      setSearchTerm("");
      setFilters({
        status: "",
        donorType: "",
        paymentMethod: "",
      });
    } catch (err) {
      console.error("Save Donation Error:", err);
      alert(err.response?.data?.message || "Failed to save donation.");
    } finally {
      setSaving(false);
    }
  };

  // Archive / activate donation
  const handleArchiveToggle = async (donation) => {
    const isArchived = donation.status === "archived";

    const confirmed = window.confirm(
      isArchived
        ? "Are you sure you want to activate this donation?"
        : "Are you sure you want to archive this donation?",
    );

    if (!confirmed) return;

    try {
      if (isArchived) {
        await activateDonation(donation.id);
      } else {
        await archiveDonation(donation.id);
      }

      setDonations((prev) =>
        prev.map((item) =>
          item.id === donation.id
            ? { ...item, status: isArchived ? "active" : "archived" }
            : item,
        ),
      );
      const response = await getDonations({
        page: currentPage,
        limit,
      });

      setDonationSummary(response.summary);

      alert(
        isArchived
          ? "Donation activated successfully."
          : "Donation archived successfully.",
      );
    } catch (err) {
      console.error("Archive Donation Error:", err);
      alert(err.response?.data?.message || "Failed to update donation status.");
    }
  };
  const handleDownloadReceipt = async (donation) => {
    try {
      if (!donation.receiptNumber || donation.receiptNumber === "N/A") {
        alert("Receipt number is not available.");
        return;
      }

      const blob = await downloadDonationReceipt(donation.receiptNumber);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${donation.receiptNumber}.pdf`;

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download Receipt Error:", err);
      alert(err.response?.data?.message || "Failed to download receipt.");
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime())
      ? "N/A"
      : parsed.toLocaleDateString("en-IN");
  };

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  const donationColumns = [
    {
      key: "receiptNumber",
      label: "Receipt No.",
      render: (donation) => (
        <span className="donation-receipt">{donation.receiptNumber}</span>
      ),
    },
    {
      key: "donorName",
      label: "Donor",
      render: (donation) => (
        <div className="donor-profile">
          <div className="donor-avatar">
            {(donation.donorName || "D").charAt(0).toUpperCase()}
          </div>
          <div>
            <span className="donor-name">{donation.donorName}</span>
            <small>{donation.donorType}</small>
          </div>
        </div>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      render: (donation) => (
        <strong className="donation-amount">
          {formatAmount(donation.amount)}
        </strong>
      ),
    },
    {
      key: "paymentMethod",
      label: "Payment",
      render: (donation) => (
        <span className="payment-badge">
          {(donation.paymentMethod || "").replace("_", " ")}
        </span>
      ),
    },
    {
      key: "purpose",
      label: "Purpose",
      render: (donation) => donation.purpose || "N/A",
    },
    {
      key: "donationDate",
      label: "Date",
      render: (donation) => formatDate(donation.donationDate),
    },
    {
      key: "status",
      label: "Status",
      render: (donation) => (
        <span
          className={`status-badge ${
            donation.status === "active" ? "status-active" : "status-inactive"
          }`}
        >
          {donation.status}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (donation) => (
        <div className="action-buttons">
          <button
            type="button"
            className="edit-btn"
            onClick={() => openEditModal(donation)}
            title="Edit donation"
          >
            <FaEdit />
          </button>

          <button
            type="button"
            className="download-btn"
            onClick={() => handleDownloadReceipt(donation)}
            title="Download receipt"
            disabled={
              !donation.receiptNumber || donation.receiptNumber === "N/A"
            }
          >
            <FaDownload />
          </button>

          <button
            type="button"
            className={
              donation.status === "archived" ? "retrieve-btn" : "archive-btn"
            }
            onClick={() => handleArchiveToggle(donation)}
            title={
              donation.status === "archived"
                ? "Activate donation"
                : "Archive donation"
            }
          >
            {donation.status === "archived" ? (
              <FaTrashRestore />
            ) : (
              <FaArchive />
            )}
          </button>
        </div>
      ),
    },
  ];

  const pageAmount = donations.reduce(
    (sum, donation) => sum + donation.amount,
    0,
  );

  return (
    <div className="donations-page">
      <div className="donations-header">
        <div>
          <h2 className="donations-title">Donations Management</h2>
          <p className="donations-subtitle">
            Manage individual and organization donations.
          </p>
        </div>

        <button
          type="button"
          className="add-donation-btn"
          onClick={openAddModal}
        >
          <FaPlus />
          Add Donation
        </button>
      </div>

      <div className="donations-stats">
        <div className="donation-stat-card">
          <div className="donation-stat-icon total-donations-icon">
            <FaHandHoldingHeart />
          </div>
          <div>
            <h3 className="donation-stat-number">
              {donationSummary.totalCount}
            </h3>
            <p className="donation-stat-label">Total Donations</p>
            <strong>{formatAmount(donationSummary.totalAmount)}</strong>
          </div>
        </div>

        <div className="donation-stat-card">
          <div className="donation-stat-icon total-amount-icon">
            <FaRupeeSign />
          </div>
          <div>
            <h3 className="donation-stat-number">
              {donationSummary.individualCount}
            </h3>
            <p className="donation-stat-label">Individual Donations</p>
            <strong>{formatAmount(donationSummary.individualAmount)}</strong>
          </div>
        </div>

        <div className="donation-stat-card">
          <div className="donation-stat-icon total-amount-icon">
            <FaRupeeSign />
          </div>
          <div>
            <h3 className="donation-stat-number">
              {donationSummary.organizationCount}
            </h3>
            <p className="donation-stat-label">Organization Donations</p>
            <strong>{formatAmount(donationSummary.organizationAmount)}</strong>
          </div>
        </div>
      </div>

      {/* DONATIONS TABLE */}
      <div className="donations-card">
        <div className="donation-toolbar">
          <h3 className="donation-section-title">All Donations</h3>

          <div className="donation-toolbar-actions">
            <div className="donation-search">
              <FaSearch className="donation-search-icon" />
              <input
                type="text"
                placeholder="Search donations..."
                className="donation-search-input"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <select
              className="donation-filter"
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>

            <select
              className="donation-filter"
              value={filters.donorType}
              onChange={(e) => handleFilterChange("donorType", e.target.value)}
            >
              <option value="">All Donors</option>
              <option value="individual">Individual</option>
              <option value="organization">Organization</option>
            </select>

            <select
              className="donation-filter"
              value={filters.paymentMethod}
              onChange={(e) =>
                handleFilterChange("paymentMethod", e.target.value)
              }
            >
              <option value="">All Payments</option>
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
            </select>
          </div>
        </div>

        {loading && <p className="donation-message">Loading donations...</p>}
        {error && <p className="donation-error">{error}</p>}

        <STable
          columns={donationColumns}
          data={donations}
          rowKey="id"
          className="donations-table"
          emptyMessage="No donations found."
          emptyClassName="donations-empty"
          aria-label="Donations"
        />

        <div className="pagination-controls">
          <button
            type="button"
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage <= 1 || loading}
          >
            Previous
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() =>
              setCurrentPage((prev) => Math.min(totalPages, prev + 1))
            }
            disabled={currentPage >= totalPages || loading}
          >
            Next
          </button>
        </div>

        <div className="donations-footer">
          Showing {donations.length} of {totalDonations} donations
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="donation-modal-overlay">
          <div className="donation-modal">
            <div className="donation-modal-header">
              <div>
                <h3 className="donation-modal-title">
                  {editingId ? "Edit Donation" : "Add New Donation"}
                </h3>
                <p className="donation-modal-description">
                  Enter the donation details below.
                </p>
              </div>

              <button
                type="button"
                className="donation-modal-close"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="donation-modal-body">
                {/* DONOR TYPE */}
                <div className="donation-field">
                  <label className="donation-label">
                    Donor Type <span className="required-star">*</span>
                  </label>
                  <select
                    name="donorType"
                    value={formData.donorType}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClass("donorType")}
                    aria-invalid={!!validationErrors.donorType}
                  >
                    <option value="individual">Individual</option>
                    <option value="organization">Organization</option>
                  </select>
                  {validationErrors.donorType && (
                    <p className="validation-error">
                      {validationErrors.donorType}
                    </p>
                  )}
                </div>

                {/* INDIVIDUAL MEMBER */}
                {formData.donorType === "individual" && (
                  <div className="donation-field">
                    <label className="donation-label">
                      Select Member <span className="required-star">*</span>
                    </label>
                    <select
                      name="user"
                      value={formData.user}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      className={getInputClass("user")}
                      aria-invalid={!!validationErrors.user}
                    >
                      <option value="">Select individual donor</option>
                      {members.map((member) => (
                        <option key={member._id} value={member.user?._id}>
                          {member.user?.fullName} ({member.memberId})
                        </option>
                      ))}
                    </select>
                    {validationErrors.user && (
                      <p className="validation-error">
                        {validationErrors.user}
                      </p>
                    )}
                    {!members.length && (
                      <p className="donation-hint">
                        No active members available.
                      </p>
                    )}
                  </div>
                )}

                {/* ORGANIZATION */}
                {formData.donorType === "organization" && (
                  <div className="donation-field">
                    <label className="donation-label">
                      Select Organization{" "}
                      <span className="required-star">*</span>
                    </label>
                    <select
                      name="organization"
                      value={formData.organization}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      className={getInputClass("organization")}
                      aria-invalid={!!validationErrors.organization}
                    >
                      <option value="">Select organization</option>
                      {organizations.map((organization) => (
                        <option key={organization._id} value={organization._id}>
                          {organization.name}
                        </option>
                      ))}
                    </select>
                    {validationErrors.organization && (
                      <p className="validation-error">
                        {validationErrors.organization}
                      </p>
                    )}
                    {!organizations.length && (
                      <p className="donation-hint">
                        No active organizations available.
                      </p>
                    )}
                  </div>
                )}

                {/* AMOUNT */}
                <div className="donation-field">
                  <label className="donation-label">
                    Amount (₹) <span className="required-star">*</span>
                  </label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClass("amount")}
                    placeholder="Enter donation amount"
                    min="0.01"
                    step="0.01"
                    aria-invalid={!!validationErrors.amount}
                  />
                  {validationErrors.amount && (
                    <p className="validation-error">
                      {validationErrors.amount}
                    </p>
                  )}
                </div>

                {/* PAYMENT METHOD */}
                <div className="donation-field">
                  <label className="donation-label">
                    Payment Method <span className="required-star">*</span>
                  </label>
                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClass("paymentMethod")}
                    aria-invalid={!!validationErrors.paymentMethod}
                  >
                    <option value="">Select payment method</option>
                    <option value="cash">Cash</option>
                    <option value="upi">UPI</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="cheque">Cheque</option>
                  </select>
                  {validationErrors.paymentMethod && (
                    <p className="validation-error">
                      {validationErrors.paymentMethod}
                    </p>
                  )}
                </div>

                {/* DONATION DATE */}
                <div className="donation-field">
                  <label className="donation-label">
                    Donation Date <span className="required-star">*</span>
                  </label>
                  <input
                    type="date"
                    name="donationDate"
                    value={formData.donationDate}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClass("donationDate")}
                    aria-invalid={!!validationErrors.donationDate}
                  />
                  {validationErrors.donationDate && (
                    <p className="validation-error">
                      {validationErrors.donationDate}
                    </p>
                  )}
                </div>

                {/* PURPOSE */}
                <div className="donation-field donation-full-width">
                  <label className="donation-label">Purpose</label>
                  <textarea
                    name="purpose"
                    value={formData.purpose}
                    onChange={handleInputChange}
                    className="modal-input donation-textarea"
                    placeholder="Enter donation purpose"
                    rows={3}
                  />
                </div>
              </div>

              <div className="donation-modal-footer">
                <button
                  type="button"
                  className="donation-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="donation-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Donation"
                      : "Save Donation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Donations;
