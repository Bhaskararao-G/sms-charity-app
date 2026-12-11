# Blood Donations — Responsive integration changelog

## Files included

1. `BloodDonations.jsx` — complete integrated page.
2. `BloodDonations.css` — existing desktop styles retained with responsive wrapper rules.
3. `BloodDonationsMobileView.jsx` — mobile search, bottom filter sheet, donation cards and action triggers.
4. `BloodDonationsMobileView.css` — mobile layout and card styling.

## Changes made

### Responsive layout
- Desktop toolbar and `STable` remain visible from Bootstrap `md` breakpoint (768px) upward.
- Mobile toolbar and donation cards are shown below 768px.
- Desktop table is contained in an overflow-x auto wrapper; its 1100px minimum width does not force the whole page to overflow.

### Mobile card content
- Beneficiary name and status.
- Donor count and first donor name.
- `+N more` opens the existing all-donors modal.
- All donor blood groups.
- Units, donation date and hospital.
- Edit and Archive/Restore actions.

### Search and filters
- Mobile search uses the same `searchTerm` state as desktop.
- Mobile filter sheet uses the same `filters` state and filter handler.
- Clear filters resets both blood group and status.
- Search/filter changes reset pagination to page 1.

### Existing behavior retained
- Existing service functions and API request parameters.
- Member dropdown fetch.
- Form fields and validation.
- Create and update requests.
- Optional units payload behavior.
- Existing confirmation modal for archive and restore.
- Existing pagination and statistics.
- Existing donor details modal.

### Terminology
- Archived records are labelled `Archived` instead of `Deleted`.
- The confirmation action now says `Archive`; the backend service remains `archiveBloodDonation`.
- Restore wording is consistent between desktop, mobile and toast messages.

### Loading and modal behavior
- Added a loading state to the donations request.
- Initial loading feedback is displayed on desktop and mobile.
- Add/Edit modal and All Donors modal use `fullscreen="md-down"` and `scrollable` for narrow screens.

## Not changed
- Backend routes, schemas, service implementations and database behavior.
- `STable`, `SButton`, `UserSelector`, `StatsCards`, `TablePagination`, and `ConfirmationModal` shared component internals.
- No permanent-delete API was added.

## Verification status

The files were generated from the source code pasted in the conversation. No project build, lint, API integration test, or real-device browser test was run because the complete project and shared component implementations were not supplied in this task.

Recommended viewport checks: 360px, 390px, 767px, 768px, 1024px and 1280px.
