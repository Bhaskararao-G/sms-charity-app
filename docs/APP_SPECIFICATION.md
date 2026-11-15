# SMS Charity application specification

Module specifications - 15 November 2026.

This documentation defines what frontend and backend developers must implement.
The requirements are organized into four modules, each with screen behavior,
workflows, filters, pagination, API mapping, backend changes, and acceptance criteria.

## Module documents

| Module | Specification | Included work |
| --- | --- | --- |
| Members | [Members](modules/MEMBERS.md) | Member records, linked accounts, roles/status, coordinator and donor lookup support |
| Donations | [Donations](modules/DONATIONS.md) | Manual donations, receipts/PDFs, donor organizations, monetary summaries |
| Programs | [Programs](modules/PROGRAMS.md) | Programs, coordinators, activities, beneficiaries, documents, fund allocations |
| Dashboard | [Dashboard](modules/DASHBOARD.md) | Date-filtered metrics, paginated donation/program tables, drill-down navigation |

Read [Shared backend and screen requirements](modules/COMMON.md) first. It defines
query validation, date boundaries, pagination metadata, counts/summaries, sorting,
joined-record searches, selector pagination, session behavior, and shared UI states.
The [API reference](API.md) documents existing implemented API behavior.

## Confirmed product decisions

- Anyone can register publicly as an active admin without invitation or approval.
- No member dashboard or member self-service area is included in this release.
- All current backend modules are covered within the four module groups above.
- Payment recording is manual: cash, UPI, bank transfer, or cheque. No payment
  gateway, checkout, collection, or payment verification is included.
- Coordinators are assigned active Users, not a separate account role.
  Beneficiaries and organizations do not have login accounts.

## Required navigation

Public routes: login `/`, signup `/signup`, forgot password `/forgot-password`,
and reset password `/resetpassword/:token`.

Admin routes: `/dashboard`, `/dashboard/members`, `/dashboard/donations`,
`/dashboard/programs`, and `/dashboard/programs/:programId`. Accounts are part of
Members; Organizations are part of Donations; program-related records are tabs
inside Programs. A global `/dashboard/beneficiaries` list supports cross-program
beneficiary views. These are implementation targets, not all existing routes.

```mermaid
flowchart TD
    Register[Public admin registration] --> Login[Admin login]
    Login --> Dashboard[Dashboard]
    Dashboard --> Members[Members and accounts]
    Dashboard --> Donations[Donations and organizations]
    Dashboard --> Programs[Programs and related tabs]
    Members --> Donor[Select individual donor]
    Donor --> Donations
    Donations --> Receipt[Receipt and PDF]
    Donations --> Allocation[Allocate recorded funds]
    Programs --> Allocation
    Programs --> Activities[Coordinators and activities]
    Programs --> Beneficiaries[Beneficiaries and documents]
```

## Current support versus required backend work

The list handlers currently return all records with fixed sorting. Only the global
beneficiary endpoint has a basic single-status filter. General search, combined
filters, server pagination, filtered counts/summaries, and dashboard date filters
in these module documents are **required extensions**, not currently supported APIs.
The frontend must not simulate completion by filtering or paginating only a
previously fetched page or by downloading the full database.

API.md remains the current implementation reference. Proposed query/response
contracts and financial-consistency hardening in module docs must be implemented
and validated before updating API.md to describe them as available.

## Delivery order and completion

1. Implement shared query validation, pagination/count handling, and joined-filter
   patterns. Add backend tests for permissions, filters, boundaries, and counts.
2. Deliver Members and its paginated account/member selectors.
3. Deliver Donations, Organizations, and receipt flows with paginated donor lookup.
4. Deliver Programs and pagination/filtering for every related tab and selector.
5. Deliver Dashboard scoped aggregations, independently paginated tables, and links.

A module is complete only when its frontend and backend meet the module acceptance
criteria together. Loading, empty, error, and successful states must be distinct;
records persist after reload; combined filters/counts are correct beyond the first
page; links and browser history preserve query state. Financial consistency checks
must be enforced by the backend, including concurrent mutations.
