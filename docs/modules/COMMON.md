# Shared backend and screen requirements

These are **required implementation contracts**, not descriptions of existing
query support. Current endpoint behavior remains documented in [API.md](../API.md).
Implement the backend extensions and frontend together before declaring a module
complete. Documentation changes alone do not add filters or pagination.

## Access and common screen states

All module endpoints require an active admin with a bearer token. Public admin
registration remains enabled; no member dashboard is included. Use manual payment
records only. Login, signup, forgot/reset password, session expiry, and logout are
shared application features. Registration must recognize HTTP 201 rather than a
nonexistent `success` field. Add `/resetpassword/:token`; clear token, user, email,
and login flag on logout. An expired/invalid session returns to login; a member
account receives an access-unavailable message rather than admin content.

Every list must distinguish loading, loaded-empty, loaded-content, and failed.
Failed saves preserve inputs; repeated submissions are disabled while pending.
Errors use both `message` and `error` shapes. Confirm lifecycle actions; there is
no permanent-delete workflow. Update records only after server success.

## Required list query contract

Use the same parameters on every list endpoint specified in the module docs.

| Parameter | Contract |
| --- | --- |
| `page` | Integer >= 1; default 1 |
| `limit` | Integer 1-100; default 20; UI options 10, 20, 50, 100 |
| `q` | Optional trimmed, case-insensitive literal substring; maximum 100 characters; fields defined per module |
| `sortBy` | One field from the endpoint's explicit allowlist; default defined per module |
| `sortOrder` | `asc` or `desc`; default desc |
| `status` | Optional comma-separated set of supported statuses; omitted means all; no literal `all` value |
| Module filters | Explicitly defined in the respective module document |

Across distinct filters use AND; search fields within `q` use OR. Status lists use
OR. Blank optional values are treated as omitted. Other repeated query keys,
unknown parameters, unsupported enum/sort values, nonnumeric/invalid ranges, and
malformed ObjectIds return 400. A well-formed but unmatched filter returns an
empty result, not 404. A missing parent in a program-specific path returns 404.
Do not coerce invalid pages/limits or silently cap oversized limits.

Return a target validation error as:

```json
{
  "message": "Invalid query parameters",
  "errors": [{ "field": "page", "message": "Must be an integer greater than or equal to 1" }]
}
```

Date filters accept `YYYY-MM-DD`, using calendar boundaries in `Asia/Kolkata`.
`dateFrom` is inclusive local midnight; `dateTo` includes the entire selected day,
implemented as less than the following day's local midnight. Either bound may be
omitted. Reject invalid dates or from > to. Store/query timestamps in UTC after
conversion. Use the same interpretation in lists, dashboard cards, and links.
Existing date-form behavior must be aligned to this target before release.

Minimum/maximum numeric filters are inclusive and finite; zero is allowed on
minimum filters even where resource creation has a minimum of 1. Reject negative
values or minimum > maximum. Do not accept currency-formatted strings.

## Required list response

Preserve existing list keys and extend with `pagination`. Existing `totalMembers`,
`totalDonations`, `totalPrograms`, etc. become the **full filtered record count**,
not page length. Retain existing messages and program context where provided.

```json
{
  "message": "Members fetched successfully",
  "totalMembers": 41,
  "members": [],
  "pagination": {
    "page": 2,
    "limit": 20,
    "totalItems": 41,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPreviousPage": true
  }
}
```

This is a metadata example; `members` is elided. Real page 2 above has 20 records.
`totalPages = ceil(totalItems / limit)`. For zero results, totalPages is 0 and
both navigation flags are false. An out-of-range positive page returns 200 with
an empty array and the requested page. hasNextPage is page < totalPages;
hasPreviousPage is page > 1 AND totalPages > 0. Frontend offers a return to the
last valid page. Sorting adds `_id` as a deterministic tie-breaker in the same
direction. Offset pagination is not a snapshot: concurrent writes may shift pages.

Any monetary `summary` or totalAllocatedAmount is computed over the entire
filtered set, never only the current page. Resource status rules still apply.

## Backend implementation requirements

1. Validate and normalize queries centrally, using per-endpoint filter/sort maps.
2. Apply authorization, parent scope, joins, and **all filters before count/sort/
   skip/limit**. Use `(page - 1) * limit` offset and a database limit.
3. Filter/sort linked User, donor, receipt, and coordinator fields using aggregation
   lookups or an equivalent database query. `populate.match` after pagination is
   not sufficient: it produces missing rows and incorrect totals.
4. Count and calculate summaries using the same filter pipeline as the page,
   preferably in a single aggregation facet. Avoid per-row queries or unbounded
   in-memory filtering. Count unique resource records after one-to-many joins.
5. Escape literal search text; allowlist query fields and never forward raw query
   objects/operators into MongoDB. Omit passwords and reset-token fields.
6. Add appropriate compound indexes for common scope/status/date/sort patterns;
   inspect query plans. Unanchored substring search may need a search index at
   larger scale; it is not made efficient simply by adding ordinary indexes.
7. Add backend tests for combined/joined filters, counts, summaries, validation,
   equal-value ordering, empty/out-of-range pages, permissions, and page sizes.

## Frontend implementation requirements

Keep filter, sort, page, and limit in URL query state. Debounce search by about
300 ms and cancel/ignore obsolete responses. Reset page to 1 when filters, sort,
or limit change. Reset Filters clears filters and restores default sorting/page
size. Browser back/forward restores the same request state.

Fetch the selected page from the backend; never search or paginate only records
already downloaded. Show `Showing X-Y of N` from pagination metadata, with 0-0
for no results; offer Previous/Next, page selection, and page-size control.
After mutations refetch the active query and affected summaries. If its page
became empty, request the last valid page. An error must not appear as no records.

Large dropdowns must also use paginated server search. Keep the selected record
visible even if absent from the current options page, resolving it with an
existing detail endpoint where needed. Use the correct resource IDs from API.md.
