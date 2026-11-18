const kolkataDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const displayDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "UTC",
  day: "numeric",
  month: "short",
  year: "numeric",
});

function dateOnly(value) {
  return new Date(`${value}T00:00:00Z`);
}

export function getDashboardToday() {
  const { year, month, day } = Object.fromEntries(
    kolkataDate.formatToParts(new Date()).map(({ type, value }) => [type, value]),
  );
  return `${year}-${month}-${day}`;
}

export function isDashboardDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = dateOnly(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function getDashboardDateFilter(searchParams) {
  const period = searchParams.get("period");
  const today = getDashboardToday();
  const year = today.slice(0, 4);
  const month = today.slice(0, 7);

  switch (period) {
    case "today":
      return { period, dateFrom: today, dateTo: today };
    case "month": {
      const lastDay = new Date(Date.UTC(Number(year), Number(month.slice(5)), 0)).getUTCDate();
      return { period, dateFrom: `${month}-01`, dateTo: `${month}-${lastDay}` };
    }
    case "year":
      return { period, dateFrom: `${year}-01-01`, dateTo: `${year}-12-31` };
    case "custom": {
      const from = searchParams.get("dateFrom");
      const to = searchParams.get("dateTo");
      if ((from && !isDashboardDate(from)) || (to && !isDashboardDate(to))) break;
      const dateFrom = from || "";
      const dateTo = to || "";
      if ((dateFrom || dateTo) && (!dateFrom || !dateTo || dateFrom <= dateTo)) {
        return { period, dateFrom, dateTo };
      }
      break;
    }
  }

  return { period: "all", dateFrom: "", dateTo: "" };
}

export function describeDashboardDates(dateFrom, dateTo) {
  if (dateFrom && dateTo) {
    return displayDate.formatRange(dateOnly(dateFrom), dateOnly(dateTo));
  }
  if (dateFrom) return `From ${displayDate.format(dateOnly(dateFrom))}`;
  if (dateTo) return `Through ${displayDate.format(dateOnly(dateTo))}`;
  return "All records";
}
