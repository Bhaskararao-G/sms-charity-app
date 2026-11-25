import { useEffect, useState } from "react";
import { Alert, Badge, Card, Form, Modal, Spinner } from "react-bootstrap";
import SButton from "../../../components/shared/Button/Button";
import ConfirmationModal from "../../../components/shared/Modal/ConfirmationModal";
import TablePagination from "../../../components/shared/Pagination/TablePagination";
import { useNotifications } from "../../../components/shared/Toast/useNotifications";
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
  const notify = useNotifications();
  const [pendingStatusChange, setPendingStatusChange] = useState(null);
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
        notify("Donation updated successfully!", "success");
      } else {
        await createDonation(donationData);
        notify("Donation created successfully!", "success");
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
      notify(err.response?.data?.message || "Failed to save donation.", "danger");
    } finally {
      setSaving(false);
    }
  };

  // Archive / activate donation
  const handleArchiveToggle = async (donation) => {
    const isArchived = donation.status === "archived";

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

      notify(
        isArchived
          ? "Donation activated successfully."
          : "Donation archived successfully.",
        "success",
      );
    } catch (err) {
      console.error("Archive Donation Error:", err);
      notify(err.response?.data?.message || "Failed to update donation status.", "danger");
    }
  };
  const handleDownloadReceipt = async (donation) => {
    try {
      if (!donation.receiptNumber || donation.receiptNumber === "N/A") {
        notify("Receipt number is not available.", "danger");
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
      notify(err.response?.data?.message || "Failed to download receipt.", "danger");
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
        <Badge bg="" className="payment-badge">
          {(donation.paymentMethod || "").replace("_", " ")}
        </Badge>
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
        <Badge bg=""
          className={`status-badge ${
            donation.status === "active" ? "status-active" : "status-inactive"
          }`}
        >
          {donation.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (donation) => (
        <div className="action-buttons">
          <SButton
            variant="plain"
            className="edit-btn"
            onClick={() => openEditModal(donation)}
            title="Edit donation"
          >
            <FaEdit />
          </SButton>

          <SButton
            variant="plain"
            className="download-btn"
            onClick={() => handleDownloadReceipt(donation)}
            title="Download receipt"
            disabled={
              !donation.receiptNumber || donation.receiptNumber === "N/A"
            }
          >
            <FaDownload />
          </SButton>

          <SButton
            variant="plain"
            className={
              donation.status === "archived" ? "retrieve-btn" : "archive-btn"
            }
            onClick={() => setPendingStatusChange(donation)}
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
          </SButton>
        </div>
      ),
    },
  ];

  return (
    <div className="donations-page">
      <div className="donations-header">
        <div>
          <h2 className="donations-title">Donations Management</h2>
          <p className="donations-subtitle">
            Manage individual and organization donations.
          </p>
        </div>

        <SButton variant="primary-action" onClick={openAddModal}>
          <FaPlus aria-hidden="true" />
          Add Donation
        </SButton>
      </div>

      <div className="donations-stats">
        <Card className="donation-stat-card">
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
        </Card>

        <Card className="donation-stat-card">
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
        </Card>

        <Card className="donation-stat-card">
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
        </Card>
      </div>

      {/* DONATIONS TABLE */}
      <Card className="donations-card">
        <div className="donation-toolbar">
          <h3 className="donation-section-title">All Donations</h3>

          <div className="donation-toolbar-actions">
            <div className="donation-search">
              <FaSearch className="donation-search-icon" />
              <Form.Control
                type="text"
                aria-label="Search donations"
                placeholder="Search donations..."
                className="donation-search-input"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <Form.Select
              aria-label="Filter by status"
              className="donation-filter"
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </Form.Select>

            <Form.Select
              aria-label="Filter by donor type"
              className="donation-filter"
              value={filters.donorType}
              onChange={(e) => handleFilterChange("donorType", e.target.value)}
            >
              <option value="">All Donors</option>
              <option value="individual">Individual</option>
              <option value="organization">Organization</option>
            </Form.Select>

            <Form.Select
              aria-label="Filter by payment method"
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
            </Form.Select>
          </div>
        </div>

        {loading && (
          <p className="px-3 pt-3 d-flex align-items-center gap-2" role="status">
            <Spinner as="span" size="sm" aria-hidden="true" /> Loading donations...
          </p>
        )}
        {error && <Alert variant="danger" className="mx-3 mt-3">{error}</Alert>}

        <STable
          columns={donationColumns}
          data={donations}
          rowKey="id"
          className="donations-table"
          emptyMessage="No donations found."
          emptyClassName="donations-empty"
          aria-label="Donations"
        />

        <TablePagination
          page={currentPage}
          totalPages={totalPages}
          loading={loading}
          onPageChange={setCurrentPage}
          label="Donations pagination"
          itemsShown={donations.length}
          totalItems={totalDonations}
          itemLabel="donations"
        />
      </Card>

      <Modal
        show={isModalOpen}
        onHide={closeModal}
        backdrop={saving ? "static" : true}
        keyboard={!saving}
        centered
        scrollable
        size="lg"
        aria-labelledby="donation-form-title"
        aria-describedby="donation-form-description"
      >
        <Modal.Header closeButton={!saving}>
          <div>
            <Modal.Title as="h2" id="donation-form-title">
              {editingId ? "Edit Donation" : "Add New Donation"}
            </Modal.Title>
            <p id="donation-form-description" className="mb-0 small text-muted">
              Enter the donation details below.
            </p>
          </div>
        </Modal.Header>
        <Modal.Body as={Form} id="donation-form" className="dashboard-form" onSubmit={handleSubmit} noValidate>
          {/* DONOR TYPE */}
          <Form.Group className="donation-field" controlId="donation-donorType">
            <Form.Label className="donation-label">
              Donor Type <span className="required-star">*</span>
            </Form.Label>
            <Form.Select
              name="donorType"
              value={formData.donorType}
              onChange={handleInputChange}
              onBlur={handleBlur}
              isInvalid={!!validationErrors.donorType}
              aria-invalid={!!validationErrors.donorType}
              aria-describedby={validationErrors.donorType ? "donation-donorType-error" : undefined}
            >
              <option value="individual">Individual</option>
              <option value="organization">Organization</option>
            </Form.Select>
            {validationErrors.donorType && (
              <Form.Control.Feedback type="invalid" id="donation-donorType-error">
                {validationErrors.donorType}
              </Form.Control.Feedback>
            )}
          </Form.Group>

          {/* INDIVIDUAL MEMBER */}
          {formData.donorType === "individual" && (
            <Form.Group className="donation-field" controlId="donation-user">
              <Form.Label className="donation-label">
                Select Member <span className="required-star">*</span>
              </Form.Label>
              <Form.Select
                name="user"
                value={formData.user}
                onChange={handleInputChange}
                onBlur={handleBlur}
                isInvalid={!!validationErrors.user}
                aria-invalid={!!validationErrors.user}
                aria-describedby={validationErrors.user ? "donation-user-error" : undefined}
              >
                <option value="">Select individual donor</option>
                {members.map((member) => (
                  <option key={member._id} value={member.user?._id}>
                    {member.user?.fullName} ({member.memberId})
                  </option>
                ))}
              </Form.Select>
              {validationErrors.user && (
                <Form.Control.Feedback type="invalid" id="donation-user-error">
                  {validationErrors.user}
                </Form.Control.Feedback>
              )}
              {!members.length && (
                <p className="donation-hint">
                  No active members available.
                </p>
              )}
            </Form.Group>  
          )}

          {/* ORGANIZATION */}
          {formData.donorType === "organization" && (
            <Form.Group className="donation-field" controlId="donation-organization">
              <Form.Label className="donation-label">
                Select Organization{" "}
                <span className="required-star">*</span>
              </Form.Label>
              <Form.Select
                name="organization"
                value={formData.organization}
                onChange={handleInputChange}
                onBlur={handleBlur}
                isInvalid={!!validationErrors.organization}
                aria-invalid={!!validationErrors.organization}
                aria-describedby={validationErrors.organization ? "donation-organization-error" : undefined}
              >
                <option value="">Select organization</option>
                {organizations.map((organization) => (
                  <option key={organization._id} value={organization._id}>
                    {organization.name}
                  </option>
                ))}
              </Form.Select>
              {validationErrors.organization && (
                <Form.Control.Feedback type="invalid" id="donation-organization-error">
                  {validationErrors.organization}
                </Form.Control.Feedback>
              )}
              {!organizations.length && (
                <p className="donation-hint">
                  No active organizations available.
                </p>
              )}
            </Form.Group>
          )}

          {/* AMOUNT */}
          <Form.Group className="donation-field" controlId="donation-amount">
            <Form.Label className="donation-label">
              Amount (₹) <span className="required-star">*</span>
            </Form.Label>
            <Form.Control
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Enter donation amount"
              min="0.01"
              step="0.01"
              isInvalid={!!validationErrors.amount}
              aria-invalid={!!validationErrors.amount}
              aria-describedby={validationErrors.amount ? "donation-amount-error" : undefined}
            />
            {validationErrors.amount && (
              <Form.Control.Feedback type="invalid" id="donation-amount-error">
                {validationErrors.amount}
              </Form.Control.Feedback>
            )}
          </Form.Group>

          {/* PAYMENT METHOD */}
          <Form.Group className="donation-field" controlId="donation-paymentMethod">
            <Form.Label className="donation-label">
              Payment Method <span className="required-star">*</span>
            </Form.Label>
            <Form.Select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleInputChange}
              onBlur={handleBlur}
              isInvalid={!!validationErrors.paymentMethod}
              aria-invalid={!!validationErrors.paymentMethod}
              aria-describedby={validationErrors.paymentMethod ? "donation-paymentMethod-error" : undefined}
            >
              <option value="">Select payment method</option>
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
            </Form.Select>
            {validationErrors.paymentMethod && (
              <Form.Control.Feedback type="invalid" id="donation-paymentMethod-error">
                {validationErrors.paymentMethod}
              </Form.Control.Feedback>
            )}
          </Form.Group>

          {/* DONATION DATE */}
          <Form.Group className="donation-field" controlId="donation-donationDate">
            <Form.Label className="donation-label">
              Donation Date <span className="required-star">*</span>
            </Form.Label>
            <Form.Control
              type="date"
              name="donationDate"
              value={formData.donationDate}
              onChange={handleInputChange}
              onBlur={handleBlur}
              isInvalid={!!validationErrors.donationDate}
              aria-invalid={!!validationErrors.donationDate}
              aria-describedby={validationErrors.donationDate ? "donation-donationDate-error" : undefined}
            />
            {validationErrors.donationDate && (
              <Form.Control.Feedback type="invalid" id="donation-donationDate-error">
                {validationErrors.donationDate}
              </Form.Control.Feedback>
            )}
          </Form.Group>

          {/* PURPOSE */}
          <Form.Group className="dashboard-form-full-width" controlId="donation-purpose">
            <Form.Label className="donation-label">Purpose</Form.Label>
            <Form.Control as="textarea"
              name="purpose"
              value={formData.purpose}
              onChange={handleInputChange}
              className="donation-textarea"
              placeholder="Enter donation purpose"
              rows={3}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <SButton variant="outline-secondary" label="Cancel" onClick={closeModal} disabled={saving} />
          <SButton
            type="submit"
            form="donation-form"
            loading={saving}
            label={editingId ? "Update Donation" : "Save Donation"}
          />
        </Modal.Footer>
      </Modal>
      <ConfirmationModal
        title={(pendingStatusChange?.status === "archived" ? "Activate" : "Archive") + " donation"}
        message={pendingStatusChange?.status === "archived"
          ? "Are you sure you want to activate this donation?"
          : "Are you sure you want to archive this donation?"}
        action={pendingStatusChange && (pendingStatusChange?.status === "archived" ? "Activate" : "Archive")}
        onCancel={() => setPendingStatusChange(null)}
        onConfirm={() => {
          setPendingStatusChange(null);
          void handleArchiveToggle(pendingStatusChange);
        }}
      />
    </div>
  );
};

export default Donations;
