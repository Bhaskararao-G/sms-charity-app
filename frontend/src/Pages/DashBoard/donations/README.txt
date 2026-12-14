Donations responsive split

Replace the existing Donations.jsx and Donations.css with these versions.
Add DonationsDesktopView.jsx, DonationsMobileView.jsx, and DonationsMobileView.css in the same folder as Donations.jsx.
OrganizationSelector.jsx and OrganizationSelector.css are included unchanged.

Mobile layout refinement:
- The three donation summary/stat cards are forced into one column (one card per row).
- Donation record cards remain one per row.
- Add Donation is a full-width, larger primary action button below the page heading for easier mobile use.

Existing Delete/Deleted labels and confirmation wording are retained, as are archiveDonation/activateDonation service calls.
The desktop view component and desktop table presentation are unchanged in this refinement.

No backend/API/business logic changes were made. Full app build and device/browser testing have not been run.
