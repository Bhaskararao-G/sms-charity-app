# Dashboard module

Scope: admin overview of users, manually recorded donations, allocations, programs,
and beneficiaries, with filtered totals and paginated drill-down tables. No member
dashboard. Apply [shared backend and UI requirements](COMMON.md).

## Screen and workflow

Route `/dashboard` must load a real overview rather than redirecting to Members.
Show date controls above summary cards and two detail tables: Donations and
Programs. Cards link to their corresponding module lists with matching filters.

1. Default to All time, or choose Today, This month, This year, Custom dates.
   Presets resolve to explicit dates in Asia/Kolkata; Custom permits either bound.
2. Apply the date scope to the statistics request and reset both detail tables
   to page 1. Reset returns to All time.
3. Filter/sort/page either table independently. Table-specific search/status filters
   affect only that table; they do not silently change headline cards.
4. Navigate to a record or a module list, preserving the relevant filter state.

## Required backend statistics filters

Extend existing `GET /api/dashboard/stats` with optional dateFrom/dateTo only.
No page/limit on this aggregate endpoint: cards represent full filtered sets.
Reject unknown/query-invalid parameters with the common 400 error. Tables have
their own paginated API requests; pagination does not apply to a single card.

Target request (not supported yet):

```http
GET /api/dashboard/stats?dateFrom=2026-11-01&dateTo=2026-11-30
```

Preserve existing users/donations/programs response groups. Add a filters object
echoing normalized dateFrom/dateTo (null when absent) and timezone Asia/Kolkata,
so the frontend can label the exact scope. Do not paginate records in JavaScript
to calculate headline metrics.

## Required metric definitions and filter semantics

A date scope is a **period report**, not a historical closing-balance snapshot.
Different metrics use their own business date below; labels must explain this.
With no range, calculate lifetime totals under the same status rules.

| Metric / existing response field | Target calculation and date field |
| --- | --- |
| Accounts created: users.totalUsers | All User roles/statuses; User createdAt in scope |
| Admins / member accounts created | Same scope, role admin/member respectively; includes archived accounts |
| Donations recorded: donations.totalDonations | Sum active Donation amounts; donationDate in scope; money, not count |
| Funds allocated: donations.amountUsed | Sum active Allocation allocatedAmount; allocationDate in scope; include only allocations linked to active donations |
| Net recorded movement: donations.balanceAmount | Scoped donations.totalDonations minus scoped donations.amountUsed |
| Programs started: programs.totalPrograms | Non-archived Programs with startDate in scope |
| Completed programs started | Same startDate scope, status completed |
| Pending programs started | Same startDate scope, status planned or active |
| Beneficiaries added: programs.totalBeneficiaries | Non-archived beneficiaries, including inactive, with createdAt in scope |

Net movement can be negative when period allocations draw on donations from
earlier periods; this is valid for period reporting. It is not a remaining
donation balance or actual cash/spending balance. Label the card Net recorded
movement when dates are selected. For All time, label Unallocated recorded funds,
subject to the required financial consistency checks in Donations/Programs.
Do not clamp negative numbers or describe allocations as completed expenditure.

Status is evaluated now, not historically at the chosen end date. Editing or
archiving older records can change a past period's report. Historical/audited
snapshots are outside this release. Beneficiary counts are not constrained by
the selected start-date cohort of programs; each metric uses its own date field.

## Required server-paginated detail tables

Each table follows the full query/response contract of its own module document.
Global date scope is locked into table dateFrom/dateTo; extra filters are local.

| Table | Backend request | Default / permitted local filters |
| --- | --- | --- |
| Donations | GET `/api/donations` (required new route) | Default status active, sort donationDate desc; q, donorType, member/organization, paymentMethod, amount range; independent status selection |
| Programs | GET `/api/programs/get` | Default status planned,active,completed; sort startDate desc; q, location, coordinatorId, creator, budget range; independent status selection |

Both use page=1, limit=20 initially. Maintain separate state, for example frontend
URL keys donationPage/donationLimit/donationQ and programPage/programLimit/programQ;
translate these to each endpoint's common parameter names, not to stats query keys.
Use the same namespacing for each table's remaining filter/sort state.
One table changing pages must not reset or refetch the other unnecessarily.

The current donation list route is `/api/donations/get`; migrate the dashboard
request alongside the required CRUD route changes in [Donations](DONATIONS.md).

Show filtered counts and summaries from backend metadata. A table whose local
status includes archived rows intentionally differs from active-only cards;
make its local filter scope visible. Card totals must not change when table page
size changes. Amount used is an allocation metric and need not equal donation
table totals.

## Drill-down behavior

| Card | Destination and query mapping |
| --- | --- |
| User/admin/member counts | Members module Accounts tab, User createdAt date range; role filter for the selected card |
| Donation amount | Donations list with status active and same donationDate range |
| Allocated / net movement | Explanatory metric breakdown; no unsupported global allocation endpoint or fake payment ledger |
| Programs / completed / pending | Programs list with same startDate range and status planned,active,completed / completed / planned,active respectively |
| Beneficiaries | Global beneficiary list with same createdAt range and status active,inactive |

An allocated-funds breakdown may use a program's allocation tab after the user
chooses a program. A global allocation report endpoint is not included in this
specification; do not imply it already exists.

## Backend work and acceptance criteria

Current stats ignore all query parameters, do not paginate anything, count
pending Programs with the wrong status ongoing, and sum active allocations even
when their donation is archived. The current frontend redirects to the sample
Members page. Implement the filtered aggregation definitions above, correct
pending to planned/active, and join allocations to active donations before sum.
Use indexed date/status queries and avoid fetching all documents to calculate cards.

- A date preset and equivalent custom dates produce identical results; dateTo
  includes the whole Asia/Kolkata calendar day.
- Counts/sums are computed over all matching records; table pagination never
  changes cards. Independently paging/filtering tables preserves each other's state.
- Pending counts include active Programs; accounts include archived users and
  beneficiaries include inactive, as labelled.
- Drill-downs map the same date/status definitions; account cards use the Accounts
  tab rather than the MemberDetails createdAt filter.
- Period allocation against older donations can yield a negative net movement;
  label it correctly. No payment verification or actual expense tracking is implied.
- Successful zero results show 0; failures show retry/error rather than false zero.
- Old stats response keys are preserved and query errors follow the shared contract.
