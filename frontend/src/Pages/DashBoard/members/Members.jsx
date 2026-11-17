import { useEffect, useState } from "react";
import {
  getMembers,
  createMember,
  updateMember,
} from "../../../services/memberService";
import {
  FaPlus,
  FaEdit,
  FaArchive,
  FaTrashRestore,
  FaSearch,
  FaTimes,
  FaUsers,
} from "react-icons/fa";
import "./Members.css";
import STable from "../../../components/shared/Table/STable";
import {
  getUsers,
  archiveUser,
  activateUser,
} from "../../../services/userService";

const emptyForm = {
  fullName: "",
  email: "",
  phoneNumber: "",
  bloodGroup: "",
  education: "",
  occupation: "",
  village: "",
  city: "",
  district: "",
  state: "",
  pinCode: "",
};

const requiredFields = ["fullName", "email", "phoneNumber", "bloodGroup"];

const Members = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    role: "",
    bloodGroup: "",
    city: "",
    district: "",
    state: "",
    education: "",
    occupation: "",
    dateFrom: "",
    dateTo: "",
    createdBy: "",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [validationErrors, setValidationErrors] = useState({});
  const [totalMembers, setTotalMembers] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [users, setUsers] = useState([]);
  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));

    setCurrentPage(1);
  };

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setLoading(true);
        setError("");

        // Send search term to backend
        const response = await getMembers({
          q: searchTerm.trim(),
          ...filters,
          page: currentPage,
          limit: limit,
        });

        const formattedMembers = response.members.map((item) => ({
          id: item._id,
          userId: item.user?._id,
          memberId: item.memberId,
          fullName: item.user?.fullName || "",
          email: item.user?.email || "",
          role: item.user?.role || "",
          status: item.user?.status || "",
          phoneNumber: item.phoneNumber || "",
          bloodGroup: item.bloodGroup || "",
          education: item.education || "",
          occupation: item.occupation || "",
          village: item.address?.village || "",
          city: item.address?.city || "",
          district: item.address?.district || "",
          state: item.address?.state || "",
          pinCode: item.address?.pincode || "",
          createdBy: item.createdBy?.fullName || "",
          createdAt: item.createdAt,
        }));

        setMembers(formattedMembers);
        setTotalMembers(response.totalMembers);
        setCurrentPage(response.currentPage);
        setTotalPages(response.totalPages);
      } catch (err) {
        console.error("Fetch Members Error:", err);
        setError(err.response?.data?.message || "Failed to fetch members.");
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, [searchTerm, filters, currentPage, limit]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await getUsers();

        const adminUsers = (response.users || []).filter(
          (user) => user.role === "admin",
        );

        setUsers(adminUsers);
      } catch (err) {
        console.error("Fetch Users Error:", err);
      }
    };

    fetchUsers();
  }, []);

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
          !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmedValue)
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
        member.id !== editingId,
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const memberData = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        bloodGroup: formData.bloodGroup,
        education: formData.education,
        occupation: formData.occupation,
        address: {
          village: formData.village || "",
          city: formData.city || "",
          district: formData.district || "",
          state: formData.state || "",
          pincode: formData.pinCode || "",
        },
      };

      if (editingId !== null) {
        await updateMember(editingId, memberData);
        alert("Member updated successfully!");
      } else {
        await createMember(memberData);
        alert("Member created successfully!");
      }

      closeModal();
      setCurrentPage(1);
      setSearchTerm("");
      setFilters({
        status: "",
        role: "",
        bloodGroup: "",
        city: "",
        district: "",
        state: "",
        education: "",
        occupation: "",
        dateFrom: "",
        dateTo: "",
        createdBy: "",
      });
    } catch (err) {
      console.error("Save Member Error:", err);
      alert(err.response?.data?.message || "Failed to save member.");
    }
  };

  // =====================================
  // ARCHIVE / RESTORE MEMBER
  // =====================================
  const handleArchiveToggle = async (member) => {
    const isArchived = member.status === "archived";

    const confirmed = window.confirm(
      isArchived
        ? "Are you sure you want to retrieve this member?"
        : "Are you sure you want to archive this member?",
    );

    if (!confirmed) return;

    try {
      if (isArchived) {
        await activateUser(member.userId);
      } else {
        await archiveUser(member.userId);
      }

      setMembers((prev) =>
        prev.map((item) =>
          item.id === member.id
            ? {
                ...item,
                status: isArchived ? "active" : "archived",
              }
            : item,
        ),
      );

      alert(
        isArchived
          ? "Member retrieved successfully"
          : "Member archived successfully",
      );
    } catch (error) {
      console.error("Archive/Retrieve Error:", error);

      alert(error.response?.data?.message || "Failed to update member status");
    }
  };

  // =====================================
  // INPUT CLASS
  // =====================================

  const getInputClass = (field) =>
    `modal-input ${
      validationErrors[field]
        ? "border-red-500 focus:border-red-500 focus:ring-red-100"
        : ""
    }`;

  const memberColumns = [
    {
      key: "serialNumber",
      label: "S.No",
      cellClassName: "member-id",
      render: (_member, index) => (currentPage - 1) * limit + index + 1,
    },
    {
      key: "memberId",
      label: "Member ID",
      cellClassName: "member-id",
      render: (member) => member.memberId || "N/A",
    },
    {
      key: "fullName",
      label: "Member",
      render: (member) => (
        <div className="member-name">
          <div className="member-avatar">
            {member.fullName.charAt(0).toUpperCase()}
          </div>
          <span className="member-full-name">{member.fullName}</span>
        </div>
      ),
    },
    { key: "email", label: "Email" },
    { key: "phoneNumber", label: "Phone" },
    {
      key: "bloodGroup",
      label: "Blood Group",
      render: (member) => (
        <span className="blood-group-badge">{member.bloodGroup || "N/A"}</span>
      ),
    },
    {
      key: "occupation",
      label: "Occupation",
      render: (member) => member.occupation || "N/A",
    },
    {
      key: "status",
      label: "Status",
      render: (member) => (
        <span
          className={`status-badge ${
            member.status === "active" ? "status-active" : "status-inactive"
          }`}
        >
          {member.status || "N/A"}
        </span>
      ),
    },
    {
      key: "address",
      label: "Address",
      render: (member) => (
        <div className="member-address">
          <span>{member.village}</span>
          <span>
            {member.city}, {member.district}
          </span>
          <span>{member.state}</span>
          <span>{member.pinCode}</span>
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (member) => (
        <div className="action-buttons">
          <button
            type="button"
            className="edit-btn"
            onClick={() => openEditModal(member)}
            title="Edit member"
            aria-label={`Edit ${member.fullName}`}
          >
            <FaEdit />
          </button>
          <button
            type="button"
            className={
              member.status === "archived" ? "retrieve-btn" : "archive-btn"
            }
            onClick={() => handleArchiveToggle(member)}
            title={
              member.status === "archived" ? "Restore Member" : "Archive Member"
            }
          >
            {member.status === "archived" ? <FaTrashRestore /> : <FaArchive />}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="members-page">
      {/* PAGE HEADER */}
      <div className="members-header">
        <div>
          <h2 className="members-title">Members Management</h2>

          <p className="members-subtitle">
            Manage and organize your registered members.
          </p>
        </div>

        <button type="button" className="add-member-btn" onClick={openAddModal}>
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
            <h3 className="stat-number">{totalMembers}</h3>

            <p className="stat-label">Total Members</p>
          </div>
        </div>
      </div>

      {/* MEMBERS TABLE */}
      <div className="members-card">
        <div className="member-toolbar">
          <h3 className="member-section-title">All Members</h3>

          <div className="member-toolbar-actions">
            <div className="member-search">
              <FaSearch className="member-search-icon" />
              <input
                type="text"
                placeholder="Search members..."
                className="member-search-input"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <select
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>

            <select
              value={filters.role}
              onChange={(e) => handleFilterChange("role", e.target.value)}
            >
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="member">Member</option>
            </select>

            <select
              value={filters.bloodGroup}
              onChange={(e) => handleFilterChange("bloodGroup", e.target.value)}
            >
              <option value="">All Blood Groups</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                (group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ),
              )}
            </select>

            <select
              value={filters.createdBy}
              onChange={(e) => handleFilterChange("createdBy", e.target.value)}
            >
              <option value="">All Creators</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.fullName}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
              title="Created From"
            />

            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => handleFilterChange("dateTo", e.target.value)}
              title="Created To"
            />
          </div>
        </div>
        {loading && <p>Loading members...</p>}

        {error && <p className="text-danger">{error}</p>}
        <STable
          columns={memberColumns}
          data={members}
          rowKey="id"
          className="members-table"
          emptyMessage="No members found."
          emptyClassName="members-empty"
          aria-label="Members"
        />
        <div className="pagination-controls">
          <button
            type="button"
            onClick={() => setCurrentPage((prev) => prev - 1)}
            disabled={currentPage === 1 || loading}
          >
            Previous
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() => setCurrentPage((prev) => prev + 1)}
            disabled={currentPage === totalPages || loading}
          >
            Next
          </button>
        </div>
        <div className="members-footer">
          Showing {members.length} of {totalMembers} members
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
                  {editingId !== null ? "Edit Member" : "Add New Member"}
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
                    <p className="validation-error">{validationErrors.email}</p>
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
                  <label className="modal-label">Education</label>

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
                  <label className="modal-label">Occupation</label>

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
                  <h4 className="address-section-title">Address Details</h4>
                </div>

                {/* VILLAGE */}
                <div className="modal-field">
                  <label className="modal-label">Village</label>
                  <input
                    type="text"
                    name="village"
                    value={formData.village}
                    onChange={handleInputChange}
                    className="modal-input"
                    placeholder="Enter village"
                  />
                </div>

                {/* CITY */}
                <div className="modal-field">
                  <label className="modal-label">City</label>

                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="modal-input"
                    placeholder="Enter city"
                  />
                </div>
                {/* DISTRICT */}
                <div className="modal-field">
                  <label className="modal-label">District</label>
                  <input
                    type="text"
                    name="district"
                    value={formData.district}
                    onChange={handleInputChange}
                    className="modal-input"
                    placeholder="Enter district"
                  />
                </div>

                {/* STATE */}
                <div className="modal-field">
                  <label className="modal-label">State</label>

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
                  <label className="modal-label">PIN Code</label>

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

                <button type="submit" className="save-member-btn">
                  {editingId !== null ? "Update Member" : "Save Member"}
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
