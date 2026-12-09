
import { Modal } from "react-bootstrap";
import SButton from "../../../components/shared/Button/Button";
import PermanentIdStatus from "./PermanentIdStatus";
import { formatMemberStatus, formatYearlyDonation } from "./memberOptions";
import "./MemberViewDialog.css";
const memberDate = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});

export default function MemberViewDialog({ member, contributionYear, onClose }) {
  const addressFields = [
    member?.village,
    member?.city,
    member?.district,
    member?.state,
    member?.pinCode,
  ].filter(Boolean);

  const columnTwo = [
    ["Account status", formatMemberStatus(member?.status)],
    ["Education", member?.education],
    ["Occupation", member?.occupation],
    ["Blood group", member?.bloodGroup],
    ["Email", member?.email],
  ];

  const columnThree = [
    ["Phone", member?.phoneNumber],
    ["Role", formatMemberStatus(member?.role)],
    [
      `Yearly donated amount (${contributionYear})`,
      <strong className="dashboard-record-amount">
        {formatYearlyDonation(member?.yearlyDonatedAmount)}
      </strong>,
    ],
    [
      `Permanent ID status (${contributionYear})`,
      <PermanentIdStatus completed={member?.permanentIdCompleted} />,
    ],
    ["Created by", member?.createdBy],
    [
      "Created on",
      member?.createdAt
        ? memberDate.format(new Date(member.createdAt))
        : null,
    ],
  ];

  const renderFields = (fields) => (
    <dl className="member-view-fields">
      {fields.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );

  return (
    <Modal
      show={Boolean(member)}
      onHide={onClose}
      centered
      size="xl"
      fullscreen="md-down"
      aria-labelledby="member-view-title"
      dialogClassName="member-view-modal"
    >
      <Modal.Header closeButton closeLabel="Close member details">
        <Modal.Title as="h4" id="member-view-title">
          Member details
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="member-view-grid">

          {/* Column 1: Profile and Address */}
          <div className="member-view-column">
            <div className="member-view-profile">
              {member?.photo ? (
                <img
                  src={member.photo}
                  alt={`${member.fullName || "Member"} profile`}
                  className="member-view-photo"
                />
              ) : (
                <div className="member-view-photo-placeholder">
                  {member?.fullName?.charAt(0)?.toUpperCase() || "M"}
                </div>
              )}

              <h3 className="member-view-name">
                {member?.fullName || "Member"}
              </h3>

              <div className="member-view-id">
                {member?.memberId || "—"}
              </div>
            </div>

            <div className="member-view-field">
              <dt>Address</dt>
              <dd className="member-view-address">
                {addressFields.length > 0 ? (
                  addressFields.map((item, index) => (
                    <div key={index}>{item}</div>
                  ))
                ) : (
                  "—"
                )}
              </dd>
            </div>
          </div>

          {/* Column 2: Member Information */}
          <div className="member-view-column">
            {renderFields(columnTwo)}
          </div>

          {/* Column 3: Other Information */}
          <div className="member-view-column">
            {renderFields(columnThree)}
          </div>

        </div>
      </Modal.Body>

      <Modal.Footer>
        <SButton
          variant="outline-secondary"
          label="Close"
          onClick={onClose}
        />
      </Modal.Footer>
    </Modal>
  );
}
