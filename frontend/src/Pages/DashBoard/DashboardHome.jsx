import { useEffect, useState } from "react";
import { Alert, Badge, Card, Col, ProgressBar, Row, Spinner } from "react-bootstrap";
import { FaHandHoldingHeart, FaHeart, FaShoppingCart, FaUsers } from "react-icons/fa";
import { useSearchParams } from "react-router-dom";
import SButton from "../../components/shared/Button/Button";
import { getDashboardDateFilter } from "../../services/dashboardDates";
import { DASHBOARD_USES_MOCK_DATA, getDashboardStats } from "../../services/dashboardService";
import DashboardDateFilter from "./DashboardDateFilter";
import RecentActivities from "./RecentActivities";
import "./DashboardHome.css";

const countFormat = new Intl.NumberFormat("en-IN");
const moneyFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const axisMoneyFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 2,
});

function getDonationAxis(maxAmount) {
  const minimumStep = Math.max(maxAmount / 3, 1);
  const magnitude = 10 ** Math.floor(Math.log10(minimumStep));
  const step = [1, 2, 2.5, 5, 10].find((multiple) => multiple * magnitude >= minimumStep) * magnitude;
  return [step * 3, step * 2, step, 0];
}

function getDonutFill(categories, total) {
  if (!total) return undefined;

  let cumulativeCount = 0;
  const segments = categories.filter(({ count }) => count > 0).map(({ count, color }) => {
    const start = (cumulativeCount / total) * 100;
    cumulativeCount += count;
    const end = (cumulativeCount / total) * 100;
    return `var(--bs-${color}) ${start}% ${end}%`;
  });
  return `conic-gradient(${segments.join(", ")})`;
}

function MetricCard({ label, value, icon: Icon, color }) {
  return (
    <Card className="overview-card h-100">
      <Card.Body className="overview-metric">
        <div>
          <h2>{label}</h2>
          <p>{value}</p>
        </div>
        <span className={`overview-metric-icon overview-tone-${color}`} aria-hidden="true">
          <Icon />
        </span>
      </Card.Body>
    </Card>
  );
}

function DonationChart({ donations, isFiltered }) {
  const { totalDonations, amountUsed, balanceAmount } = donations;
  const ticks = getDonationAxis(Math.max(totalDonations, amountUsed));
  const series = [
    { label: "Recorded", value: totalDonations, color: "primary" },
    { label: "Allocated", value: amountUsed, color: "success" },
  ];

  return (
    <Card as="section" aria-labelledby="overview-donation-title" className="overview-card h-100">
      <Card.Body className="overview-chart">
        <h2 id="overview-donation-title">Donation allocation</h2>
        <p className="overview-chart-description">Recorded donations and allocations in INR</p>

        <div className="overview-fund-chart">
          <div className="overview-fund-plot" aria-hidden="true">
            <div className="overview-fund-axis">
              {ticks.map((tick) => <span key={tick}>{axisMoneyFormat.format(tick)}</span>)}
            </div>
            <div className="overview-fund-bars">
              {series.map(({ label, value, color }) => (
                <span key={label} className={`overview-fund-bar bg-${color}`} style={{ height: `${(value / ticks[0]) * 100}%` }} />
              ))}
            </div>
          </div>
          <dl className="overview-fund-values">
            {series.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{moneyFormat.format(value)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="overview-balance">
          <span>{isFiltered ? "Net recorded movement" : "Unallocated recorded funds"}</span>
          <strong className={balanceAmount < 0 ? "text-danger" : undefined}>
            {moneyFormat.format(balanceAmount)}
          </strong>
        </div>
      </Card.Body>
    </Card>
  );
}

function BreakdownChart({ id, title, description, categories, donut = false }) {
  const total = categories.reduce((sum, { count }) => sum + count, 0);

  return (
    <Card as="section" aria-labelledby={id} className="overview-card h-100">
      <Card.Body className="overview-chart">
        <h2 id={id}>{title}</h2>
        <p className="overview-chart-description">{description}</p>

        <div className={donut ? "overview-donut-layout" : "overview-breakdown-layout"}>
          {donut ? (
            <div className="overview-donut" style={{ backgroundImage: getDonutFill(categories, total) }} aria-hidden="true">
              <div className="overview-donut-center">
                <strong>{countFormat.format(total)}</strong>
                <span>Programs</span>
              </div>
            </div>
          ) : (
            <ProgressBar className="overview-breakdown-bar" aria-hidden="true">
              {categories.map(({ label, count, color }) => (
                <ProgressBar key={label} now={count} max={total || 1} variant={color} />
              ))}
            </ProgressBar>
          )}

          <dl className="overview-legend">
            {categories.map(({ label, count, color }) => (
              <div key={label}>
                <dt>
                  <span className={`overview-legend-dot bg-${color}`} aria-hidden="true" />
                  {label}
                </dt>
                <dd>{countFormat.format(count)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Card.Body>
    </Card>
  );
}

function DashboardMetrics({ stats, isFiltered }) {
  const { users, donations, programs } = stats;
  return (
    <Row xs={1} sm={2} xl={4} className="g-3">
      <Col>
        <MetricCard label={isFiltered ? "Accounts created" : "Total accounts"} value={countFormat.format(users.totalUsers)} icon={FaUsers} color="blue" />
      </Col>
      <Col>
        <MetricCard label="Donations recorded" value={moneyFormat.format(donations.totalDonations)} icon={FaHandHoldingHeart} color="green" />
      </Col>
      <Col>
        <MetricCard label={isFiltered ? "Programs started" : "Total programs"} value={countFormat.format(programs.totalPrograms)} icon={FaShoppingCart} color="purple" />
      </Col>
      <Col>
        <MetricCard label={isFiltered ? "Beneficiaries added" : "Total beneficiaries"} value={countFormat.format(programs.totalBeneficiaries)} icon={FaHeart} color="amber" />
      </Col>
    </Row>
  );
}

function AccountRolesChart({ users, isFiltered }) {
  return (
    <BreakdownChart
      id="overview-accounts-title"
      title="Account roles"
      description={isFiltered ? "Accounts created during this period" : "Includes archived accounts"}
      categories={[
        { label: "Members", count: users.totalMembers, color: "primary" },
        { label: "Admins", count: users.totalAdmins, color: "secondary" },
      ]}
    />
  );
}

function ProgramStatusChart({ programs, isFiltered }) {
  const otherPrograms = programs.totalPrograms - programs.completedPrograms - programs.pendingPrograms;
  const categories = [
    { label: "Completed", count: programs.completedPrograms, color: "success" },
    { label: "Pending (reported)", count: programs.pendingPrograms, color: "primary" },
  ];
  if (otherPrograms > 0) {
    categories.push({ label: "Other statuses", count: otherPrograms, color: "secondary" });
  }

  return (
    <BreakdownChart
      id="overview-programs-title"
      title="Program status"
      description={isFiltered ? "Current status of programs started in this period" : "Current breakdown of non-archived programs"}
      categories={categories}
      donut
    />
  );
}

export default function DashboardHome() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { period, dateFrom, dateTo } = getDashboardDateFilter(searchParams);
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const currentResult = result?.dateFrom === dateFrom && result?.dateTo === dateTo ? result : null;
  const stats = currentResult?.stats;
  const isFiltered = period !== "all";

  useEffect(() => {
    let active = true;

    getDashboardStats({ dateFrom: dateFrom || undefined, dateTo: dateTo || undefined })
      .then((stats) => {
        if (active) setResult({ stats, dateFrom, dateTo });
      })
      .catch(() => {
        if (active) setResult({ error: true, dateFrom, dateTo });
      });

    return () => {
      active = false;
    };
  }, [attempt, dateFrom, dateTo]);

  function handlePeriodChange(nextPeriod, dates) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.delete("period");
      next.delete("dateFrom");
      next.delete("dateTo");

      if (nextPeriod !== "all") next.set("period", nextPeriod);
      if (dates?.dateFrom) next.set("dateFrom", dates.dateFrom);
      if (dates?.dateTo) next.set("dateTo", dates.dateTo);
      return next;
    });
  }

  return (
    <div className="dashboard-overview">
      <header className="overview-header">
        <div>
          <h1>Dashboard overview</h1>
          <p>Track accounts, donations, programs, and beneficiaries by date.</p>
        </div>
        {DASHBOARD_USES_MOCK_DATA && <Badge bg="light" text="dark" className="overview-sample">Sample data</Badge>}
      </header>

      <DashboardDateFilter period={period} dateFrom={dateFrom} dateTo={dateTo} onChange={handlePeriodChange} />

      {!currentResult && (
        <p className="d-flex align-items-center gap-2" role="status">
          <Spinner as="span" size="sm" aria-hidden="true" /> Loading dashboard statistics…
        </p>
      )}

      {currentResult?.error && (
        <Alert variant="danger" className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <span>Dashboard statistics could not be loaded.</span>
          <SButton
            label="Retry"
            size="sm"
            variant="outline-danger"
            onClick={() => {
              setResult(null);
              setAttempt((previous) => previous + 1);
            }}
          />
        </Alert>
      )}

      {stats && <DashboardMetrics stats={stats} isFiltered={isFiltered} />}

      <Row className="g-3">
        <Col xs={12} md={stats ? 6 : 12}>
          <RecentActivities paired={Boolean(stats)} />
        </Col>
        {stats && (
          <Col xs={12} md={6}>
            <DonationChart donations={stats.donations} isFiltered={isFiltered} />
          </Col>
        )}
      </Row>

      {stats && (
        <Row className="g-3">
          <Col xs={12} md={6}>
            <ProgramStatusChart programs={stats.programs} isFiltered={isFiltered} />
          </Col>
          <Col xs={12} md={6}>
            <AccountRolesChart users={stats.users} isFiltered={isFiltered} />
          </Col>
        </Row>
      )}
    </div>
  );
}
