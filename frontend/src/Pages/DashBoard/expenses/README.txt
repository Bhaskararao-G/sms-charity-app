Expense Tracker + Expense Categories responsive update

Pattern:
- Follows the Blood Donations responsive structure.
- Existing desktop toolbar and STable remain as desktop-only views (md and up).
- Separate mobile components provide search, filter bottom sheets, and one-card-per-row layouts.
- Existing parent components retain state, data fetching, pagination, form validation, create/update, status confirmation, service/API calls, and navigation.
- Existing visible names and wording are preserved, including Deleted / Delete / Restore and all existing page labels.
- Add/Edit forms use fullscreen on small screens only via fullscreen="md-down"; form contents and submit handlers are unchanged.
- No backend, schema, service, or business logic changes intended.

Files:
- Replace ExpenseTracker.jsx and ExpenseTracker.css.
- Add ExpenseTrackerMobileView.jsx and ExpenseTrackerMobileView.css in the same folder.
- Replace ExpenseCategories.jsx and ExpenseCategories.css.
- Add ExpenseCategoriesMobileView.jsx and ExpenseCategoriesMobileView.css in the same folder.

Note:
Full application build and real-device/browser testing have not been run. Review the files in your project before committing.
