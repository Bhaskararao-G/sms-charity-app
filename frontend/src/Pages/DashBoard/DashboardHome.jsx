import { useEffect, useState } from "react";
import { Alert, Badge, Card, Col, ProgressBar, Row } from "react-bootstrap";
import {
  FaHandHoldingHeart,
  FaHeart,
  FaShoppingCart,
  FaUsers,
} from "react-icons/fa";
import { useSearchParams } from "react-router-dom";
import SButton from "../../components/shared/Button/Button";
import { getDashboardDateFilter } from "../../services/dashboardDates";
import {
  DASHBOARD_USES_MOCK_DATA,
  getDashboardStats,
} from "../../services/dashboardService";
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
  const step =
    [1, 2, 2.5, 5, 10].find((multiple) => multiple * magnitude >= minimumStep) *
    magnitude;
  return [step * 3, step * 2, step, 0];
}

function getDonutFill(categories, total) {
  if (!total) return undefined;

  let cumulativeCount = 0;
  const segments = categories
    .filter(({ count }) => count > 0)
    .map(({ count, color }) => {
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
        <span
          className={`overview-metric-icon overview-tone-${color}`}
          aria-hidden="true"
        >
          <Icon />
        </span>
      </Card.Body>
    </Card>
  );
}

function getFundDonutFill(categories, total) {
  if (!total) return "#edf1f5";

  let cumulative = 0;

  const segments = categories
    .filter((item) => item.amount > 0)
    .map((item) => {
      const start = (cumulative / total) * 100;
      cumulative += item.amount;
      const end = (cumulative / total) * 100;

      return `${item.color} ${start}% ${end}%`;
    });

  return segments.length ? `conic-gradient(${segments.join(", ")})` : "#edf1f5";
}

function DonationChart({ fundBreakdown }) {
  const {
    totalDonations = 0,
    totalExpenses = 0,
    availableBalance = 0,
    categories = [],
  } = fundBreakdown || {};

  const chartCategories = categories.filter((item) => Number(item.amount) > 0);

  const chartTotal = chartCategories.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

  const hasDeficit = availableBalance < 0;

  return (
    <Card
      as="section"
      aria-labelledby="overview-donation-title"
      className="overview-card h-100"
    >
      <Card.Body className="overview-chart">
        <h2 id="overview-donation-title">Donations Fund Breakdown</h2>

        <p className="overview-chart-description">
          Donations, actual expenses and available balance
        </p>

        <div className="overview-donut-layout overview-fund-donut-layout">
          <div
            className="overview-donut overview-fund-donut"
            style={{
              backgroundImage: getFundDonutFill(chartCategories, chartTotal),
            }}
            role="img"
            aria-label="Donation fund breakdown chart"
          >
            <div className="overview-donut-center">
              <span>Total Donations</span>
              <strong>{moneyFormat.format(totalDonations)}</strong>
            </div>
          </div>

          <dl className="overview-legend overview-fund-legend">
            {chartCategories.map((item) => {
              const amount = Number(item.amount || 0);
              const percentage =
                chartTotal > 0 ? (amount / chartTotal) * 100 : 0;

              return (
                <div key={item.key || item.label}>
                  <dt>
                    <span
                      className="overview-legend-dot"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    {item.label}
                  </dt>

                  <dd>
                    <strong>{moneyFormat.format(amount)}</strong>
                    <span className="overview-fund-percentage">
                      {percentage.toFixed(1)}%
                    </span>
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        {chartCategories.length === 0 && (
          <p className="text-muted small mb-0">
            No expenses or available balance to display for this period.
          </p>
        )}

        <div className="overview-fund-summary">
          <div>
            <span>Total Expenses</span>
            <strong>{moneyFormat.format(totalExpenses)}</strong>
          </div>

          <div>
            <span>Available Balance</span>
            <strong
              className={availableBalance < 0 ? "text-danger" : "text-success"}
            >
              {moneyFormat.format(availableBalance)}
            </strong>
          </div>
        </div>

        {hasDeficit && (
          <Alert variant="warning" className="mt-3 mb-0 small">
            Expenses exceed recorded donations by{" "}
            {moneyFormat.format(Math.abs(availableBalance))}.
          </Alert>
        )}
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

        <div
          className={
            donut ? "overview-donut-layout" : "overview-breakdown-layout"
          }
        >
          {donut ? (
            <div
              className="overview-donut"
              style={{ backgroundImage: getDonutFill(categories, total) }}
              aria-hidden="true"
            >
              <div className="overview-donut-center">
                <strong>{countFormat.format(total)}</strong>
                <span>Programs</span>
              </div>
            </div>
          ) : (
            <ProgressBar className="overview-breakdown-bar" aria-hidden="true">
              {categories.map(({ label, count, color }) => (
                <ProgressBar
                  key={label}
                  now={count}
                  max={total || 1}
                  variant={color}
                />
              ))}
            </ProgressBar>
          )}

          <dl className="overview-legend">
            {categories.map(({ label, count, color }) => (
              <div key={label}>
                <dt>
                  <span
                    className={`overview-legend-dot bg-${color}`}
                    aria-hidden="true"
                  />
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
    <Row className="overview-metrics-row">
      <Col className="overview-metric-first">
        <MetricCard
          label="Donations recorded"
          value={moneyFormat.format(donations.totalDonations)}
          icon={FaHandHoldingHeart}
          color="green"
        />
      </Col>

      <Col>
        <MetricCard
          label={isFiltered ? "Accounts created" : "Total members"}
          value={countFormat.format(users.totalUsers)}
          icon={FaUsers}
          color="blue"
        />
      </Col>
      <Col>
        <MetricCard
          label={isFiltered ? "Programs started" : "Total programs"}
          value={countFormat.format(programs.totalPrograms)}
          icon={FaShoppingCart}
          color="purple"
        />
      </Col>
      <Col>
        <MetricCard
          label={isFiltered ? "Beneficiaries added" : "Total beneficiaries"}
          value={countFormat.format(programs.totalBeneficiaries)}
          icon={FaHeart}
          color="amber"
        />
      </Col>
      <Col>
        <MetricCard
          label="Blood Donations"
          value={countFormat.format(programs.totalBloodDonations || 0)}
          icon={FaHandHoldingHeart}
          color="green"
        />
      </Col>
    </Row>
  );
}

function AccountRolesChart({ users, isFiltered }) {
  return (
    <BreakdownChart
      id="overview-accounts-title"
      title="Account roles"
      description={
        isFiltered
          ? "Accounts created during this period"
          : "Includes inactive roles"
      }
      categories={[
        { label: "Members", count: users.totalMembers, color: "primary" },
        { label: "Admins", count: users.totalAdmins, color: "secondary" },
      ]}
    />
  );
}

function ProgramStatusChart({ programs, isFiltered }) {
  const otherPrograms =
    programs.totalPrograms -
    programs.completedPrograms -
    programs.pendingPrograms;
  const categories = [
    { label: "Completed", count: programs.completedPrograms, color: "success" },
    { label: "Pending", count: programs.pendingPrograms, color: "primary" },
  ];
  if (otherPrograms > 0) {
    categories.push({
      label: "Other statuses",
      count: otherPrograms,
      color: "secondary",
    });
  }

  return (
    <BreakdownChart
      id="overview-programs-title"
      title="Program status"
      description={
        isFiltered
          ? "Current status of programs started in this period"
          : "Current breakdown of active programs"
      }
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
  const currentResult =
    result?.dateFrom === dateFrom && result?.dateTo === dateTo ? result : null;
  const stats = currentResult?.stats;
  const isFiltered = period !== "all";

  useEffect(() => {
    let active = true;

    getDashboardStats({
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    })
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
          <h1>Dashboard</h1>
          <p>
            Track members, donations, programs, blodd donations, expenses and
            beneficiaries by date.
          </p>
        </div>
        {DASHBOARD_USES_MOCK_DATA && (
          <Badge bg="light" text="dark" className="overview-sample">
            Sample data
          </Badge>
        )}
      </header>

      <DashboardDateFilter
        period={period}
        dateFrom={dateFrom}
        dateTo={dateTo}
        onChange={handlePeriodChange}
      />

      {currentResult?.error && (
        <Alert
          variant="danger"
          className="d-flex flex-wrap align-items-center justify-content-between gap-2"
        >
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
            <DonationChart fundBreakdown={stats.fundBreakdown} />
          </Col>
        )}
      </Row>

      {stats && (
        <Row className="g-3">
          <Col xs={12} md={6}>
            <ProgramStatusChart
              programs={stats.programs}
              isFiltered={isFiltered}
            />
          </Col>
          <Col xs={12} md={6}>
            <AccountRolesChart users={stats.users} isFiltered={isFiltered} />
          </Col>
        </Row>
      )}
    </div>
  );
}
