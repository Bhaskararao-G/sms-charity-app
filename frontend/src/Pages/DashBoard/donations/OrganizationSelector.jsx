
import { useState } from "react";
import { Dropdown, Form } from "react-bootstrap";
import { FaPlus, FaSearch, FaCheck, FaTimes } from "react-icons/fa";
import SButton from "../../../components/shared/Button/Button";
import { createOrganization } from "../../../services/organizationService";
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
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAddInput, setShowAddInput] = useState(false);
  const [organizationName, setOrganizationName] = useState("");
  const [saving, setSaving] = useState(false);
  const [addError, setAddError] = useState("");

  const selectedOrganization = organizations.find(
    (item) => item._id === value
  );

  const filteredOrganizations = organizations.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const handleOpenAdd = () => {
    setShowAddInput(true);
    setOrganizationName("");
    setAddError("");
  };

  const handleCancelAdd = () => {
    setShowAddInput(false);
    setOrganizationName("");
    setAddError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const name = organizationName.trim();

    if (!name) {
      setAddError("Organization name is required.");
      return;
    }

    const alreadyExists = organizations.some(
      (item) => item.name.trim().toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
      setAddError("This organization already exists.");
      return;
    }

    try {
      setSaving(true);
      setAddError("");

     const response = await createOrganization({ name });

console.log("Create Organization API Response:", response);

const savedOrganization =
  response.organization ||
  response.data?.organization ||
  response.data;

      if (!savedOrganization?._id) {
        throw new Error(
          "Organization details were not returned by the server."
        );
      }

      onOrganizationsChange((previous) => [
        savedOrganization,
        ...previous,
      ]);

      onChange(savedOrganization._id);

      setOrganizationName("");
      setShowAddInput(false);
      setSearch("");
      setShowDropdown(false);
    } catch (err) {
      console.error("Add Organization Error:", err);

      setAddError(
        err.response?.data?.message ||
          err.message ||
          "Failed to add organization."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dropdown
      show={showDropdown}
      onToggle={(nextShow) => {
        setShowDropdown(nextShow);

        if (!nextShow) {
          setShowAddInput(false);
          setOrganizationName("");
          setAddError("");
          setSearch("");
        }
      }}
      className={`organization-selector ${
        isInvalid ? "is-invalid" : ""
      }`}
    >
      <Dropdown.Toggle
        variant="light"
        className="organization-selector-toggle"
        id="organization-selector-toggle"
      >
        {selectedOrganization?.name || "Select organization"}
      </Dropdown.Toggle>

      <Dropdown.Menu className="organization-selector-menu">

        {/* SEARCH */}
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

        {/* ORGANIZATION LIST */}
        <div className="organization-selector-list">
          {filteredOrganizations.map((organization) => (
            <button
              type="button"
              key={organization._id}
              className={`organization-selector-item ${
                value === organization._id ? "selected" : ""
              }`}
              onClick={() => {
                onChange(organization._id);
                setSearch("");
                setShowDropdown(false);
              }}
            >
              <span>{organization.name}</span>

              {value === organization._id && <FaCheck />}
            </button>
          ))}

          {!filteredOrganizations.length && (
            <p className="organization-selector-empty">
              No organizations found.
            </p>
          )}
        </div>

        <Dropdown.Divider />

        {/* ADD NEW ORGANIZATION */}
        {!showAddInput ? (
          <button
            type="button"
            className="organization-selector-add"
            onClick={handleOpenAdd}
          >
             Add New Organization
          </button>
        ) : (
          
<div className="organization-selector-add-form">
  <label className="organization-selector-add-label">
    New Organization Name
  </label>

  <Form.Control
    autoFocus
    size="sm"
    type="text"
    placeholder="Enter organization name"
    value={organizationName}
    onChange={(e) => {
      setOrganizationName(e.target.value);
      setAddError("");
    }}
    disabled={saving}
    onClick={(e) => e.stopPropagation()}
  />

  {addError && (
    <div className="organization-selector-error">
      {addError}
    </div>
  )}

  <div className="organization-selector-add-actions">
    <SButton
      type="button"
      variant="outline-secondary"
      label="Cancel"
      onClick={handleCancelAdd}
      disabled={saving}
    />

    <button
      type="button"
      className="btn btn-primary"
      onClick={handleSave}
      disabled={saving}
    >
      {saving ? "Adding..." : "Add"}
    </button>
  </div>
</div>

        )}
      </Dropdown.Menu>

      {isInvalid && error && (
        <div className="organization-selector-error">
          {error}
        </div>
      )}
    </Dropdown>
  );
};

export default OrganizationSelector;
