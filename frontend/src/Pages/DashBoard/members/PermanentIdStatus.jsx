import { Badge } from "react-bootstrap";

export default function PermanentIdStatus({ completed }) {
  if (completed === null) return "—";
  return (
    <Badge bg="" className={`status-badge ${completed ? "status-active" : "status-pending"}`}>
      {completed ? "Completed" : "Pending"}
    </Badge>
  );
}
