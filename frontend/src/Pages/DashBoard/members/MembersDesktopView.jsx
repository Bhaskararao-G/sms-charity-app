
import { Alert, Badge, Card, Form, Spinner } from "react-bootstrap";

import {
  FaPlus,
  FaEdit,
  FaArchive,
  FaTrashRestore,
  FaSearch,
  FaUsers,
} from "react-icons/fa";

import SButton from "../../../components/shared/Button/Button";
import TablePagination from "../../../components/shared/Pagination/TablePagination";
import STable from "../../../components/shared/Table/STable";
import MemberFilterFields from "./MemberFilterFields";

export default function MembersDesktopView({ model }) {
  const {
    members,
    loading,
    error,
    searchTerm,
    changeSearch,
    filters,
    handleFilterChange,
    users,
    currentPage,
    setCurrentPage,
    totalPages,
    totalMembers,
    openAddModal,
    openEditModal,
    setPendingStatusChange,
  } = model;

  // =========================================
  // MEMBER TABLE COLUMNS
  // =========================================

  const memberColumns = [
    // MEMBER ID
    {
      key: "memberId",
      label: "Member ID",
      render: (member) => member.memberId || "N/A",
    },

    // MEMBER NAME
    {
      key: "fullName",
      label: "Member",
      render: (member) => {
        const fullName =
          member.fullName || member.user?.fullName || "N/A";

        return (
          <div className="member-name">
            <div className="member-avatar">
              {fullName !== "N/A"
                ? fullName.charAt(0).toUpperCase()
                : "?"}
            </div>

            <span className="member-full-name">
              {fullName}
            </span>
          </div>
        );
      },
    },

    // EMAIL
    {
      key: "email",
      label: "Email",
      render: (member) =>
        member.email || member.user?.email || "N/A",
    },

    // PHONE
    {
      key: "phoneNumber",
      label: "Phone",
      render: (member) => member.phoneNumber || "N/A",
    },

    // BLOOD GROUP
    {
      key: "bloodGroup",
      label: "Blood Group",
      render: (member) => (
        <Badge bg="" className="blood-group-badge">
          {member.bloodGroup || "N/A"}
        </Badge>
      ),
    },

    // YEARLY DONATION AMOUNT
    {
      key: "yearlyDonationAmount",
      label: "Yearly Donation",
      render: (member) => (
        <span className="yearly-donation">
          ₹
          {Number(member.yearlyDonationAmount || 0).toLocaleString(
            "en-IN"
          )}
        </span>
      ),
    },

    // PERMANENT ID STATUS
    {
      key: "permanentIdStatus",
      label: "Permanent ID Status",
      render: (member) => {
        const isCompleted =
          member.permanentIdStatus?.toLowerCase() === "completed";

        return (
          <Badge
            bg=""
            className={`permanent-id-badge ${
              isCompleted
                ? "permanent-id-completed"
                : "permanent-id-pending"
            }`}
          >
            {member.permanentIdStatus || "pending"}
          </Badge>
        );
      },
    },

    // OCCUPATION
    {
      key: "occupation",
      label: "Occupation",
      render: (member) => member.occupation || "N/A",
    },

    // STATUS
    {
      key: "status",
      label: "Status",
      render: (member) => {
        const status =
          member.status || member.user?.status || "N/A";

        return (
          <Badge
            bg=""
            className={`status-badge ${
              status.toLowerCase() === "active"
                ? "status-active"
                : "status-inactive"
            }`}
          >
            {status}
          </Badge>
        );
      },
    },

    // ADDRESS
    {
      key: "address",
      label: "Address",
      render: (member) => (
        <div className="member-address">
          <span>
            {member.address?.village ||
              member.village ||
              "N/A"}
          </span>

          <span>
            {member.address?.city ||
              member.city ||
              "N/A"}
          </span>
        </div>
      ),
    },

    // ACTIONS
    {
      key: "actions",
      label: "Actions",
      render: (member) => {
        const fullName =
          member.fullName || member.user?.fullName || "Member";

        return (
          <div className="action-buttons">
            {/* EDIT MEMBER */}

            <SButton
              variant="plain"
              className="edit-btn"
              onClick={() => openEditModal(member)}
              title="Edit member"
              aria-label={`Edit ${fullName}`}
            >
              <FaEdit />
            </SButton>

            {/* ARCHIVE / RESTORE MEMBER */}

            <SButton
              variant="plain"
              className={
                member.status === "archived"
                  ? "retrieve-btn"
                  : "archive-btn"
              }
              onClick={() => setPendingStatusChange(member)}
              title={
                member.status === "archived"
                  ? "Restore Member"
                  : "Archive Member"
              }
              aria-label={`${
                member.status === "archived"
                  ? "Restore"
                  : "Archive"
              } ${fullName}`}
            >
              {member.status === "archived" ? (
                <FaTrashRestore />
              ) : (
                <FaArchive />
              )}
            </SButton>
          </div>
        );
      },
    },
  ];

  // =========================================
  // COMPONENT UI
  // =========================================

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

        <SButton
          variant="primary-action"
          onClick={openAddModal}
        >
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
            <h3 className="stat-number">
              {totalMembers}
            </h3>

            <p className="stat-label">
              Total Members
            </p>
          </div>
        </Card>
      </div>

      {/* MEMBERS TABLE */}

      <Card className="members-card">

        {/* TOOLBAR */}

        <div className="member-toolbar">
          <h3 className="member-section-title">
            All Members
          </h3>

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
                onChange={(event) =>
                  changeSearch(event.target.value)
                }
              />
            </div>

            {/* FILTERS */}

            <MemberFilterFields
              filters={filters}
              users={users}
              onChange={handleFilterChange}
            />

          </div>
        </div>

        {/* LOADING */}

        {loading && (
          <p
            className="px-3 pt-3 d-flex align-items-center gap-2"
            role="status"
          >
            <Spinner
              as="span"
              size="sm"
              aria-hidden="true"
            />
            Loading members...
          </p>
        )}

        {/* ERROR */}

        {error && (
          <Alert
            variant="danger"
            className="mx-3 mt-3"
          >
            {error}
          </Alert>
        )}

        {/* TABLE */}

        <STable
          columns={memberColumns}
          data={members}
          rowKey="id"
          className="members-table"
          emptyMessage="No members found."
          emptyClassName="members-empty"
          aria-label="Members"
        />

        {/* PAGINATION */}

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
    </div>
  );
}
