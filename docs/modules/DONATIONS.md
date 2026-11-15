# Donations module

Scope: donor organizations, manual donation records, receipts and PDF downloads.
Program allocation is specified in [Programs](PROGRAMS.md). Admin only.
Apply [shared server filtering/pagination](COMMON.md); see [current APIs](../API.md).

## Screens and workflow

Route: `/dashboard/donations`, with donation list, entry/edit form, receipt view,
and an Organizations tab. Columns: receipt number, donor type/name, amount in INR,
payment method, donation date, status, actions.

1. Select individual or organization donor type.
2. Search a server-paginated donor selector; choose MemberDetails `_id` for an
   individual or Organization `_id` for an organization. Individual's user must
   be active. Organization API currently checks existence, not archive status.
3. Record funds already received. Require amount >= 1 and payment method cash,
   upi, bank_transfer, or cheque. Date defaults to now and can be entered.
4. Submit once; on 201 show returned receipt number and refetch records/totals.
5. View receipt or download the authenticated PDF. A receipt is a manual record,
   not proof that an online payment processor confirmed a transaction.

Purpose is currently fixed to General; no editable purpose or payment gateway.
Edit only amount/method/date, not donor identity. Preserve the receipt identity.
Confirm archive/activation; do not offer permanent deletion.

## Required donation route changes

Replace action words in donation CRUD URLs with resource-based routes. The HTTP
method describes the action. This is required backend work, not an implemented
change.

| Action | Current endpoint | Required endpoint |
| --- | --- | --- |
| List/filter/page | GET `/api/donations/get` | GET `/api/donations` |
| Create | POST `/api/donations/create` | POST `/api/donations` |
| View donation | Not implemented | GET `/api/donations/:id` |
| Update supplied fields | PUT `/api/donations/update/:id` | PATCH `/api/donations/:id` |

The new detail endpoint returns 200 with `{ donation, receipt }`, using populated
donor details as in the donation list; receipt is null if absent. Invalid MongoDB
ID returns 400; missing donation returns 404. PATCH retains the current editable
fields (amount, paymentMethod, donationDate) and response shape. Creation continues
to return 201 with message/donation/receipt.

Update backend routes, frontend services, dashboard table requests, documentation,
and API tests together. Preserve static receipt/lifecycle route matching when
adding `/:id`. Keep current URLs as temporary aliases during migration, document
their deprecation, and remove them only after callers have migrated. Do not treat
the new URLs as available until implemented. Receipt, lifecycle, and organization
route changes are outside this CRUD rename.

## Required filters and pagination

Implement `GET /api/donations` using common parameters plus:

| Parameter | Required backend behavior |
| --- | --- |
| q | Literal substring across receiptNumber, individual User name/email, memberId, organization name |
| status | Donation status: active, archived |
| donorType | Exact individual or organization |
| member | MemberDetails MongoDB ID; incompatible with donorType=organization or organization filter |
| organization | Organization MongoDB ID; incompatible with donorType=individual or member filter |
| paymentMethod | Exact cash, upi, bank_transfer, cheque |
| dateFrom, dateTo | donationDate range |
| minAmount, maxAmount | Inclusive donation amount range |

Reject conflicting donor filters with 400. A member filter alone implies an
individual donor; organization alone implies organization. Omission includes
all donation statuses. Default sort: donationDate desc. Sort allowlist:
donationDate, createdAt, amount, receiptNumber, donorName. donorName maps to linked
User fullName or organization name; receiptNumber requires receipt lookup.
Sort missing donor/receipt values last in both directions, then use `_id` ties.

Target request (not supported yet):

```http
GET /api/donations?status=active&paymentMethod=upi&dateFrom=2026-11-01&dateTo=2026-11-30&minAmount=1000&page=1&limit=20&sortBy=donationDate&sortOrder=desc
```

Retain totalDonations/donations with populated donor data and nullable
receiptNumber. Add pagination and `summary.totalAmount`, the sum across **all
filtered donations**, including whichever statuses were selected. totalDonations
is a record count; summary.totalAmount is money. Label the total with its current
filter scope and never sum only the visible page.

## Organizations tab and donor lookup

Required name field, trimmed and unique using current backend behavior. Show
name/status and create/edit/archive/activate actions. Extend
`GET /api/organizations/get` with page/limit/q/status/dateFrom/dateTo;
q searches name, dates use createdAt, and sorting allows createdAt/name.
Return totalOrganizations/organizations plus pagination. Default sort createdAt
desc. Duplicate/archived-name errors must remain visible after form submission.

Use the Members module's paginated active-member list and this paginated
organization list for typeahead selectors. Keep selected archived historical
donors visible when viewing an existing donation.

## Current API actions (before route migration)

| Action | Existing endpoint |
| --- | --- |
| Create / edit | POST `/api/donations/create`, PUT `/api/donations/update/:id` |
| Archive / activate | PATCH `/api/donations/archive/:id`, `/api/donations/activate/:id` |
| Receipt JSON | GET `/api/donations/receipt/:receiptNumber` |
| Receipt PDF | GET `/api/donations/receipt/:receiptNumber/download` |
| Organizations | POST `/api/organizations/create`, GET `/api/organizations/get/:id`, PUT `/api/organizations/update/:id` |
| Organization lifecycle | PATCH `/api/organizations/archive/:id`, `/api/organizations/activate/:id` |

Donation and organization paths use MongoDB IDs; receipt paths use receipt codes.
PDF success is application/pdf; errors remain JSON. Send the bearer header and
consume success as binary. Cross-origin Content-Disposition is not currently
exposed; derive a download name from the requested receipt code if necessary.

## Backend work and acceptance criteria

Current donation/organization lists are unpaginated and unfiltered. Add validated
queries, receipt/donor joins before filtering and paging, full-set amount summaries,
and stable sorting. Donation+receipt creation already requires MongoDB transactions.

Current edits/archive do not reconcile active allocations. Required backend
hardening: reject amount reduction below active allocated total and reject
archiving a donation that still has active allocations (400 with a descriptive
message). Admin archives active allocations before archiving the donation.
Reallocation requires creating allocations against another active donation;
the existing allocation update cannot change its donation. Do not silently cascade.
Coordinate these checks atomically with allocation mutations; they are not
currently implemented.

- Receipt or donor search finds matches across the entire database; one donation
  appears once even when joined data is present.
- Resource-based GET/POST/PATCH donation routes work as specified; frontend calls
  and tests use the new routes, and temporary legacy aliases preserve behavior.
- Donation detail validates its ID, returns populated donor data with its receipt,
  and distinguishes an invalid ID (400) from a missing donation (404).
- Combined date/type/status/payment/amount filters produce correct counts and
  summary.totalAmount, unchanged when navigating pages.
- Unknown donors yield empty filtered lists; malformed IDs and conflicting filters
  return 400. PDF download and JSON errors remain distinct.
- Successful manual creation persists with one receipt; failed requests create
  no UI-only donation. Retrying after an uncertain network result requires checking
  for an existing record; no idempotency-key support is currently implemented.
- Organization pagination works independently and large donor selectors remain
  bounded. No online payment collection is introduced.
