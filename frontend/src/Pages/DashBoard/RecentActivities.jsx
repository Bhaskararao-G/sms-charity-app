import { useEffect, useState } from "react";
import { Alert, Button, Card, Spinner } from "react-bootstrap";
import { FaFolderOpen, FaHandHoldingHeart, FaUsers ,FaMoneyBillWave,} from "react-icons/fa";
import { Link } from "react-router-dom";
import { getDashboardActivities } from "../../services/dashboardService";
import "./RecentActivities.css";

const labels = {
  "member.added": "Member added",
  "member.updated": "Member details updated",
  "member.archived": "Member archived",
  "member.restored": "Member restored",
  "donation.recorded": "Donation recorded",
  "donation.updated": "Donation updated",
  "donation.archived": "Donation archived",
  "donation.restored": "Donation restored",
  "program.under_verification": "Program created",
  "program.verified": "Program verified",
  "program.funded": "Program funding confirmed",
  "program.handover": "Beneficiary handover recorded",
  "program.closed": "Program closed",
  "bloodDonation.recorded": "Blood donation recorded",
"bloodDonation.updated": "Blood donation updated",
"expense.created": "Expense created",
"expense.updated": "Expense updated",
"expense.archived": "Expense archived",
"expense.activated": "Expense activated",
"expense.deleted": "Expense deleted",

};
const modules = {
  member: { path: "/dashboard/members", icon: FaUsers },
  donation: { path: "/dashboard/donations", icon: FaHandHoldingHeart },
  program: { path: "/dashboard/programs", icon: FaFolderOpen },
  bloodDonation: {
  path: "/dashboard/blood-donations",
  icon: FaHandHoldingHeart,
},
expense: {
  path: "/dashboard/expenses",
  icon: FaMoneyBillWave,
},
};
const activityDate = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
});
const inr = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2,
});
const getRelativeTime = (dateValue) => {
  const date = new Date(dateValue);
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} mins ago`;

  return activityDate.format(date);
};

export default function RecentActivities({ paired = false }) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getDashboardActivities({ signal: controller.signal }).then((activities) => {
      if (!controller.signal.aborted) setResult({ activities });
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ error: true });
    });
    return () => controller.abort();
  }, [attempt]);

  return (
    <Card as="section" className={`overview-card h-100 recent-activities${paired ? " recent-activities--paired" : ""}`}
      aria-labelledby="recent-activities-title"
    >
      <Card.Body className="overview-chart">
        <h2 id="recent-activities-title">Recent Activities</h2>
        {!result && <p role="status"><Spinner as="span" size="sm" aria-hidden="true" /> Loading recent activities…</p>}
        {result?.error && (
          <Alert variant="danger" className="mb-0">
            Recent activities could not be loaded.{" "}
            <Button variant="link" onClick={() => {
              setResult(null);
              setAttempt((value) => value + 1);
            }}>Retry</Button>
          </Alert>
        )}
        {result?.activities?.length === 0 && <p>No activity recorded yet.</p>}
        {result?.activities?.length > 0 && (
          <ol className="recent-activities-list" role="list">
            {result.activities.map((activity) => {
              const module = activity.type.split(".")[0];
              const destination = modules[module];
              const title = labels[activity.type];
              if (!destination || !title) return null;
              const { path, icon: Icon } = destination;
              const to = module === "program"
                ? `${path}/${encodeURIComponent(activity.recordId)}`
                : `${path}?${new URLSearchParams({ q: activity.code || activity.name, highlight: activity.recordId })}`;
              const detail = [activity.amount == null ? null : inr.format(activity.amount), activity.code].filter(Boolean).join(" · ");
              return (
                <li key={activity._id}>
  <span
    className={`recent-activity-icon recent-activity-icon--${module}`}
    aria-hidden="true"
  >
    <Icon />
  </span>

  <div className="recent-activity-details">
    <Link to={to} className="recent-activity-link">
      {title} <span>{activity.name}</span>
    </Link>
    {detail && <p>{detail}</p>}
  </div>

  <div className="recent-activity-time">
    <time dateTime={activity.occurredAt}>
      {getRelativeTime(activity.occurredAt)}
    </time>
  </div>

  <div className="recent-activity-person">
    {activity.actor?.fullName || "Unknown"}
  </div>
</li>
              );
            })}
          </ol>
        )}
      </Card.Body>
    </Card>
  );
}
