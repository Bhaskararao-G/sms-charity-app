import { useEffect, useState } from "react";
import { Alert, Badge, Card, Form, Modal, Spinner } from "react-bootstrap";
import SButton from "../../../components/shared/Button/Button";
import ConfirmationModal from "../../../components/shared/Modal/ConfirmationModal";
import TablePagination from "../../../components/shared/Pagination/TablePagination";
import { useNotifications } from "../../../components/shared/Toast/useNotifications";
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
  const notify = useNotifications();
  const [pendingStatusChange, setPendingStatusChange] = useState(null);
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
    createdBy: "",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [validationErrors, setValidationErrors] = useState({});
  const [totalMembers, setTotalMembers] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(5);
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
        notify("Member updated successfully!", "success");
      } else {
        await createMember(memberData);
        notify("Member created successfully!", "success");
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

        createdBy: "",
      });
    } catch (err) {
      console.error("Save Member Error:", err);
      notify(err.response?.data?.message || "Failed to save member.", "danger");
    }
  };

  // =====================================
  // ARCHIVE / RESTORE MEMBER
  // =====================================
  const handleArchiveToggle = async (member) => {
    const isArchived = member.status === "archived";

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

      notify(
        isArchived
          ? "Member retrieved successfully"
          : "Member archived successfully",
        "success",
      );
    } catch (error) {
      console.error("Archive/Retrieve Error:", error);

      notify(error.response?.data?.message || "Failed to update member status", "danger");
    }
  };

  const memberColumns = [
    {
  key: "memberId",
  label: "Member ID",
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
        <Badge bg="" className="blood-group-badge">{member.bloodGroup || "N/A"}</Badge>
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
        <Badge bg=""
          className={`status-badge ${
            member.status === "active" ? "status-active" : "status-inactive"
          }`}
        >
          {member.status || "N/A"}
        </Badge>
      ),
    },
    {
      key: "address",
      label: "Address",
      render: (member) => (
        <div className="member-address">
          <span>{member.village}</span>
          <span>{member.city}</span>
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (member) => (
        <div className="action-buttons">
          <SButton
            variant="plain"
            className="edit-btn"
            onClick={() => openEditModal(member)}
            title="Edit member"
            aria-label={`Edit ${member.fullName}`}
          >
            <FaEdit />
          </SButton>
          <SButton
            variant="plain"
            className={
              member.status === "archived" ? "retrieve-btn" : "archive-btn"
            }
            onClick={() => setPendingStatusChange(member)}
            title={
              member.status === "archived" ? "Restore Member" : "Archive Member"
            }
          >
            {member.status === "archived" ? <FaTrashRestore /> : <FaArchive />}
          </SButton>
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

        <SButton variant="primary-action" onClick={openAddModal}>
          <FaPlus aria-hidden="true" />
          Add New Member
        </SButton>
      </div>

      {/* STATISTICS */}
      <div className="members-stats">
        <Card className="member-stat-card">
          <div className="stat-icon total-icon">
            <FaUsers />
          </div>

          <div>
            <h3 className="stat-number">{totalMembers}</h3>

            <p className="stat-label">Total Members</p>
          </div>
        </Card>
      </div>

      {/* MEMBERS TABLE */}
      <Card className="members-card">
        <div className="member-toolbar">
          <h3 className="member-section-title">All Members</h3>

          <div className="member-toolbar-actions">
            {/* SEARCH */}
            <div className="member-search">
              <FaSearch className="member-search-icon" />
              <Form.Control
                type="text"
                aria-label="Search members"
                placeholder="Search members..."
                className="member-search-input"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            {/* STATUS FILTER */}
            <Form.Select
              aria-label="Filter by status"
              className="member-filter"
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </Form.Select>

            {/* ROLE FILTER */}
            <Form.Select
              aria-label="Filter by role"
              className="member-filter"
              value={filters.role}
              onChange={(e) => handleFilterChange("role", e.target.value)}
            >
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="member">Member</option>
            </Form.Select>

            {/* BLOOD GROUP FILTER */}
            <Form.Select
              aria-label="Filter by blood group"
              className="member-filter"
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
            </Form.Select>

            {/* CREATOR FILTER */}
            <Form.Select
              aria-label="Filter by creator"
              className="member-filter"
              value={filters.createdBy}
              onChange={(e) => handleFilterChange("createdBy", e.target.value)}
            >
              <option value="">All Creators</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.fullName}
                </option>
              ))}
            </Form.Select>
          </div>
        </div>

        {loading && (
          <p className="px-3 pt-3 d-flex align-items-center gap-2" role="status">
            <Spinner as="span" size="sm" aria-hidden="true" /> Loading members...
          </p>
        )}

        {error && <Alert variant="danger" className="mx-3 mt-3">{error}</Alert>}
        <STable
          columns={memberColumns}
          data={members}
          rowKey="id"
          className="members-table"
          emptyMessage="No members found."
          emptyClassName="members-empty"
          aria-label="Members"
        />
        <TablePagination
          page={currentPage}
          totalPages={totalPages}
          loading={loading}
          onPageChange={setCurrentPage}
          label="Members pagination"
          itemsShown={members.length}
          totalItems={totalMembers}
          itemLabel="members"
        />
      </Card>

      <Modal
        show={isModalOpen}
        onHide={closeModal}
        centered
        scrollable
        size="lg"
        aria-labelledby="member-form-title"
        aria-describedby="member-form-description"
      >
        <Modal.Header closeButton>
          <div>
            <Modal.Title as="h2" id="member-form-title">
              {editingId !== null ? "Edit Member" : "Add New Member"}
            </Modal.Title>
            <p id="member-form-description" className="mb-0 small text-muted">
              Enter the details to{" "}
              {editingId !== null ? "update" : "create"} a member.
            </p>
          </div>
        </Modal.Header>
        <Modal.Body as={Form} id="member-form" className="dashboard-form" onSubmit={handleSubmit} noValidate>
          {/* FULL NAME */}
          <Form.Group className="modal-field" controlId="member-fullName">
            <Form.Label className="modal-label">
              Full Name <span className="required-star">*</span>
            </Form.Label>

            <Form.Control
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Enter full name"
              isInvalid={!!validationErrors.fullName}
              aria-invalid={!!validationErrors.fullName}
              aria-describedby={validationErrors.fullName ? "member-fullName-error" : undefined}
            />

            {validationErrors.fullName && (
              <Form.Control.Feedback type="invalid" id="member-fullName-error">
                {validationErrors.fullName}
              </Form.Control.Feedback>
            )}
          </Form.Group>

          {/* EMAIL */}
          <Form.Group className="modal-field" controlId="member-email">
            <Form.Label className="modal-label">
              Email Address <span className="required-star">*</span>
            </Form.Label>

            <Form.Control
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Enter email address"
              isInvalid={!!validationErrors.email}
              aria-invalid={!!validationErrors.email}
              aria-describedby={validationErrors.email ? "member-email-error" : undefined}
            />

            {validationErrors.email && (
              <Form.Control.Feedback type="invalid" id="member-email-error">{validationErrors.email}</Form.Control.Feedback>
            )}
          </Form.Group>

          {/* PHONE */}
          <Form.Group className="modal-field" controlId="member-phoneNumber">
            <Form.Label className="modal-label">
              Phone Number <span className="required-star">*</span>
            </Form.Label>

            <Form.Control
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Enter 10-digit phone number"
              maxLength={10}
              inputMode="numeric"
              isInvalid={!!validationErrors.phoneNumber}
              aria-invalid={!!validationErrors.phoneNumber}
              aria-describedby={validationErrors.phoneNumber ? "member-phoneNumber-error" : undefined}
            />

            {validationErrors.phoneNumber && (
              <Form.Control.Feedback type="invalid" id="member-phoneNumber-error">
                {validationErrors.phoneNumber}
              </Form.Control.Feedback>
            )}
          </Form.Group>

          {/* BLOOD GROUP */}
          <Form.Group className="modal-field" controlId="member-bloodGroup">
            <Form.Label className="modal-label">
              Blood Group <span className="required-star">*</span>
            </Form.Label>

            <Form.Select
              name="bloodGroup"
              value={formData.bloodGroup}
              onChange={handleInputChange}
              onBlur={handleBlur}
              isInvalid={!!validationErrors.bloodGroup}
              aria-invalid={!!validationErrors.bloodGroup}
              aria-describedby={validationErrors.bloodGroup ? "member-bloodGroup-error" : undefined}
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
            </Form.Select>

            {validationErrors.bloodGroup && (
              <Form.Control.Feedback type="invalid" id="member-bloodGroup-error">
                {validationErrors.bloodGroup}
              </Form.Control.Feedback>
            )}
          </Form.Group>

          {/* EDUCATION */}
          <Form.Group className="modal-field" controlId="member-education">
            <Form.Label className="modal-label">Education</Form.Label>

            <Form.Control
              type="text"
              name="education"
              value={formData.education}
              onChange={handleInputChange}
              placeholder="Enter education"
            />
          </Form.Group>

          {/* OCCUPATION */}
          <Form.Group className="modal-field" controlId="member-occupation">
            <Form.Label className="modal-label">Occupation</Form.Label>

            <Form.Control
              type="text"
              name="occupation"
              value={formData.occupation}
              onChange={handleInputChange}
              placeholder="Enter occupation"
            />
          </Form.Group>

          {/* ADDRESS SECTION */}
          <div className="dashboard-form-full-width">
            <h4 className="address-section-title">Address Details</h4>
          </div>

          {/* VILLAGE */}
          <Form.Group className="modal-field" controlId="member-village">
            <Form.Label className="modal-label">Village</Form.Label>
            <Form.Control
              type="text"
              name="village"
              value={formData.village}
              onChange={handleInputChange}
              placeholder="Enter village"
            />
          </Form.Group>

          {/* CITY */}
          <Form.Group className="modal-field" controlId="member-city">
            <Form.Label className="modal-label">City</Form.Label>

            <Form.Control
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              placeholder="Enter city"
            />
          </Form.Group>
          {/* DISTRICT */}
          <Form.Group className="modal-field" controlId="member-district">
            <Form.Label className="modal-label">District</Form.Label>
            <Form.Control
              type="text"
              name="district"
              value={formData.district}
              onChange={handleInputChange}
              placeholder="Enter district"
            />
          </Form.Group>

          {/* STATE */}
          <Form.Group className="modal-field" controlId="member-state">
            <Form.Label className="modal-label">State</Form.Label>

            <Form.Control
              type="text"
              name="state"
              value={formData.state}
              onChange={handleInputChange}
              placeholder="Enter state"
            />
          </Form.Group>

          {/* PIN CODE */}
          <Form.Group className="modal-field" controlId="member-pinCode">
            <Form.Label className="modal-label">PIN Code</Form.Label>

            <Form.Control
              type="text"
              name="pinCode"
              value={formData.pinCode}
              onChange={handleInputChange}
              placeholder="Enter PIN code"
              maxLength={6}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <SButton variant="outline-secondary" label="Cancel" onClick={closeModal} />
          <SButton
            type="submit"
            form="member-form"
            label={editingId !== null ? "Update Member" : "Save Member"}
          />
        </Modal.Footer>
      </Modal>
      <ConfirmationModal
        title={(pendingStatusChange?.status === "archived" ? "Restore" : "Archive") + " member"}
        message={pendingStatusChange?.status === "archived"
          ? "Are you sure you want to restore this member?"
          : "Are you sure you want to archive this member?"}
        action={pendingStatusChange && (pendingStatusChange?.status === "archived" ? "Restore" : "Archive")}
        onCancel={() => setPendingStatusChange(null)}
        onConfirm={() => {
          setPendingStatusChange(null);
          void handleArchiveToggle(pendingStatusChange);
        }}
      />
    </div>
  );
};

export default Members;
