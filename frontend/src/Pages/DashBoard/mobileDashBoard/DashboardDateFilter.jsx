import { useState } from "react";
import { Card, Form, Modal } from "react-bootstrap";
import SButton from "../../components/shared/Button/Button";
import { describeDashboardDates, isDashboardDate } from "../../services/dashboardDates";

export default function DashboardDateFilter({ period, dateFrom, dateTo, onChange }) {
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");

  function openCustomDates() {
    setDraft(period === "custom" ? { dateFrom, dateTo } : { dateFrom: "", dateTo: "" });
    setError("");
  }

  function updateDraft(event) {
    const { name, value } = event.target;
    setDraft((previous) => ({ ...previous, [name]: value }));
    setError("");
  }

  function handleApply(event) {
    event.preventDefault();
    if (!draft.dateFrom && !draft.dateTo) {
      setError("Enter a start date, an end date, or both.");
      return;
    }
    if ([draft.dateFrom, draft.dateTo].some((date) => date && !isDashboardDate(date))) {
      setError("Enter a valid date.");
      return;
    }
    if (draft.dateFrom && draft.dateTo && draft.dateFrom > draft.dateTo) {
      setError("The start date must be on or before the end date.");
      return;
    }

    onChange("custom", draft);
    setDraft(null);
  }

  return (
    <>
      <Card className="overview-card">
        <Card.Body className="overview-filter">
          <Form.Group controlId="dashboard-period" className="overview-filter-field">
            <Form.Label>Date range</Form.Label>
            <Form.Select
              size="sm"
              value={period}
              onChange={(event) => {
                const range = event.target.value;
                if (range === "custom") openCustomDates();
                else onChange(range);
              }}
            >
              <option value="all">All time</option>
              <option value="today">Today</option>
              <option value="month">This month</option>
              <option value="year">This year</option>
              <option value="custom">Custom dates</option>
            </Form.Select>
          </Form.Group>
          {period !== "all" && (
            <div className="overview-filter-selection">
              <span className="overview-filter-dates" role="status">
                {describeDashboardDates(dateFrom, dateTo)} <span className="text-nowrap">(IST)</span>
              </span>
              {period === "custom" && (
                <SButton label="Edit dates" variant="outline-secondary" size="sm" onClick={openCustomDates} />
              )}
              <SButton label="Reset" variant="outline-secondary" size="sm" onClick={() => onChange("all")} />
            </div>
          )}
        </Card.Body>
      </Card>

      <Modal show={Boolean(draft)} onHide={() => setDraft(null)} centered aria-labelledby="dashboard-custom-label">
        <Modal.Header closeButton>
          <Modal.Title as="h2" id="dashboard-custom-label">Custom dates</Modal.Title>
        </Modal.Header>
        <Modal.Body as={Form} id="dashboard-custom-period" onSubmit={handleApply}>
          <p className="small text-body-secondary">Enter either date or both. Dates use India Standard Time.</p>
          <div className="overview-custom-dates">
            <Form.Group controlId="dashboard-date-from">
              <Form.Label>Start date</Form.Label>
              <Form.Control type="date" name="dateFrom" value={draft?.dateFrom ?? ""} onChange={updateDraft} />
            </Form.Group>
            <Form.Group controlId="dashboard-date-to">
              <Form.Label>End date</Form.Label>
              <Form.Control type="date" name="dateTo" value={draft?.dateTo ?? ""} onChange={updateDraft} />
            </Form.Group>
          </div>
          {error && <p className="small text-danger mt-3 mb-0" role="alert">{error}</p>}
        </Modal.Body>
        <Modal.Footer>
          <SButton label="Cancel" variant="outline-secondary" onClick={() => setDraft(null)} />
          <SButton label="Apply dates" type="submit" form="dashboard-custom-period" />
        </Modal.Footer>
      </Modal>
    </>
  );
}
