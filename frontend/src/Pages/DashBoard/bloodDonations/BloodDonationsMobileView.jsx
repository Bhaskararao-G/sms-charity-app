import { useState } from "react";
import { Badge, Button, Form, Offcanvas, Spinner } from "react-bootstrap";
import {
  FaEdit,
  FaFilter,
  FaSearch,
  FaTint,
  FaTrash,
  FaTrashRestore,
  FaUsers,
} from "react-icons/fa";

import SButton from "../../../components/shared/Button/Button";
import "./BloodDonationsMobileView.css";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const getDonorName = (donor) =>
  donor?.user?.fullName || donor?.fullName || "N/A";

const formatDate = (date) => {
  if (!date) return "N/A";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "N/A"
    : parsed.toLocaleDateString("en-IN");
};

const BloodDonationsMobileView = ({
  donations = [],
  loading = false,
  searchTerm,
  onSearchChange,
  filters,
  onFilterChange,
  onEdit,
  onStatusToggle,
  onShowDonors,
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const activeFilterCount = Object.values(filters || {}).filter(Boolean).length;

  const clearFilters = () => {
    onFilterChange("bloodGroup", "");
    onFilterChange("status", "");
  };

  return (
    <section
      className="blood-mobile-view"
      aria-label="Blood donations"
      aria-busy={loading}
    >
      <div className="blood-mobile-toolbar">
        <div className="blood-mobile-search">
          <FaSearch aria-hidden="true" />
          <Form.Control
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search blood donations..."
            aria-label="Search blood donations"
          />
        </div>

        <Button
          type="button"
          variant="outline-secondary"
          className="blood-mobile-filter-button"
          onClick={() => setShowFilters(true)}
          aria-label={`Open filters${activeFilterCount ? `, ${activeFilterCount} active` : ""}`}
        >
          <FaFilter aria-hidden="true" />
          Filters
          {activeFilterCount > 0 && (
            <span className="blood-filter-count">{activeFilterCount}</span>
          )}
        </Button>
      </div>

      <Offcanvas
        show={showFilters}
        onHide={() => setShowFilters(false)}
        placement="bottom"
        className="blood-mobile-filter-sheet"
        aria-labelledby="blood-mobile-filter-title"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title id="blood-mobile-filter-title">
            Filter Blood Donations
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <Form.Group className="mb-3">
            <Form.Label>Blood Group</Form.Label>
            <Form.Select
              value={filters.bloodGroup}
              onChange={(event) =>
                onFilterChange("bloodGroup", event.target.value)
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
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Status</Form.Label>
            <Form.Select
              value={filters.status}
              onChange={(event) => onFilterChange("status", event.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="archived">Deleted</option>
            </Form.Select>
          </Form.Group>

          <div className="blood-mobile-filter-actions">
            <Button
              type="button"
              variant="outline-secondary"
              onClick={clearFilters}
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

      {loading && donations.length === 0 ? (
        <div className="blood-mobile-state" role="status">
          <Spinner animation="border" size="sm" />
          <span>Loading blood donations...</span>
        </div>
      ) : donations.length === 0 ? (
        <div className="blood-mobile-state">
          <FaTint aria-hidden="true" />
          <span>No blood donations found.</span>
        </div>
      ) : (
        <div className="blood-mobile-list">
          {donations.map((donation) => {
            const donors = donation.donors || [];
            const isArchived = donation.status === "archived";

            return (
              <article className="blood-mobile-card" key={donation._id}>
                <div className="blood-mobile-card-header">
                  <div className="blood-mobile-beneficiary">
                    <span className="blood-mobile-eyebrow">Beneficiary</span>
                    <strong>{donation.beneficiaryName || "N/A"}</strong>
                  </div>
                  <Badge
                    bg=""
                    className={`blood-mobile-status ${
                      isArchived ? "is-archived" : "is-active"
                    }`}
                  >
                    {isArchived ? "Deleted" : "Active"}
                  </Badge>
                </div>

                <div className="blood-mobile-donors">
                  <div className="blood-mobile-field-label">
                    <FaUsers aria-hidden="true" />
                    Donors ({donors.length})
                  </div>
                  {donors.length === 0 ? (
                    <span className="blood-mobile-muted">N/A</span>
                  ) : (
                    <div className="blood-mobile-donor-list">
                      <span>{getDonorName(donors[0])}</span>
                      {donors.length > 1 && (
                        <button
                          type="button"
                          className="blood-mobile-more"
                          onClick={() => onShowDonors(donors)}
                        >
                          +{donors.length - 1} more
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="blood-mobile-details">
                  <div className="blood-mobile-detail">
                    <span className="blood-mobile-field-label">Blood Group</span>
                    <div className="blood-mobile-groups">
                      {donors.length ? (
                        donors.map((donor, index) => (
                          <Badge
                            bg=""
                            className="blood-group-badge"
                            key={donor._id || `${donation._id}-group-${index}`}
                          >
                            {donor.bloodGroup || "N/A"}
                          </Badge>
                        ))
                      ) : (
                        <span className="blood-mobile-muted">N/A</span>
                      )}
                    </div>
                  </div>
                  <div className="blood-mobile-detail">
                    <span className="blood-mobile-field-label">Units</span>
                    <strong>
                      {donation.units ? `${donation.units} unit(s)` : "N/A"}
                    </strong>
                  </div>
                  <div className="blood-mobile-detail">
                    <span className="blood-mobile-field-label">
                      Donation Date
                    </span>
                    <strong>{formatDate(donation.donationDate)}</strong>
                  </div>
                  <div className="blood-mobile-detail">
                    <span className="blood-mobile-field-label">Hospital</span>
                    <strong>{donation.hospitalName || "N/A"}</strong>
                  </div>
                </div>

                <div className="blood-mobile-card-footer">
                  <SButton
                    type="button"
                    variant="plain"
                    className="blood-mobile-action edit"
                    title="Edit blood donation"
                    aria-label="Edit blood donation"
                    onClick={() => onEdit(donation)}
                  >
                    <FaEdit />
                    <span>Edit</span>
                  </SButton>
                  <SButton
                    type="button"
                    variant="plain"
                    className={`blood-mobile-action archive ${
                      isArchived ? "restore" : "Delete"
                    }`}
                    title={
                      isArchived
                        ? "Restore blood donation"
                        : "Delete blood donation"
                    }
                    aria-label={
                      isArchived
                        ? "Restore blood donation"
                        : "Delete blood donation"
                    }
                    onClick={() => onStatusToggle(donation)}
                  >
                    {isArchived ? <FaTrashRestore /> : <FaTrash />}
                    <span>{isArchived ? "Restore" : "Delete"}</span>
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

export default BloodDonationsMobileView;
