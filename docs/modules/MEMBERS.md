# Members module

Scope: member records and linked user-account administration. Admin only; no
member portal. [Shared query/pagination requirements](COMMON.md) apply throughout.
[Existing API details](../API.md) remain the source for current payloads.

## Screens and workflow

Route: `/dashboard/members`, with list, detail, create, and edit views. Include an
Accounts tab for User role/status management. List columns: member code, name,
email, phone, blood group, occupation, role, status, joined date, actions.

1. Load a server-filtered member page.
2. Create/edit a member; show validation errors without losing form values.
3. Save to the backend and refetch the active page; the result must survive reload.
4. Archive/activate the linked User or promote to admin after confirmation.
   Use User `_id`, not MemberDetails `_id`, for account actions.

| Form field | Rule |
| --- | --- |
| fullName | Required, trimmed; UI minimum 3 characters |
| email | Required valid email; normalized lowercase; unique across users |
| phoneNumber | Required, trimmed, nonblank; validate phone format |
| bloodGroup | Required; one of A+, A-, B+, B-, AB+, AB-, O+, O- |
| education, occupation | Optional strings |
| address | Optional object: village, city, district, state, pincode |

Current creation assigns role member, status active, and default password
`12345678`. Client password input is unsupported. Public signup separately creates
admins, which also have member-detail records; show their roles instead of assuming
all member-detail records are member-role accounts. No permanent-delete action.

## Required filters and pagination

Extend `GET /api/members` with the common page/limit/q/sort contract and:

| Parameter | Required backend behavior |
| --- | --- |
| q | Literal substring across memberId, linked User fullName/email, phoneNumber |
| status | Linked User status: active, archived |
| role | Exact linked User role: admin or member |
| bloodGroup | Exact standard value: A+, A-, B+, B-, AB+, AB-, O+, O- |
| city, district, state | Case-insensitive exact address match |
| education, occupation | Case-insensitive exact match |
| dateFrom, dateTo | MemberDetails createdAt range |
| createdBy | Creator User MongoDB ID |

When transmitting positive blood groups, encode `+` as `%2B`. Omitted filters
include all values/statuses. Default sort: createdAt desc. Allow `sortBy` values
createdAt, memberId, fullName, email; map fullName/email to the linked User before
pagination. Account status is never a field on MemberDetails itself.

Target request (not supported yet):

```http
GET /api/members?q=ravi&status=active&role=member&bloodGroup=O%2B&page=2&limit=20&sortBy=fullName&sortOrder=asc
```

Response retains message/totalMembers/members and adds common pagination.
totalMembers equals pagination.totalItems, the full filtered count. Return
populated User name/email/role/status and creator name/email as in the current API.
Each row retains MemberDetails `_id` and linked User `_id` for different actions.

## Accounts tab and selector support

Extend `GET /api/user` with page/limit/q/status/role/dateFrom/dateTo and sorting
createdAt, fullName, email. Here q searches User name/email and dates use User
createdAt. Default sort is createdAt desc. Retain message/totalUsers/users and
add common pagination. Backend must not rely on the User memberDetails virtual
being serialized.

The account list also powers coordinator lookup with status=active; paged
`GET /api/members?status=active` powers individual-donor selection. Do not load
all accounts or filter only the selected page in the browser.

## API actions and identifiers

| Action | Existing endpoint |
| --- | --- |
| Create / page members | POST / GET `/api/members` |
| View / edit member | GET / PUT `/api/members/:id` (MemberDetails ID) |
| Page / detail / edit accounts | GET `/api/user`, GET / PUT `/api/user/:id` (User ID) |
| Archive / activate account | PATCH `/api/user/:id/archive`, `/api/user/:id/activate` |
| Promote | PATCH `/api/user/:id/make-admin` |

Member address updates merge supplied keys. The present UI's houseNumber,
street, country, and pinCode do not match the backend address; use documented
keys, including pincode. User and member edits currently use separate writes;
validate the entire request before updating, and require atomic linked updates
as backend hardening to avoid partial saves.

## Backend work and acceptance criteria

Current member/user lists return every record and ignore these filters. Implement
linked-User search, status, role and sorting before pagination, filtered counts,
query validation, and bounded selector requests.

Member creation must require phoneNumber and bloodGroup in both frontend and
backend validation. Return 400 with field errors for missing/blank values,
invalid phone format, or unsupported blood group before writing records.
Partial updates may omit these fields to preserve existing values, but must not
clear them; validate any supplied values. Existing incomplete member records
must have both fields completed when saved through the member edit form.
This requirement applies to member management; public admin signup remains the
separate flow described above.

- A match on a later database page appears when searching from page 1; results
  include every match, not only matches from the previously loaded page.
- Combining role, account status, blood group, date, and text returns their
  intersection with correct counts and stable ordering.
- Page size 20 returns at most 20 rows; count reflects the full match set.
- Duplicate email errors preserve input; successful changes persist after reload.
- Member forms cannot submit without a valid phoneNumber and bloodGroup; direct
  API creation requests missing either field return 400, and updates cannot clear
  either field. Validation failures preserve form inputs and do not partially save.
- Archiving removes the account from active-only filters and blocks protected
  access without deleting history; promotion updates the role filter result.
- Reset filters and browser navigation restore correct server query state.
