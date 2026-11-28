import { Card } from "react-bootstrap";
import { FaCheckCircle, FaUsers } from "react-icons/fa";

export default function MembersStats({ totalMembers, permanentIdsCompletedCount, contributionYear }) {
  return (
    <section className="members-stats" aria-label="Member statistics">
      <Card className="member-stat-card">
        <div className="stat-icon total-icon" aria-hidden="true"><FaUsers /></div>
        <div>
          <p className="stat-number">{totalMembers}</p>
          <p className="stat-label">Total Members</p>
        </div>
      </Card>
      <Card className="member-stat-card">
        <div className="stat-icon active-icon" aria-hidden="true"><FaCheckCircle /></div>
        <div>
          <p className="stat-number">{permanentIdsCompletedCount ?? "—"}</p>
          <p className="stat-label">Permanent IDs completed ({contributionYear})</p>
        </div>
      </Card>
    </section>
  );
}
