import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Badge, Card, Spinner } from "react-bootstrap";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaWallet,
  FaCoins,
  FaRupeeSign,
  FaBullseye,
  FaInfoCircle,
} from "react-icons/fa";

import SButton from "../../../components/shared/Button/Button";
import StatsCards from "../../../components/shared/StatsCards/StatsCards";
import { getProgramById } from "../../../services/programService";

import "./ProgramDetails.css";
import ProgramSubmodules from "./ProgramSubmodules";
import ProgramWorkflowDetails from "./ProgramWorkflowDetails";

const ProgramDetails = () => {
  const { programId } = useParams();
  const navigate = useNavigate();

  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProgram = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getProgramById(programId);
        setProgram(response.program || response);
      } catch (err) {
        console.error("Fetch Program Details Error:", err);
        setError(
          err.response?.data?.message || "Failed to load program details.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (programId) fetchProgram();
  }, [programId]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "Not available";

  if (loading) {
    return (
      <div className="program-details-loading">
        <Spinner animation="border" />
        <span>Loading program details...</span>
      </div>
    );
  }

  if (error || !program) {
    return (
      <div className="program-details-page">
        <Alert variant="danger">{error || "Program not found."}</Alert>
        <SButton
  className="program-back-button"
  onClick={() => navigate("/dashboard/programs")}
>
  <FaArrowLeft /> Back to Programs
</SButton>
      </div>
    );
  }

  if (program.workflowState) {
    return (
      <ProgramWorkflowDetails
        key={program.programId}
        programId={program.programId}
      />
    );
  }

  const allocated = Number(program.allocatedAmount || 0);
  const budget = Number(program.budget || 0);
  const remaining = Math.max(budget - allocated, 0);

  return (
    <div className="program-details-page">
      <div className="program-details-header">
        <div>
          <SButton
            className="program-back-button"
            onClick={() => navigate("/dashboard/programs")}
          >
            <FaArrowLeft /> Back to Programs
          </SButton>

          <h2 className="program-details-title">{program.programName}</h2>

          <p className="program-details-subtitle">
            Program ID: {program.programId}
          </p>
        </div>

        <Badge
          bg=""
          className={`program-status-badge status-${program.status}`}
        >
          {program.status}
        </Badge>
      </div>

      <div className="program-details-summary">
        <StatsCards
          label="Program budget statistics"
          items={[
            {
              label: "Total Budget",
              value: formatCurrency(budget),
              icon: FaWallet,
              tone: "violet",
            },
            {
              label: "Allocated Amount",
              value: formatCurrency(allocated),
              icon: FaCoins,
              tone: "amber",
            },
            {
              label: "Remaining Budget",
              value: formatCurrency(remaining),
              icon: FaRupeeSign,
              tone: "green",
            },
          ]}
        />
      </div>

      <Card className="program-details-card">
        <Card.Header>
          <FaInfoCircle /> Program Overview
        </Card.Header>

        <Card.Body>
          <div className="program-detail-grid">
            <div className="program-detail-field">
              <span>Program Name</span>
              <strong>{program.programName || "—"}</strong>
            </div>

            <div className="program-detail-field">
              <span>Program ID</span>
              <strong>{program.programId || "—"}</strong>
            </div>

            <div className="program-detail-field">
              <span>
                <FaMapMarkerAlt /> Location
              </span>
              <strong>{program.location || "—"}</strong>
            </div>

            <div className="program-detail-field">
              <span>
                <FaCalendarAlt /> Start Date
              </span>
              <strong>{formatDate(program.startDate)}</strong>
            </div>

            <div className="program-detail-field">
              <span>
                <FaCalendarAlt /> End Date
              </span>
              <strong>{formatDate(program.endDate)}</strong>
            </div>

            <div className="program-detail-field">
              <span>Status</span>
              <strong>{program.status || "—"}</strong>
            </div>
          </div>

          <div className="program-detail-section">
            <h4>Description</h4>
            <p>{program.description || "No description available."}</p>
          </div>

          <div className="program-detail-section">
            <h4>
              <FaBullseye /> Objectives
            </h4>

            {Array.isArray(program.objectives) &&
            program.objectives.length > 0 ? (
              <ul>
                {program.objectives.map((objective, index) => (
                  <li key={index}>{objective}</li>
                ))}
              </ul>
            ) : (
              <p>No objectives added.</p>
            )}
          </div>
        </Card.Body>
      </Card>
      <ProgramSubmodules
        key={program.programId}
        programId={program.programId}
      />
    </div>
  );
};

export default ProgramDetails;
