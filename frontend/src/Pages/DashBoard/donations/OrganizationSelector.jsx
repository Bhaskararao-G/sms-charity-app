import { useState } from "react";
import { Dropdown, Form, Modal } from "react-bootstrap";
import { FaPlus, FaEdit, FaSearch } from "react-icons/fa";
import SButton from "../../../components/shared/Button/Button";
import {
  createOrganization,
  updateOrganization,
} from "../../../services/organizationService";
import "./OrganizationSelector.css";

const OrganizationSelector = ({
  organizations = [],
  value = "",
  onChange,
  onOrganizationsChange,
  isInvalid = false,
  error = "",
}) => {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingOrganization, setEditingOrganization] = useState(null);
  const [organizationName, setOrganizationName] = useState("");
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  const selectedOrganization = organizations.find((item) => item._id === value);

  const filteredOrganizations = organizations.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const openAddModal = () => {
    setEditingOrganization(null);
    setOrganizationName("");
    setModalError("");
    setShowModal(true);
  };

  const openEditModal = (organization) => {
    setEditingOrganization(organization);
    setOrganizationName(organization.name);
    setModalError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingOrganization(null);
    setOrganizationName("");
    setModalError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const name = organizationName.trim();

    if (!name) {
      setModalError("Organization name is required.");
      return;
    }

    try {
      setSaving(true);
      setModalError("");

      const response = editingOrganization
        ? await updateOrganization(editingOrganization._id, { name })
        : await createOrganization({ name });

      const savedOrganization = response.organization;

      if (!savedOrganization?._id) {
        throw new Error(
          "Organization details were not returned by the server.",
        );
      }

      onOrganizationsChange((previous) => {
        const exists = previous.some(
          (item) => item._id === savedOrganization._id,
        );

        return exists
          ? previous.map((item) =>
              item._id === savedOrganization._id ? savedOrganization : item,
            )
          : [savedOrganization, ...previous];
      });

      if (!editingOrganization) {
        onChange(savedOrganization._id);
      }

      setShowModal(false);
      setEditingOrganization(null);
      setOrganizationName("");
    } catch (err) {
      console.error("Save Organization Error:", err);
      setModalError(
        err.response?.data?.message ||
          err.message ||
          "Failed to save organization.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Dropdown
        show={showDropdown}
        onToggle={(nextShow) => setShowDropdown(nextShow)}
        className={`organization-selector ${isInvalid ? "is-invalid" : ""}`}
      >
        <Dropdown.Toggle
          variant="light"
          className="organization-selector-toggle"
          id="organization-selector-toggle"
        >
          {selectedOrganization?.name || "Select organization"}
        </Dropdown.Toggle>

        <Dropdown.Menu className="organization-selector-menu">
          <div className="organization-selector-search">
            <FaSearch />
            <Form.Control
              size="sm"
              placeholder="Search organizations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          <div className="organization-selector-list">
            {filteredOrganizations.map((organization) => (
              <div
                className={`organization-selector-item ${
                  value === organization._id ? "selected" : ""
                }`}
                key={organization._id}
              >
                <button
                  type="button"
                  className="organization-selector-name"
                  onClick={() => {
                    onChange(organization._id);
                    setSearch("");
                    setShowDropdown(false);
                  }}
                >
                  {organization.name}
                </button>

                <button
                  type="button"
                  className="organization-selector-edit"
                  title={`Edit ${organization.name}`}
                  aria-label={`Edit ${organization.name}`}
                  onClick={() => {
                    setShowDropdown(false);
                    openEditModal(organization);
                  }}
                >
                  <FaEdit />
                </button>
              </div>
            ))}

            {!filteredOrganizations.length && (
              <p className="organization-selector-empty">
                No organizations found.
              </p>
            )}
          </div>

          <Dropdown.Divider />

          <button
            type="button"
            className="organization-selector-add"
            onClick={() => {
              setShowDropdown(false);
              openAddModal();
            }}
          >
            <FaPlus /> Add New Organization
          </button>
        </Dropdown.Menu>
      </Dropdown>

      {isInvalid && error && (
        <div className="organization-selector-error">{error}</div>
      )}

      <Modal show={showModal} onHide={closeModal} centered>
        <Form onSubmit={handleSave}>
          <Modal.Header closeButton={!saving}>
            <Modal.Title>
              {editingOrganization
                ? "Edit Organization"
                : "Add New Organization"}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <Form.Group>
              <Form.Label>
                Organization Name <span className="required-star">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter organization name"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                disabled={saving}
                autoFocus
              />
            </Form.Group>

            {modalError && (
              <div className="text-danger small mt-2">{modalError}</div>
            )}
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
              loading={saving}
              label={editingOrganization ? "Update" : "Save"}
            />
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default OrganizationSelector;
