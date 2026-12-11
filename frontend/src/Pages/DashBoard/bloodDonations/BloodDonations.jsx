import { useCallback, useEffect, useState } from "react";
import { Alert, Badge, Card, Form, Modal, Spinner } from "react-bootstrap";
import {
  FaPlus,
  FaEdit,
  FaTrashRestore,
  FaSearch,
  FaTint,
  FaTrash,
  FaUsers,
} from "react-icons/fa";

import { getMembers } from "../../../services/memberService";
import {
  getBloodDonations,
  createBloodDonation,
  updateBloodDonation,
  archiveBloodDonation,
  activateBloodDonation,
} from "../../../services/bloodDonationService";

import SButton from "../../../components/shared/Button/Button";
import ConfirmationModal from "../../../components/shared/Modal/ConfirmationModal";
import TablePagination from "../../../components/shared/Pagination/TablePagination";
import { useNotifications } from "../../../components/shared/Toast/useNotifications";
import STable from "../../../components/shared/Table/STable";
import UserSelector from "../../../components/shared/UserSelector";
import StatsCards from "../../../components/shared/StatsCards/StatsCards";
import BloodDonationsMobileView from "./BloodDonationsMobileView";
import "./BloodDonations.css";

const emptyForm = {
  donors: "",
  beneficiaryName: "",
  units: "",
  donationDate: new Date().toISOString().slice(0, 10),
  hospitalName: "",
  notes: "",
};

const requiredFields = ["donors", "beneficiaryName", "donationDate"];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const BloodDonations = () => {
  const notify = useNotifications();

  const [donations, setDonations] = useState([]);
  const [members, setMembers] = useState([]);

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    bloodGroup: "",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDonations, setTotalDonations] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ ...emptyForm });
  const [validationErrors, setValidationErrors] = useState({});
  const [showDonorsModal, setShowDonorsModal] = useState(false);
  const [selectedDonorsForView, setSelectedDonorsForView] = useState([]);
  const [bloodDonationSummary, setBloodDonationSummary] = useState({
    totalDonations: 0,
    totalDonors: 0,
  });
  const [pendingAction, setPendingAction] = useState(null);

  const limit = 10;

  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setCurrentPage(1);
  };

  // Fetch active members for the donor selector.
  useEffect(() => {
    let active = true;

    const fetchMembers = async () => {
      try {
        const response = await getMembers({
          page: 1,
          limit: 1000,
          status: "active",
        });

        if (active) {
          setMembers(response.members || []);
        }
      } catch (err) {
        console.error("Fetch Members Error:", err);
        if (active) {
          notify(
            err.response?.data?.message || "Failed to load members.",
            "danger",
          );
        }
      }
    };

    fetchMembers();

    return () => {
      active = false;
    };
  }, []);

  // Fetch blood donations.
  const fetchBloodDonations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getBloodDonations({
        q: searchTerm.trim(),
        ...filters,
        page: currentPage,
        limit,
      });

      setDonations(response.donations || []);
      setBloodDonationSummary(
        response.summary || {
          totalDonations: 0,
          totalDonors: 0,
        },
      );
      setTotalDonations(response.totalDonations || 0);
      setCurrentPage(response.currentPage || 1);
      setTotalPages(response.totalPages || 1);
    } catch (err) {
      console.error("Fetch Blood Donations Error:", err);
      setError(
        err.response?.data?.message || "Failed to fetch blood donations.",
      );
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filters, currentPage, refreshKey]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBloodDonations();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchBloodDonations]);

  const validateField = (name, value) => {
    const text = String(value ?? "").trim();

    switch (name) {
      case "donors":
        return Array.isArray(value) && value.length > 0
          ? ""
          : "Please select at least one donor.";

      case "beneficiaryName":
        return text ? "" : "Beneficiary name is required.";

      case "donationDate":
        if (!text) return "Donation date is required.";
        return Number.isNaN(new Date(text).getTime())
          ? "Please enter a valid date."
          : "";

      case "units":
        if (!text) return "";
        return Number(text) >= 1 && Number.isFinite(Number(text))
          ? ""
          : "Units must be at least 1.";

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

    const unitsError = validateField("units", formData.units);
    if (unitsError) errors.units = unitsError;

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

    if ([...requiredFields, "units"].includes(name)) {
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
    setEditingId(donation._id);

    setFormData({
      donors: (donation.donors || []).map((donor) => donor._id),
      beneficiaryName: donation.beneficiaryName || "",
      units: donation.units == null ? "" : String(donation.units),
      donationDate: donation.donationDate
        ? new Date(donation.donationDate).toISOString().slice(0, 10)
        : "",
      hospitalName: donation.hospitalName || "",
      notes: donation.notes || "",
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

  // Create / Update.
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const donationData = {
      donors: formData.donors,
      beneficiaryName: formData.beneficiaryName.trim(),
      donationDate: formData.donationDate,
      hospitalName: formData.hospitalName.trim(),
      notes: formData.notes.trim(),
    };

    // Units are optional. Send only when entered.
    if (formData.units !== "") {
      donationData.units = Number(formData.units);
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateBloodDonation(editingId, donationData);
        notify("Blood donation updated successfully.", "success");
      } else {
        await createBloodDonation(donationData);
        notify("Blood donation recorded successfully.", "success");
      }

      setIsModalOpen(false);
      setEditingId(null);
      setFormData({ ...emptyForm });
      setValidationErrors({});
      setCurrentPage(1);
      setSearchTerm("");
      setFilters({ status: "", bloodGroup: "" });
      // Ensure a fresh fetch even when the search/filter state was already empty.
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      console.error("Save Blood Donation Error:", err);
      notify(
        err.response?.data?.message || "Failed to save blood donation.",
        "danger",
      );
    } finally {
      setSaving(false);
    }
  };

  // Archive / Restore. Both desktop and mobile use the same confirmation modal.
  const handleStatusToggle = async (donation) => {
    try {
      if (donation.status === "archived") {
        await activateBloodDonation(donation._id);
        notify("Blood donation restored successfully.", "success");
      } else {
        await archiveBloodDonation(donation._id);
        notify("Blood donation archived successfully.", "success");
      }

      await fetchBloodDonations();
    } catch (err) {
      notify(
        err.response?.data?.message || "Failed to update donation status.",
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

  const getDonorName = (donor) =>
    donor?.user?.fullName || donor?.fullName || "N/A";

  const openDonorsModal = (donors) => {
    setSelectedDonorsForView(donors || []);
    setShowDonorsModal(true);
  };

  const closeDonorsModal = () => {
    setShowDonorsModal(false);
    setSelectedDonorsForView([]);
  };

  const bloodDonationColumns = [
    {
      key: "donors",
      label: "Donors",
      render: (donation) => {
        const donors = donation.donors || [];

        if (donors.length === 0) return "N/A";

        const firstDonor = donors[0];
        const remainingCount = donors.length - 1;

        return (
          <div>
            <strong className="blood-donor-name">
              {getDonorName(firstDonor)}
            </strong>

            <small className="blood-donor-id d-block">
              {firstDonor.memberId || ""}
            </small>

            {remainingCount > 0 && (
              <button
                type="button"
                className="blood-donors-more-btn"
                onClick={() => openDonorsModal(donors)}
              >
                +{remainingCount} more
              </button>
            )}
          </div>
        );
      },
    },
    {
      key: "bloodGroup",
      label: "Blood Group",
      render: (donation) => (
        <div className="d-flex flex-wrap gap-1">
          {(donation.donors || []).length > 0
            ? donation.donors.map((donor, index) => (
                <Badge
                  key={donor._id || `${donation._id}-group-${index}`}
                  bg=""
                  className="blood-group-badge"
                >
                  {donor.bloodGroup || "N/A"}
                </Badge>
              ))
            : "N/A"}
        </div>
      ),
    },
    {
      key: "beneficiaryName",
      label: "Beneficiary",
      render: (donation) => donation.beneficiaryName || "N/A",
    },
    {
      key: "units",
      label: "Units",
      render: (donation) =>
        donation.units ? `${donation.units} unit(s)` : "N/A",
    },
    {
      key: "donationDate",
      label: "Donation Date",
      render: (donation) => formatDate(donation.donationDate),
    },
    {
      key: "hospitalName",
      label: "Hospital",
      render: (donation) => donation.hospitalName || "N/A",
    },
    {
      key: "status",
      label: "Status",
      render: (donation) => (
        <Badge
          bg=""
          className={`status-badge ${
            donation.status === "active" ? "status-active" : "status-inactive"
          }`}
        >
          {donation.status === "active"
            ? "Active"
            : donation.status === "archived"
              ? "Archived"
              : "Cancelled"}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (donation) => (
        <div className="action-buttons">
          <SButton
            type="button"
            variant="plain"
            className="edit-btn"
            title="Edit blood donation"
            aria-label="Edit blood donation"
            onClick={() => openEditModal(donation)}
          >
            <FaEdit />
          </SButton>

          <SButton
            type="button"
            variant="plain"
            className={
              donation.status === "archived"
                ? "retrieve-btn"
                : "blood-donation-delete-btn"
            }
            title={
              donation.status === "archived"
                ? "Restore blood donation"
                : "Archive blood donation"
            }
            aria-label={
              donation.status === "archived"
                ? "Restore blood donation"
                : "Archive blood donation"
            }
            onClick={() => setPendingAction({ type: "status", donation })}
          >
            {donation.status === "archived" ? <FaTrashRestore /> : <FaTrash />}
          </SButton>
        </div>
      ),
    },
  ];

  return (
    <div className="blood-donations-page">
      <div className="donations-header">
        <div>
          <h2 className="donations-title">Blood Donations</h2>
          <p className="donations-subtitle">
            Manage blood donors and beneficiary donation records.
          </p>
        </div>

        <SButton variant="primary-action" onClick={openAddModal}>
          <FaPlus aria-hidden="true" />
          Add Blood Donation
        </SButton>
      </div>

      <StatsCards
        label="Blood Donation Statistics"
        items={[
          {
            label: "Total Donations",
            value: bloodDonationSummary.totalDonations,
            icon: FaTint,
          },
          {
            label: "Total Donors",
            value: bloodDonationSummary.totalDonors,
            icon: FaUsers,
            tone: "green",
          },
        ]}
      />

      <Card className="donations-card">
        <div className="donation-toolbar donation-toolbar-desktop d-none d-md-flex">
          <h3 className="donation-section-title">All Blood Donations</h3>

          <div className="donation-toolbar-actions">
            <div className="donation-search">
              <FaSearch className="donation-search-icon" />
              <Form.Control
                type="text"
                placeholder="Search blood donations..."
                aria-label="Search blood donations"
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
              value={filters.bloodGroup}
              onChange={(e) =>
                handleFilterChange("bloodGroup", e.target.value)
              }
              aria-label="Filter by blood group"
            >
              <option value="">All Blood Groups</option>
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </Form.Select>

            <Form.Select
              className="donation-filter"
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </Form.Select>
          </div>
        </div>

        {error && (
          <Alert variant="danger" className="mx-3 mt-3">
            {error}
          </Alert>
        )}

        <div className="blood-donations-desktop-view d-none d-md-block">
          {loading && donations.length === 0 ? (
            <div className="blood-donations-loading" role="status">
              <Spinner animation="border" size="sm" />
              <span>Loading blood donations...</span>
            </div>
          ) : (
            <STable
              columns={bloodDonationColumns}
              data={donations}
              rowKey="_id"
              className="blood-donations-table"
              emptyMessage="No blood donations found."
              emptyClassName="donations-empty"
              aria-label="Blood Donations"
            />
          )}
        </div>

        <div className="blood-donations-mobile-view d-md-none">
          <BloodDonationsMobileView
            donations={donations}
            loading={loading}
            searchTerm={searchTerm}
            onSearchChange={(value) => {
              setSearchTerm(value);
              setCurrentPage(1);
            }}
            filters={filters}
            onFilterChange={handleFilterChange}
            onEdit={openEditModal}
            onStatusToggle={(donation) =>
              setPendingAction({ type: "status", donation })
            }
            onShowDonors={openDonorsModal}
          />
        </div>

        <TablePagination
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          label="Blood donation pagination"
          itemsShown={donations.length}
          totalItems={totalDonations}
          itemLabel="blood donations"
        />
      </Card>

      {/* All donors modal */}
      <Modal
        show={showDonorsModal}
        onHide={closeDonorsModal}
        centered
        fullscreen="md-down"
        scrollable
        aria-labelledby="blood-donors-modal-title"
      >
        <Modal.Header closeButton>
          <Modal.Title id="blood-donors-modal-title">All Donors</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {selectedDonorsForView.map((donor, index) => (
            <div
              key={donor._id || `selected-donor-${index}`}
              className="border rounded p-3 mb-2"
            >
              <strong>{getDonorName(donor)}</strong>

              <div className="text-muted small mt-1">
                Member ID: {donor.memberId || "N/A"}
              </div>

              <div className="text-muted small">
                Email: {donor.user?.email || donor.email || "N/A"}
              </div>
            </div>
          ))}
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={closeDonorsModal}
          >
            Close
          </button>
        </Modal.Footer>
      </Modal>

      {/* Add / Edit modal */}
      <Modal
        show={isModalOpen}
        onHide={closeModal}
        backdrop={saving ? "static" : true}
        keyboard={!saving}
        centered
        scrollable
        fullscreen="md-down"
        aria-labelledby="blood-donation-form-title"
      >
        <Modal.Header closeButton={!saving}>
          <div>
            <Modal.Title as="h4" id="blood-donation-form-title">
              {editingId ? "Edit Blood Donation" : "Add Blood Donation"}
            </Modal.Title>
            <p className="mb-0 small text-muted">
              Enter the donor and beneficiary details.
            </p>
          </div>
        </Modal.Header>

        <Modal.Body
          as={Form}
          id="blood-donation-form"
          className="dashboard-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <Form.Group className="mb-3">
            <UserSelector
              label="Donor Names *"
              multiple={true}
              options={members}
              value={formData.donors}
              onChange={(selectedDonors) => {
                setFormData((prev) => ({
                  ...prev,
                  donors: selectedDonors,
                }));

                setValidationErrors((prev) => ({
                  ...prev,
                  donors: validateField("donors", selectedDonors),
                }));
              }}
              placeholder="Select donors"
              disabled={false}
              isInvalid={!!validationErrors.donors}
              error={validationErrors.donors}
              getOptionLabel={(member) =>
                `${member.user?.fullName || member.fullName || member.memberId || "Member"}${
                  member.memberId ? ` (${member.memberId})` : ""
                }`
              }
              getOptionValue={(member) => member._id}
            />

            {members.length === 0 && (
              <p className="donation-hint">
                No active members available to select as donors.
              </p>
            )}
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="donation-label">
              Beneficiary Name <span className="required-star">*</span>
            </Form.Label>
            <Form.Control
              type="text"
              name="beneficiaryName"
              placeholder="Enter beneficiary name"
              value={formData.beneficiaryName}
              onChange={handleInputChange}
              onBlur={handleBlur}
              isInvalid={!!validationErrors.beneficiaryName}
            />
            <Form.Control.Feedback type="invalid">
              {validationErrors.beneficiaryName}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="donation-label">Units (Optional)</Form.Label>
            <Form.Control
              type="number"
              name="units"
              min="1"
              step="1"
              placeholder="Enter number of units"
              value={formData.units}
              onChange={handleInputChange}
              onBlur={handleBlur}
              isInvalid={!!validationErrors.units}
            />
            <Form.Control.Feedback type="invalid">
              {validationErrors.units}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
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
            />
            <Form.Control.Feedback type="invalid">
              {validationErrors.donationDate}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="donation-label">Hospital Name</Form.Label>
            <Form.Control
              type="text"
              name="hospitalName"
              placeholder="Enter hospital name"
              value={formData.hospitalName}
              onChange={handleInputChange}
            />
          </Form.Group>

          <Form.Group className="dashboard-form-full-width">
            <Form.Label className="donation-label">Notes</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              className="donation-textarea"
              placeholder="Enter additional notes"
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
            form="blood-donation-form"
            label={editingId ? "Update Donation" : "Save Donation"}
            disabled={saving}
          />
        </Modal.Footer>
      </Modal>

      {/* Archive / Restore confirmation */}
      <ConfirmationModal
        title={
          pendingAction?.donation?.status === "archived"
            ? "Restore blood donation"
            : "Archive blood donation"
        }
        message={
          pendingAction?.donation?.status === "archived"
            ? "Are you sure you want to restore this blood donation?"
            : "Are you sure you want to archive this blood donation?"
        }
        action={
          !pendingAction
            ? ""
            : pendingAction.donation?.status === "archived"
              ? "Restore"
              : "Archive"
        }
        onCancel={() => setPendingAction(null)}
        onConfirm={async () => {
          const action = pendingAction;
          if (!action) return;

          setPendingAction(null);
          await handleStatusToggle(action.donation);
        }}
      />
    </div>
  );
};

export default BloodDonations;
