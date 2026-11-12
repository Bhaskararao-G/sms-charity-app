
import React, { useState } from "react";

import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaTimes,
  FaUsers,
} from "react-icons/fa";

import "./Members.css";

const initialMembers = [
  {
    id: 1,
    fullName: "John Doe",
    email: "john@gmail.com",
    phoneNumber: "9876543210",
    bloodGroup: "O+",
    education: "B.Tech",
    occupation: "Software Developer",
    houseNumber: "12-3-45",
    street: "Madhapur",
    city: "Hyderabad",
    state: "Telangana",
    pinCode: "500081",
    country: "India",
  },
  {
    id: 2,
    fullName: "Jane Smith",
    email: "jane@gmail.com",
    phoneNumber: "9876543211",
    bloodGroup: "A+",
    education: "MBA",
    occupation: "Manager",
    houseNumber: "45/A",
    street: "Whitefield",
    city: "Bangalore",
    state: "Karnataka",
    pinCode: "560066",
    country: "India",
  },
  {
    id: 3,
    fullName: "David Kumar",
    email: "david@gmail.com",
    phoneNumber: "9876543212",
    bloodGroup: "B+",
    education: "MCA",
    occupation: "Designer",
    houseNumber: "8-2-120",
    street: "T Nagar",
    city: "Chennai",
    state: "Tamil Nadu",
    pinCode: "600017",
    country: "India",
  },
];

const emptyForm = {
  fullName: "",
  email: "",
  phoneNumber: "",
  bloodGroup: "",
  education: "",
  occupation: "",
  houseNumber: "",
  street: "",
  city: "",
  state: "",
  pinCode: "",
  country: "",
};

const requiredFields = [
  "fullName",
  "email",
  "phoneNumber",
  "bloodGroup",
];

const Members = () => {
  const [members, setMembers] = useState(initialMembers);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [validationErrors, setValidationErrors] = useState({});

  // =====================================
  // SEARCH MEMBERS
  // =====================================

  const filteredMembers = members.filter((member) =>
    Object.values(member).some((value) =>
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  // =====================================
  // FIELD VALIDATION
  // =====================================

  const validateField = (name, value) => {
    const trimmedValue = value.trim();

    switch (name) {
      case "fullName":
        if (!trimmedValue) {
          return "Full name is required.";
        }

        if (trimmedValue.length < 3) {
          return "Name must contain at least 3 characters.";
        }

        if (!/^[a-zA-Z\s.'-]+$/.test(trimmedValue)) {
          return "Only letters and spaces are allowed.";
        }

        return "";

      case "email":
        if (!trimmedValue) {
          return "Email address is required.";
        }

        if (
          !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(
            trimmedValue
          )
        ) {
          return "Please enter a valid email address.";
        }

        return "";

      case "phoneNumber":
        if (!trimmedValue) {
          return "Phone number is required.";
        }

        if (!/^[6-9]\d{9}$/.test(trimmedValue)) {
          return "Enter a valid 10-digit Indian mobile number.";
        }

        return "";

      case "bloodGroup":
        if (!trimmedValue) {
          return "Please select a blood group.";
        }

        return "";

      default:
        return "";
    }
  };

  // =====================================
  // VALIDATE ALL FIELDS
  // =====================================

  const validateForm = () => {
    const errors = {};

    requiredFields.forEach((field) => {
      const error = validateField(field, formData[field]);

      if (error) {
        errors[field] = error;
      }
    });

    // Duplicate email validation
    const duplicateEmail = members.some(
      (member) =>
        member.email.toLowerCase() === formData.email.trim().toLowerCase() &&
        member.id !== editingId
    );

    if (!errors.email && duplicateEmail) {
      errors.email = "This email address is already registered.";
    }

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

    // Clear or update field error while typing
    if (requiredFields.includes(name)) {
      const error = validateField(name, value);

      setValidationErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    }
  };

  // =====================================
  // BLUR VALIDATION
  // =====================================

  const handleBlur = (e) => {
    const { name, value } = e.target;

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

  const openEditModal = (member) => {
    setEditingId(member.id);

    setFormData({
      ...emptyForm,
      ...member,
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

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (editingId !== null) {
      setMembers((prev) =>
        prev.map((member) =>
          member.id === editingId
            ? { ...formData, id: editingId }
            : member
        )
      );
    } else {
      const newMember = {
        ...formData,
        id: Date.now(),
      };

      setMembers((prev) => [...prev, newMember]);
    }

    closeModal();
  };

  // =====================================
  // DELETE MEMBER
  // =====================================

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this member?"
    );

    if (confirmed) {
      setMembers((prev) =>
        prev.filter((member) => member.id !== id)
      );
    }
  };

  // =====================================
  // INPUT CLASS
  // =====================================

  const getInputClass = (field) =>
    `modal-input ${
      validationErrors[field] ? "border-red-500 focus:border-red-500 focus:ring-red-100" : ""
    }`;

  return (
    <div className="members-page">

      {/* PAGE HEADER */}
      <div className="members-header">
        <div>
          <h2 className="members-title">
            Members Management
          </h2>

          <p className="members-subtitle">
            Manage and organize your registered members.
          </p>
        </div>

        <button
          type="button"
          className="add-member-btn"
          onClick={openAddModal}
        >
          <FaPlus />
          Add New Member
        </button>
      </div>

      {/* STATISTICS */}
      <div className="members-stats">
        <div className="member-stat-card">
          <div className="stat-icon total-icon">
            <FaUsers />
          </div>

          <div>
            <h3 className="stat-number">
              {members.length}
            </h3>

            <p className="stat-label">
              Total Members
            </p>
          </div>
        </div>
      </div>

      {/* MEMBERS TABLE */}
      <div className="members-card">

        <div className="member-toolbar">
          <h3 className="member-section-title">
            All Members
          </h3>

          <div className="member-search">
            <FaSearch className="member-search-icon" />

            <input
              type="text"
              placeholder="Search members..."
              className="member-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="member-table-wrapper">
          <table className="members-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Member</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Blood Group</th>
                <th>Occupation</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member, index) => (
                  <tr key={member.id}>

                    <td className="member-id">
                      {index + 1}
                    </td>

                    <td>
                      <div className="member-name">
                        <div className="member-avatar">
                          {member.fullName.charAt(0).toUpperCase()}
                        </div>

                        <span className="member-full-name">
                          {member.fullName}
                        </span>
                      </div>
                    </td>

                    <td>{member.email}</td>
                    <td>{member.phoneNumber}</td>

                    <td>
                      <span className="blood-group-badge">
                        {member.bloodGroup || "N/A"}
                      </span>
                    </td>

                    <td>{member.occupation || "N/A"}</td>

                    <td>
                      <div className="member-address">
                        <strong>{member.houseNumber}</strong>
                        <span>{member.street}</span>

                        <span>
                          {member.city}, {member.state}
                        </span>

                        <span>
                          {member.pinCode}, {member.country}
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className="action-buttons">

                        <button
                          type="button"
                          className="edit-btn"
                          onClick={() => openEditModal(member)}
                          title="Edit member"
                        >
                          <FaEdit />
                        </button>

                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => handleDelete(member.id)}
                          title="Delete member"
                        >
                          <FaTrash />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="members-empty">
                    No members found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        <div className="members-footer">
          Showing {filteredMembers.length} of {members.length} members
        </div>

      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="member-modal-overlay mt-10">

          <div className="member-modal">

            {/* MODAL HEADER */}
            <div className="modal-custom-header">
              <div>
                <h3 className="modal-title">
                  {editingId !== null
                    ? "Edit Member"
                    : "Add New Member"}
                </h3>

                <p className="modal-description">
                  Enter the details to{" "}
                  {editingId !== null ? "update" : "create"} a member.
                </p>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <FaTimes />
              </button>
            </div>

            {/* MODAL FORM */}
            <form onSubmit={handleSubmit} noValidate>

              <div className="modal-body scrollbar-hide">

                {/* FULL NAME */}
                <div className="modal-field">
                  <label className="modal-label">
                    Full Name <span className="required-star">*</span>
                  </label>

                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClass("fullName")}
                    placeholder="Enter full name"
                    aria-invalid={!!validationErrors.fullName}
                  />

                  {validationErrors.fullName && (
                    <p className="validation-error">
                      {validationErrors.fullName}
                    </p>
                  )}
                </div>

                {/* EMAIL */}
                <div className="modal-field">
                  <label className="modal-label">
                    Email Address <span className="required-star">*</span>
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClass("email")}
                    placeholder="Enter email address"
                    aria-invalid={!!validationErrors.email}
                  />

                  {validationErrors.email && (
                    <p className="validation-error">
                      {validationErrors.email}
                    </p>
                  )}
                </div>

                {/* PHONE */}
                <div className="modal-field">
                  <label className="modal-label">
                    Phone Number <span className="required-star">*</span>
                  </label>

                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClass("phoneNumber")}
                    placeholder="Enter 10-digit phone number"
                    maxLength={10}
                    inputMode="numeric"
                    aria-invalid={!!validationErrors.phoneNumber}
                  />

                  {validationErrors.phoneNumber && (
                    <p className="validation-error">
                      {validationErrors.phoneNumber}
                    </p>
                  )}
                </div>

                {/* BLOOD GROUP */}
                <div className="modal-field">
                  <label className="modal-label">
                    Blood Group <span className="required-star">*</span>
                  </label>

                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    className={getInputClass("bloodGroup")}
                    aria-invalid={!!validationErrors.bloodGroup}
                  >
                    <option value="">Select blood group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>

                  {validationErrors.bloodGroup && (
                    <p className="validation-error">
                      {validationErrors.bloodGroup}
                    </p>
                  )}
                </div>

                {/* EDUCATION */}
                <div className="modal-field">
                  <label className="modal-label">
                    Education
                  </label>

                  <input
                    type="text"
                    name="education"
                    value={formData.education}
                    onChange={handleInputChange}
                    className="modal-input"
                    placeholder="Enter education"
                  />
                </div>

                {/* OCCUPATION */}
                <div className="modal-field">
                  <label className="modal-label">
                    Occupation
                  </label>

                  <input
                    type="text"
                    name="occupation"
                    value={formData.occupation}
                    onChange={handleInputChange}
                    className="modal-input"
                    placeholder="Enter occupation"
                  />
                </div>

                {/* ADDRESS SECTION */}
                <div className="modal-field modal-full-width">
                  <h4 className="address-section-title">
                    Address Details
                  </h4>
                </div>

                {/* HOUSE NUMBER */}
                <div className="modal-field">
                  <label className="modal-label">
                    House / Flat Number
                  </label>

                  <input
                    type="text"
                    name="houseNumber"
                    value={formData.houseNumber}
                    onChange={handleInputChange}
                    className="modal-input"
                    placeholder="Enter house / flat number"
                  />
                </div>

                {/* STREET */}
                <div className="modal-field">
                  <label className="modal-label">
                    Street / Area
                  </label>

                  <input
                    type="text"
                    name="street"
                    value={formData.street}
                    onChange={handleInputChange}
                    className="modal-input"
                    placeholder="Enter street / area"
                  />
                </div>

                {/* CITY */}
                <div className="modal-field">
                  <label className="modal-label">
                    City
                  </label>

                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="modal-input"
                    placeholder="Enter city"
                  />
                </div>

                {/* STATE */}
                <div className="modal-field">
                  <label className="modal-label">
                    State
                  </label>

                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="modal-input"
                    placeholder="Enter state"
                  />
                </div>

                {/* PIN CODE */}
                <div className="modal-field">
                  <label className="modal-label">
                    PIN Code
                  </label>

                  <input
                    type="text"
                    name="pinCode"
                    value={formData.pinCode}
                    onChange={handleInputChange}
                    className="modal-input"
                    placeholder="Enter PIN code"
                    maxLength={6}
                  />
                </div>

                {/* COUNTRY */}
                <div className="modal-field">
                  <label className="modal-label">
                    Country
                  </label>

                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    className="modal-input"
                    placeholder="Enter country"
                  />
                </div>

              </div>

              {/* MODAL FOOTER */}
              <div className="modal-custom-footer">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-member-btn"
                >
                  {editingId !== null
                    ? "Update Member"
                    : "Save Member"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Members;

