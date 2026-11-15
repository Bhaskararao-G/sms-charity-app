# Programs module

Scope: program setup plus coordinators, activities, beneficiaries, documents,
and donation allocations. Admin only. Apply [shared backend requirements](COMMON.md)
to the main list and **every tab list**, not just the program index.
[API.md](../API.md) describes existing payloads and lifecycle errors.

## Screens and workflow

Routes: `/dashboard/programs` and `/dashboard/programs/:programId`.
Main columns: program code/name, location, dates, budget, allocated amount,
remaining budget, status, creator, actions. Detail tabs: Overview, Coordinators,
Activities, Beneficiaries, Documents, Allocations. Keep separate filter/page state
per tab in URL state; changing program resets tab pages and filters.

1. Create a program with name, description, location, valid start/end dates and
   nonnegative budget; objectives are an optional string list. End >= start.
2. Server generates program code and starts planned with zero allocated amount.
3. Assign an active User as coordinator; active assignment is needed for activities.
4. Add activities, beneficiaries, and program/activity documents.
5. Allocate available donations within donation balance and program budget.
6. Update progress/status and review refreshed totals. Completion is manual.

Program statuses: planned, active, completed, archived. Activity statuses differ:
planned, ongoing, completed, cancelled, archived. Do not use ongoing for Programs.
Program budgets cannot fall below allocated total. Restore sets planned.

## Required program filters and pagination

Extend `GET /api/programs/get` with common parameters and:

| Parameter | Required backend behavior |
| --- | --- |
| q | Literal substring across programId, programName, description, location |
| status | planned, active, completed, archived; comma-separated selections |
| location | Case-insensitive exact match |
| dateFrom, dateTo | startDate range, not createdAt or overlap |
| minBudget, maxBudget | Inclusive budget range |
| createdBy | Creator User MongoDB ID |
| coordinatorId | User MongoDB ID with an active assignment to this program |

Omission includes all statuses. Sort allowlist: createdAt (default desc),
programName, programId, startDate, endDate, budget, allocatedAmount.
The coordinator filter is an existence match; it must not duplicate programs.

Target request (not supported yet):

```http
GET /api/programs/get?q=education&status=planned,active&minBudget=10000&page=1&limit=20&sortBy=startDate&sortOrder=asc
```

Retain totalPrograms/programs; add pagination and
`summary: { totalBudget, totalAllocatedAmount, remainingBudget }` across all
filtered programs. remainingBudget = totalBudget - totalAllocatedAmount; show
actual server results rather than clamping negative inconsistencies to zero.

## Tab fields, workflows, and API mapping

All paths below are existing routes. Required filtering/pagination is an extension.
Program path values and body programId use business codes such as SMSPRO001.

| Tab | Entry/edit fields and behavior | Existing list and mutations |
| --- | --- | --- |
| Overview | Name, description, objectives, start/end, location, budget, status; creator/code read-only | GET `/api/programs/get/:programId`; POST `/api/programs/create`; PUT `/api/programs/update/:programId`; PATCH `/api/programs/archive/:programId`, `/api/programs/restore/:programId` |
| Coordinators | Choose active User; replace coordinator; active/inactive assignment | GET `/api/program-coordinators/:programId`; POST `/api/program-coordinators/assign`; PUT `/api/program-coordinators/update/:assignmentId`; PATCH `/api/program-coordinators/status/:assignmentId` |
| Activities | Required name, description, assigned coordinator, date, location; edit workflow status | GET `/api/program-activities/:programId`; POST `/api/program-activities/create`; PUT `/api/program-activities/update/:activityId`; PATCH archive/restore paths in API.md |
| Beneficiaries | Required name; optional age >=1, gender male/female/other, phone, email, address string, education, occupation, assistance details | GET `/api/program-beneficiaries/:programId`; POST `/api/program-beneficiaries/create`; PUT `/api/program-beneficiaries/update/:beneficiaryId`; PATCH archive/restore/activate/deactivate paths in API.md |
| Documents | Required title/file; optional description/activity; edit metadata only | GET `/api/program-documents/:programId`; POST `/api/program-documents/upload`; PUT `/api/program-documents/update/:documentId`; PATCH archive/restore paths in API.md |
| Allocations | Required donation and amount >=1; optional purpose, notes, date; edit cannot change donation/program | GET `/api/donation-allocations/program/:programId`; POST `/api/donation-allocations/create`; PUT `/api/donation-allocations/update/:allocationId`; PATCH archive/restore paths in API.md |

Each tab supports detail views through its existing `/details/:id` route in
API.md. Assignment/activity/document IDs are MongoDB IDs; beneficiary/allocation
paths take codes SMSBEN001/SMSALC001. Coordinator input is User ID; donation input
is Donation MongoDB ID. Never substitute display codes for those references.

## Required tab filters, sorting, and counts

Common q/page/limit/sort/status applies to each row below. dateFrom/dateTo uses
the stated field; date and numeric semantics follow COMMON.md.

| List | q searches | Additional filters | sortBy allowlist (default first, desc) | Count / array keys |
| --- | --- | --- | --- | --- |
| Coordinators | User fullName/email | status active/inactive; coordinatorId; assignedBy; dateFrom/dateTo on assignedAt | assignedAt, fullName | totalCoordinators / coordinators |
| Activities | activityName, description, location, coordinator fullName | status planned/ongoing/completed/cancelled/archived; coordinatorId; location exact; dateFrom/dateTo on activityDate | activityDate, createdAt, activityName | totalActivities / activities |
| Beneficiaries | beneficiaryId, fullName, phone, email | status active/inactive/archived; gender; minAge/maxAge >=0; dateFrom/dateTo on createdAt | createdAt, fullName, age, beneficiaryId | totalBeneficiaries / beneficiaries |
| Documents | title, description, fileName | status active/archived; fileType image/video/document; activityId; uploadedBy; dateFrom/dateTo on createdAt | createdAt, title, fileSize | totalDocuments / documents |
| Allocations | allocationId, purpose, notes | status active/archived; donationId; allocatedBy; minAmount/maxAmount on allocatedAmount; dateFrom/dateTo on allocationDate | createdAt, allocationDate, allocatedAmount, allocationId | totalAllocations / allocations |

ID filters use MongoDB IDs except parent program code. Name sorting requires a
User lookup before paging. Exact location matching is case-insensitive. Optional
age sorting places missing ages last. Parent scope is always combined with filters.
Preserve existing programId/programName context and add pagination. For allocations,
`totalAllocatedAmount` sums **active records within the full filtered set**; an
archived-only selection yields zero, even when archived rows have amounts.
Tab monetary totals are filtered totals, distinct from the overview's overall
program allocatedAmount.

Extend the global `GET /api/program-beneficiaries/get` with the same beneficiary
query contract plus optional programId (code). Its current single-status filter
must expand to support the common multi-status syntax. It also supports the
proposed global `/dashboard/beneficiaries` view.

Coordinator selectors use paged active Users; activity choices use paged program
activities; donation choices use paged active Donations. Retain selected values
when they fall outside the fetched options page. Do not fetch all records to
populate these controls.

## Lifecycle and allocation rules

- A duplicate active coordinator pair is a conflict. Assigning an existing inactive
  pair reactivates it with 200; a new assignment returns 201. Both are success.
- Restoring an activity requires an available program, active coordinator and
  assignment. Archive remembers former status; restore returns former/planned.
- Archived beneficiaries must be restored before edits/activation/deactivation;
  restore sets active. Beneficiaries do not get login accounts.
- Upload one file named file as multipart: JPEG/PNG, MP4, PDF, DOC/DOCX, <=50 MiB.
  Selected activity must belong to program. Metadata edit does not replace file.
  fileUrl resolves against backend origin; files remain public after archive.
- Allocation requires active donation and non-archived program. Validate both
  remaining donation balance and program budget on server. Update excludes its
  own prior amount from balance checks. Archive releases funds; restore rechecks.
- Program archival does not automatically archive dependent records. Summary
  archive/restore responses require refetching lists/detail/totals.

Example: donation has INR 4,000 available and program INR 2,000 remaining budget;
the maximum new allocation is INR 2,000. UI estimates are advisory; the server
must recheck at mutation time, including concurrent requests.

## Backend work and acceptance criteria

All these lists currently return unbounded records; only global beneficiaries
has a basic status filter. Add all queries above, filtered counts/summaries,
paginated selector support, safe joins, validation, and deterministic ordering.
Required hardening: perform allocation/balance updates atomically and reject
allocation changes under archived programs consistently. These checks are not
fully enforced by the present controllers; coordinate with Donations hardening.

- Filters apply to the entire program/tab dataset before pagination; a tab cannot
  leak records from a different program, even with matching IDs/text.
- Every tab paginates independently; filter changes reset only that tab's page.
- Program summary stays constant across pages for an unchanged filter set.
- Coordinator/date searches use joined users and correct date fields. Invalid
  tab status or mismatched filter types return 400, not an unfiltered result.
- Allocation limits survive concurrent requests; over-allocation/restore errors
  expose remaining amount/budget when available; mutation refreshes affected views.
- Program status transitions never send ongoing; archived parent/child behavior
  is explained accurately without claiming automatic cascades.
