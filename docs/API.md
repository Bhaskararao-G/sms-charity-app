# SMS Charity API: frontend integration guide

Updated against backend source on **13 November 2026**. Examples use fictional
values. This guide describes the current implementation.

For required module features and proposed server filtering/pagination extensions,
see the [module specifications](APP_SPECIFICATION.md). Those extensions are not
implemented by this documentation change; the routes below describe current behavior.

## Connection and setup

| Setting | Current behavior |
| --- | --- |
| Local API origin | `http://localhost:5000`, overridden with backend `PORT` |
| Base path | `/api`; no version segment |
| JSON requests | `Content-Type: application/json` for JSON POST/PUT bodies |
| Exceptions | Document upload uses multipart form data; receipt download returns PDF |
| JSON body limit | `100kb` |
| Authentication | Health/auth endpoints are public; management/dashboard endpoints require an active admin |
| Session | JWT bearer token; no session cookie or refresh token is issued |

### Backend configuration

Install and run from `backend/` using `npm install` and `npm run dev` (or
`npm.cmd` if PowerShell blocks `npm.ps1`). Commands load `backend/.env` if present.
Startup awaits MongoDB. Copy `backend/.env.example` to `backend/.env` for local
development or set the corresponding variables in the backend host's environment settings.

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/sms-charity
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:5173
EMAIL_USER=your-sender@gmail.com
EMAIL_PASS=your-smtp-credential
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

| Variable | Purpose |
| --- | --- |
| `PORT` | Optional; defaults to 5000; integer between 1 and 65535 |
| `MONGODB_URI` | Database connection; donation creation uses transactions and requires a transaction-capable deployment such as a MongoDB replica set |
| `JWT_SECRET` | Signs and verifies JWTs |
| `JWT_EXPIRES_IN` | Optional lifetime; defaults to `1d` |
| `FRONTEND_URL` | Frontend origin for CORS and password reset links. Omit the trailing slash. |
| `EMAIL_USER`, `EMAIL_PASS` | Password-reset mail credentials |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Backend Cloudinary media management credentials |

Keep secrets on the backend. SMTP is fixed to `smtp.gmail.com`, port 587,
`secure: false`. Uploads write to `src/uploads/program-documents` relative to
the working directory; run the server from `backend/`.

### Browser access and CORS

Express allows the origin in `FRONTEND_URL` and defaults to `http://localhost:5173`
when it is unset. It allows methods GET, POST, PUT,
PATCH, DELETE, OPTIONS, and headers `Content-Type`, `Authorization`.
CORS credentials are enabled; authentication still uses the bearer header.
Copy `frontend/.env.example` to `frontend/.env` to set `VITE_API_ORIGIN`.
Use the backend origin without `/api`, such as `http://localhost:5000` or your
Render service URL. The frontend appends `/api` to API requests. Restart the
Vite development server or rebuild the deployed frontend after changing these settings.
`VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` configure direct
member photo uploads. All `VITE_` values are public in the browser bundle.

`/uploads` serves public files before CORS middleware; successful file responses
do not receive that middleware's CORS headers, affecting cross-origin fetches.

## Authentication and data conventions

Every management/dashboard request requires:

```http
Authorization: Bearer <token-from-login>
```

The prefix must be `Bearer ` with that capitalization. Middleware verifies JWT,
loads the user, rejects archived accounts, and requires `role: "admin"`.
An active member can log in but cannot use these admin APIs.

| Status | Exact middleware `message` |
| --- | --- |
| 401 | `Not authorized. Please login.` (missing/incorrect prefix) |
| 401 | `Invalid or expired token.` (verification or middleware lookup failure) |
| 401 | `User not found.` (token's user no longer exists) |
| 403 | `Your account is archived.` |
| 403 | `Access denied. Admin only.` |

There is no logout, refresh-token, or current-user endpoint. Client logout and
password reset do not revoke existing JWTs. Role/status checks use the current
database user for every protected request.

### IDs and response conventions

| Identifier | Where to use it |
| --- | --- |
| User MongoDB `_id` | `/api/user/:id`, `coordinatorId` |
| MemberDetails MongoDB `_id` | `/api/members/:id`, individual donation's `member` |
| Organization MongoDB `_id` | Organization `:id`, donation's `organization` |
| Donation MongoDB `_id` | Donation `:id`, allocation's `donationId` |
| Program code, e.g. `SMSPRO001` | Every `:programId` path and body field `programId` |
| Assignment MongoDB `_id` | `:assignmentId` |
| Activity MongoDB `_id` | `:activityId`, document's `activityId` |
| Document MongoDB `_id` | `:documentId` |
| Beneficiary code, e.g. `SMSBEN001` | Every `:beneficiaryId` path |
| Allocation code, e.g. `SMSALC001` | Every `:allocationId` path |
| Receipt code, e.g. `SMSREC001` | Every `:receiptNumber` path |
| Member code, e.g. `SMS26001` | Display/reference identifier, not a member URL or donation input |

Member codes use `SMS` + two-digit server year + sequence padded to at least
three digits. Other codes use their prefixes above plus a sequence padded to
at least three digits. Use codes returned by the backend.

Auth responses expose `user.id`; management documents expose `_id`. Dates are
serialized as ISO strings; send ISO date/date-time strings. Send JSON numbers
for money. Donation/allocation schemas require at least 1, even where the
controller only checks greater than zero.

There is no common `data` envelope. Models can include `createdAt`, `updatedAt`,
and `__v`. References may be raw ID strings or populated objects depending on
the operation; populated objects include `_id` and selected fields. Missing
related records may appear as `null`; optional fields may be omitted.

Lists have no pagination/search parameters and include archived records unless
stated otherwise. Most sort by `createdAt` descending; coordinator lists sort
by `assignedAt`, activities by `activityDate`, both descending. PUT updates
supplied supported fields rather than replacing the entire resource.

## Public endpoints

| Method | Full path | Success response keys |
| --- | --- | --- |
| GET | `/api/health` | 200: `status`, `service` |
| POST | `/api/auth/register` | 201: `message`, `user`, `memberDetails` |
| POST | `/api/auth/login` | 200: `message`, `token`, `user` |
| POST | `/api/auth/forgotpassword` | 200: `message` |
| POST | `/api/auth/resetpassword` | 200: `message` |

### Health

GET `/api/health` takes no body and returns:

```json
{ "status": "ok", "service": "sms-charity-api" }
```

It checks process availability, not live database or email health.

### Register an admin

POST `/api/auth/register` is public and currently creates an **active admin**
and separate MemberDetails record. A client-supplied role is ignored.
Required strings: `fullName`, `email`, `password` (at least 8 characters).
Name is trimmed; email is lowercased/trimmed. Type/email-syntax validation is
incomplete. `confirmPassword` stays on the frontend.

```json
{
  "fullName": "Asha Kumar",
  "email": "asha@example.com",
  "password": "ExamplePassword123!"
}
```

201 response:

```json
{
  "message": "Admin registration successful",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "fullName": "Asha Kumar",
    "email": "asha@example.com",
    "role": "admin",
    "status": "active"
  },
  "memberDetails": {
    "id": "507f1f77bcf86cd799439012",
    "memberId": "SMS26001"
  }
}
```

No JWT is returned; log in separately. The backend attempts to delete the new
User if MemberDetails creation fails.

| Status | Exact `message` |
| --- | --- |
| 400 | `Please provide full name, email and password` |
| 400 | `Password must be at least 8 characters long` |
| 409 | `Email already registered` |
| 409 | `Duplicate email or member ID` |
| 500 | `Registration failed` (also includes `error`) |

### Login

POST `/api/auth/login` requires:

```json
{ "email": "asha@example.com", "password": "ExamplePassword123!" }
```

200 response (placeholder token):

```json
{
  "message": "Login successful",
  "token": "<signed-jwt>",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "memberId": "SMS26001",
    "fullName": "Asha Kumar",
    "email": "asha@example.com",
    "role": "admin",
    "status": "active"
  }
}
```

`memberId` is null if no MemberDetails record exists. JWT includes `userId`
and generated timing claims; default expiry is one day.

| Status | Exact `message` |
| --- | --- |
| 400 | `Please provide email and password` |
| 401 | `Invalid email or password` |
| 403 | `Your account is archived. Please contact Admin.` |
| 500 | `Login failed` |

### Forgot password

POST `/api/auth/forgotpassword`:

```json
{ "email": "asha@example.com" }
```

| Status | Exact `message` |
| --- | --- |
| 200, mail sent | `Reset link will be sent to your email` |
| 200, unknown email | `Email is not registered. Please check and try again` |
| 400 | `Please provide your email` |
| 500 | `Unable to process password reset request` |

Responses contain only `message`. HTTP 200 alone does not mean mail was sent;
these messages reveal whether an account exists. The email link is
`{FRONTEND_URL}/resetpassword/{token}`. The raw 64-character hexadecimal token
is delivered only by email; its hash is stored with a 15-minute expiry.
Another request replaces the prior token before mail is sent, even if mail fails.

### Reset password

POST `/api/auth/resetpassword`:

```json
{
  "token": "<raw-token-from-email-link>",
  "newPassword": "NewExamplePassword123!"
}
```

Both fields are required strings; password must have at least 8 characters.
Send raw token in JSON, not in the API path; do not hash it in the browser.

| Status | Exact `message` |
| --- | --- |
| 200 | `Password reset successful. Please login with your new password.` |
| 400 | `Please provide token and new password` |
| 400 | `Password must be at least 8 characters long` |
| 400 | `Invalid or expired token` |
| 500 | `Password reset failed` |

Success clears the reset token/expiry and returns no JWT. Log in separately.
`/forgot-password` and `/reset-password` under `/api/auth` are not implemented.

## Users (admin only)

Base path `/api/user` is singular. `:id` is a User MongoDB `_id`.

| Method | Full path | Body | 200 response keys |
| --- | --- | --- | --- |
| GET | `/api/user` | None | `message`, `totalUsers`, `users` |
| GET | `/api/user/:id` | None | `message`, `user` |
| PUT | `/api/user/:id` | At least one of `fullName`, `email` | `message`, `user` |
| PATCH | `/api/user/:id/archive` | None | `message`, `user` |
| PATCH | `/api/user/:id/activate` | None | `message`, `user` |
| PATCH | `/api/user/:id/make-admin` | None | `message`, `user` |

Update accepts only name/email, trims both, and lowercases email. It cannot
change password, role, or status. Archive/activate set status; make-admin sets
role admin. Repeating those actions is not explicitly rejected.

User documents contain `_id`, `fullName`, `email`, `role`, `status`, timestamps;
password/reset fields are excluded. GET queries populate a `memberDetails`
virtual in Mongoose, but the User schema does not enable virtual JSON output.
Do not depend on `user.memberDetails` being serialized; use `/api/members`.

| Condition | Status / exact message |
| --- | --- |
| Missing user | 404 `User not found` |
| No supported update fields | 400 `Please provide valid fields to update` |
| Duplicate update email | 409 `Email already registered` |

Success messages respectively: `Users fetched successfully`,
`User fetched successfully`, `User updated successfully`,
`User archived successfully`, `User activated successfully`,
`User promoted to Admin successfully`.

## Members (admin only)

`:id` is a MemberDetails MongoDB `_id`, not User `_id` or member code.

| Method | Full path | Body | Success response keys |
| --- | --- | --- | --- |
| POST | `/api/members` | Creation fields below | 201: `message`, `user`, `memberDetails`, `defaultPassword` |
| GET | `/api/members` | None | 200: `message`, `totalMembers`, `members` |
| GET | `/api/members/:id` | None | 200: `message`, `member` |
| PUT | `/api/members/:id` | Any supported fields below | 200: `message`, `member` |

Required on creation: `fullName`, `email`. Optional: `phoneNumber`, `bloodGroup`,
`education`, `occupation`, `address` object. Updates accept the same fields;
address updates merge supplied keys (`village`, `city`, `district`, `state`,
`pincode`). Name/email updates modify the linked User.

```json
{
  "fullName": "Ravi Kumar",
  "email": "ravi@example.com",
  "phoneNumber": "9000000000",
  "bloodGroup": "O+",
  "education": "Graduate",
  "occupation": "Teacher",
  "address": {
    "village": "Example Village",
    "city": "Hyderabad",
    "district": "Hyderabad",
    "state": "Telangana",
    "pincode": "500001"
  }
}
```

Creation makes an active member User and MemberDetails record, returning
`defaultPassword: "12345678"`; a supplied password is ignored. Creation's `user`
has `id`, `fullName`, `email`, `role`, `status`. Its `memberDetails.user` and
`createdBy` are raw IDs. Reads/updates return MemberDetails with `user` populated
as `{ _id, fullName, email, role, status }` and `createdBy` as
`{ _id, fullName, email }`. Address keys default to empty strings. The list also
includes MemberDetails created for admin registrations.

| Condition | Status / exact message |
| --- | --- |
| Missing creation fields | 400 `Please provide fullName and email` |
| Invalid update address type | 400 `Address must be an object` |
| Duplicate email | 409 `Email already registered` |
| Duplicate creation key | 409 `Email or Member ID already exists` |
| Missing member | 404 `Member not found` |

Success messages: `Member created successfully`, `Members fetched successfully`,
`Member details fetched successfully`, `Member details updated successfully`.
User/member updates are separate writes: address validation can fail after
linked user changes have already been saved.

## Organizations (admin only)

Fields: `_id`, `name`, `status` (`active`, `archived`), timestamps.
Create/update body: `{ "name": "Example Foundation" }` (required nonblank string).

| Method | Full path | Success response keys |
| --- | --- | --- |
| POST | `/api/organizations/create` | 201: `message`, `organization` |
| GET | `/api/organizations/get` | 200: `totalOrganizations`, `organizations` |
| GET | `/api/organizations/get/:id` | 200: `organization` |
| PUT | `/api/organizations/update/:id` | 200: `message`, `organization` |
| PATCH | `/api/organizations/archive/:id` | 200: `message`, `organization` |
| PATCH | `/api/organizations/activate/:id` | 200: `message`, `organization` |

`:id` is a MongoDB `_id`; PATCH takes no body. Names are trimmed;
duplicate lookup is exact and case-sensitive. Creation defaults to active.

| Condition | Status / exact message |
| --- | --- |
| Missing/blank name | 400 `Organization name is required` |
| Duplicate create | 400 `Organization already exists` |
| Duplicate update | 400 `Another organization with this name already exists` |
| Invalid update/archive/activate ID | 400 `Invalid organization ID` |
| Missing organization | 404 `Organization not found` |
| Repeated action | 400 `Organization is already archived` / `Organization is already active` |

Success mutation messages use `Organization created/updated/archived/activated successfully`
with the applicable verb. GET-by-ID does not validate ID syntax and may return 500.

## Donations and receipts (admin only)

| Method | Full path | Body | Success response keys |
| --- | --- | --- | --- |
| POST | `/api/donations/create` | Creation fields below | 201: `message`, `donation`, `receipt` |
| GET | `/api/donations/get` | None | 200: `totalDonations`, `donations` |
| PUT | `/api/donations/update/:id` | `amount`, `paymentMethod`, and/or `donationDate` | 200: `message`, `donation`, `receipt` |
| PATCH | `/api/donations/archive/:id` | None | 200: `message`, `donation` |
| PATCH | `/api/donations/activate/:id` | None | 200: `message`, `donation` |
| GET | `/api/donations/receipt/:receiptNumber` | None | 200: `message`, `receipt` |
| GET | `/api/donations/receipt/:receiptNumber/download` | None | 200: PDF binary |

`:id` is a donation MongoDB `_id`; receipt routes use the generated receipt code.

### Create or update a donation

| Creation field | Type | Requirement |
| --- | --- | --- |
| `donorType` | string | Required: `individual` or `organization` |
| `member` | string | Required for individual: **MemberDetails `_id`**, not User ID/member code; linked user must be active |
| `organization` | string | Required for organization: existing Organization `_id` |
| `amount` | number | Required; schema minimum 1 |
| `paymentMethod` | string | Required: `cash`, `upi`, `bank_transfer`, `cheque` |
| `donationDate` | ISO date string | Optional; defaults to current date/time |

```json
{
  "donorType": "individual",
  "member": "507f1f77bcf86cd799439012",
  "amount": 5000,
  "paymentMethod": "upi",
  "donationDate": "2026-11-13"
}
```

For organization donations, replace `member` with `organization` and change
`donorType`. Creation sets `purpose: "General"` regardless of input, creates an
active donation, and generates a receipt in a database transaction. Organization
lookup checks existence, not archive status. Update cannot change donor type,
member, organization, or purpose and requires an existing receipt. Updating an
amount currently does not check existing allocations.

Donation fields: `_id`, `donorType`, relevant donor reference, `amount`,
`paymentMethod`, `purpose`, `donationDate`, `status`, timestamps.
Receipt fields: `_id`, `receiptNumber`, `donation`, `receiptDate`, timestamps.
Create/update use raw donor/reference IDs. Donation list populates `member`
including `member.user`, and `organization` with its name; each entry adds
`receiptNumber` (or null). Receipt JSON populates `receipt.donation` with those
donor details.

Success messages: `Donation created successfully`, `Donation updated successfully`,
`Donation archived successfully`, `Donation activated successfully`,
`Receipt fetched successfully`.

| Condition | Status / exact message |
| --- | --- |
| Invalid type/method/date | 400 `Invalid donor type` / `Invalid payment method` / `Invalid donation date` |
| Invalid amount | 400 `Please enter a valid donation amount` |
| Invalid individual selection | 400 `Please select a valid individual member` |
| Invalid organization selection | 400 `Please select a valid organization` |
| Inactive individual | 400 `Member account is not active` |
| Missing donor | 404 `Member not found` / `Organization not found` |
| Invalid donation path ID | 400 `Invalid donation ID` |
| Missing donation | 404 `Donation not found` |
| Missing update receipt | 404 `Receipt not found for this donation` |
| Repeated action | 400 `Donation is already archived` / `Donation is already active` |
| Missing JSON receipt | 404 `Receipt not found` |
| Missing PDF receipt/donation | 404 `Receipt or associated donation not found` |

Schema failures, including amounts below 1, can return 500. Archiving a donation
does not archive its allocations or change program allocated totals.

### Receipt PDF download

Success uses `Content-Type: application/pdf` and
`Content-Disposition: attachment; filename=SMSREC001.pdf` (actual receipt code).
Send bearer header and consume successful responses as binary/blob; errors
remain JSON. An ordinary link cannot attach a bearer header. CORS does not expose
`Content-Disposition` to browser JavaScript; derive the filename from the requested
receipt code if needed.

## Programs (admin only)

Every `:programId` here is a code such as `SMSPRO001`.

| Method | Full path | Body | Success response keys |
| --- | --- | --- | --- |
| POST | `/api/programs/create` | Creation fields below | 201: `message`, `program` |
| GET | `/api/programs/get` | None | 200: `totalPrograms`, `programs` |
| GET | `/api/programs/get/:programId` | None | 200: `program` |
| PUT | `/api/programs/update/:programId` | Supported fields below | 200: `message`, `program` |
| PATCH | `/api/programs/archive/:programId` | None | 200: `message`, `program` |
| PATCH | `/api/programs/restore/:programId` | None | 200: `message`, `program` |

Required creation fields: `programName`, `description`, `startDate`, `endDate`,
`location`, `budget`. Optional: `objectives` (array of strings). Budget must be
finite/nonnegative; dates must be valid and end must not precede start.

```json
{
  "programName": "Education Support",
  "description": "School supplies for students",
  "objectives": ["Provide learning materials"],
  "startDate": "2026-11-13",
  "endDate": "2026-12-13",
  "location": "Hyderabad",
  "budget": 50000
}
```

Creation generates `programId`, sets `allocatedAmount: 0`, `status: "planned"`,
and `createdBy` from the token. Update accepts creation fields plus `status`.
Program statuses: **`planned`, `active`, `completed`, `archived`**.
Budget cannot drop below allocated amount. Archived programs cannot be updated.
Restore accepts only archived programs and resets status to planned, not the
previous status.

Program fields: `_id`, generated `programId`, fields above, `allocatedAmount`,
`status`, `createdBy`, timestamps. List/detail populate createdBy full name/email;
mutations use a raw ID.

| Condition | Status / exact message |
| --- | --- |
| Missing creation fields | 400 `Please provide all required program details` |
| Invalid creation budget | 400 `Budget must be a valid non-negative number` |
| Invalid creation dates / update date order | 400 `Please provide valid program dates` |
| Creation end before start | 400 `End date cannot be before start date` |
| Invalid objectives | 400 `Objectives must be an array` |
| Invalid update budget | 400 `Budget cannot be less than allocated amount` |
| Update archived program | 400 `Archived program cannot be updated` |
| Repeated archive | 400 `Program is already archived` |
| Restore non-archived | 400 `Only archived programs can be restored` |
| Missing program | 404 `Program not found` |

Program create/update model validation errors return 400 with the model message.
Success mutation messages use `Program created/updated/archived/restored successfully`.

## Program coordinators (admin only)

`programId` is a program code; `coordinatorId` is an active **User `_id`**.
Any active user can be assigned; there is no separate coordinator role.
`:assignmentId` is the assignment MongoDB `_id`.

| Method | Full path | Body | Success response keys |
| --- | --- | --- | --- |
| POST | `/api/program-coordinators/assign` | Required `programId`, `coordinatorId` | 201 new / 200 reactivated: `message`, `assignment` |
| GET | `/api/program-coordinators/:programId` | None | 200: `programId`, `programName`, `totalCoordinators`, `coordinators` |
| GET | `/api/program-coordinators/details/:assignmentId` | None | 200: `message`, `assignment` |
| PUT | `/api/program-coordinators/update/:assignmentId` | Required `coordinatorId` | 200: `message`, `assignment` |
| PATCH | `/api/program-coordinators/status/:assignmentId` | Required `status`: `active` or `inactive` | 200: `message`, `assignment` |

```json
{ "programId": "SMSPRO001", "coordinatorId": "507f1f77bcf86cd799439011" }
```

Assignment fields: `_id`, `program`, `coordinator`, `assignedBy`, `status`,
`assignedAt`, timestamps. Responses populate program code/name, coordinator
name/email/role, and assignedBy name/email; detail and some mutations also include
related status. Each program/coordinator pair is unique. Assigning an inactive
pair reactivates it (200); an active duplicate returns 409.

| Condition | Status / exact message |
| --- | --- |
| Missing inputs | 400 `Program ID and Coordinator ID are required` |
| Missing replacement | 400 `New coordinator ID is required` |
| Invalid status | 400 `Status must be active or inactive` |
| Assign to archived program | 400 `Cannot assign coordinator to an archived program` |
| Replace under unavailable program | 400 `Cannot update assignment because program is unavailable` |
| Missing program | 404 `Program not found` |
| Missing/inactive user | 404 `Active coordinator not found` |
| Missing assignment | 404 `Coordinator assignment not found` |
| Active duplicate | 409 `This coordinator is already assigned to this program` |
| Replacement has inactive duplicate | 409 `This coordinator has a previous inactive assignment. Reactivate that assignment instead.` |

Success messages: `Coordinator assigned successfully`,
`Previous coordinator assignment reactivated successfully`,
`Coordinator assignment details fetched successfully`,
`Coordinator assignment updated successfully`, `Coordinator status updated successfully`.

## Program activities (admin only)

`:programId` is a program code; `:activityId` is an activity MongoDB `_id`.

| Method | Full path | Body | Success response keys |
| --- | --- | --- | --- |
| POST | `/api/program-activities/create` | Required fields below | 201: `message`, `activity` |
| GET | `/api/program-activities/:programId` | None | 200: `programId`, `programName`, `totalActivities`, `activities` |
| GET | `/api/program-activities/details/:activityId` | None | 200: `message`, `activity` |
| PUT | `/api/program-activities/update/:activityId` | Supported fields below | 200: `message`, `activity` |
| PATCH | `/api/program-activities/archive/:activityId` | None | 200: `message`, `activityId`, `status` |
| PATCH | `/api/program-activities/restore/:activityId` | None | 200: `message`, `activityId`, `status` |

```json
{
  "programId": "SMSPRO001",
  "coordinatorId": "507f1f77bcf86cd799439011",
  "activityName": "Distribute supplies",
  "description": "Distribute learning materials",
  "activityDate": "2026-11-20",
  "location": "Hyderabad"
}
```

All example fields are required for creation. Program must exist and not be
archived; coordinator must be an active user actively assigned to that program.
Update accepts `activityName`, `description`, `activityDate`, `location`,
`coordinatorId`, `status`; changing coordinator repeats assignment checks.
Update status allows `planned`, `ongoing`, `completed`, `cancelled`.

Activity fields include `_id`, above fields (program/coordinator stored as
references), `status` (default planned), `createdBy`, timestamps. Reads and
create/update populate program code/name, coordinator name/email/role, creator
name/email; detail additionally includes related status.

Archive saves `previousStatus` and sets archived. Restore requires an available
program, active coordinator and active assignment; it restores previous status
or planned. Archive/restore return summary fields rather than a full activity.
The PUT handler does not explicitly block archived records.

| Condition | Status / exact message |
| --- | --- |
| Missing creation fields | 400 `All fields are required` |
| Invalid date/status | 400 `Invalid activity date` / `Invalid activity status` |
| Unavailable coordinator | 400 `Coordinator not found or user account is inactive` |
| Missing active assignment | 400 `Coordinator is not actively assigned to this program` |
| Create under unavailable program | 404 `Active program not found` |
| List with missing program | 404 `Program not found` |
| Missing activity | 404 `Program activity not found` |
| Repeated archive / restore non-archived | 400 `Activity is already archived` / `Activity is not archived` |
| Restore with unavailable program | 400 `Cannot restore activity because program is unavailable` |
| Restore with inactive user | 400 `Cannot restore activity because coordinator is inactive` |
| Restore with inactive assignment | 400 `Cannot restore activity because coordinator assignment is inactive` |

Success messages: `Program activity created successfully`,
`Activity details fetched successfully`, `Program activity updated successfully`,
`Program activity archived successfully`, `Program activity restored successfully`.

## Program documents (admin only metadata; public files)

`:programId` is a program code; `:documentId` is a document MongoDB `_id`.

| Method | Full path | Body | Success response keys |
| --- | --- | --- | --- |
| POST | `/api/program-documents/upload` | Multipart fields below | 201: `message`, `document` |
| GET | `/api/program-documents/:programId` | None | 200: `programId`, `programName`, `totalDocuments`, `documents` |
| GET | `/api/program-documents/details/:documentId` | None | 200: `document` |
| PUT | `/api/program-documents/update/:documentId` | JSON: `title`, `description`, and/or `activityId` | 200: `message`, `document` |
| PATCH | `/api/program-documents/archive/:documentId` | None | 200: `message`, `document` |
| PATCH | `/api/program-documents/restore/:documentId` | None | 200: `message`, `document` |

Upload uses **multipart/form-data**, not JSON. With browser FormData, let the
browser set Content-Type and its boundary; still send Authorization.

| Multipart field | Requirement |
| --- | --- |
| `file` | Required; one file under this field name |
| `programId` | Required program code |
| `title` | Required string |
| `description` | Optional string; default empty |
| `activityId` | Optional activity MongoDB `_id`; must belong to the program |

Maximum file size: **50 MiB** (`50 * 1024 * 1024` bytes). Accepted MIME types:
`image/jpeg`, `image/png`, `image/jpg`, `video/mp4`, `application/pdf`,
`application/msword`,
`application/vnd.openxmlformats-officedocument.wordprocessingml.document`.

Document fields: `_id`, `program`, `activity` (nullable), `title`, `description`,
`fileName` (original name), `fileUrl`, `fileType` (`image`, `video`, `document`),
`mimeType`, `fileSize` (bytes), `uploadedBy`, `status`, timestamps.
Upload/read/update populate program code/name, activity name, uploader name/email.
Archive/restore use raw references.

`fileUrl` is a backend-relative public path such as
`/uploads/program-documents/1794540635372-204588909.docx`. Resolve it against the
backend origin, not Vite. **GET `/uploads/program-documents/:filename`** requires
no bearer token. Archiving metadata does not remove/restrict its file URL.
Update changes metadata only, not the binary file or program; `activityId: null`
or `""` removes the activity association.

| Condition | Status / exact message |
| --- | --- |
| Missing metadata | 400 `Program ID and title are required` |
| Missing file | 400 `Please upload a file` |
| Wrong activity association | 400 `Activity does not belong to this program` |
| Unavailable upload program | 404 `Program not found or archived` |
| Missing list program | 404 `Program not found` |
| Missing document | 404 `Program document not found` |
| Update archived metadata | 400 `Cannot update an archived document` |
| Repeated action | 400 `Document is already archived` / `Document is already active` |

Unsupported types, oversize files and unexpected multipart fields currently reach
the generic middleware and return **500** `{"error":"Internal server error"}`;
there is no custom upload-error response. Success mutation messages use
`Program document uploaded/updated/archived/restored successfully`.

## Program beneficiaries (admin only)

`:programId` is a program code. `:beneficiaryId` is a **beneficiary code**, such
as `SMSBEN001`, not a MongoDB `_id`.

| Method | Full path | Body/query | Success response keys |
| --- | --- | --- | --- |
| POST | `/api/program-beneficiaries/create` | Creation fields below | 201: `message`, `beneficiary` |
| GET | `/api/program-beneficiaries/get` | Optional query `status` | 200: `totalBeneficiaries`, `beneficiaries` |
| GET | `/api/program-beneficiaries/:programId` | None | 200: `programId`, `programName`, `totalBeneficiaries`, `beneficiaries` |
| GET | `/api/program-beneficiaries/details/:beneficiaryId` | None | 200: `message`, `beneficiary` |
| PUT | `/api/program-beneficiaries/update/:beneficiaryId` | Supported fields below | 200: `message`, `beneficiary` |
| PATCH | `/api/program-beneficiaries/archive/:beneficiaryId` | None | 200: `message`, `beneficiary` |
| PATCH | `/api/program-beneficiaries/restore/:beneficiaryId` | None | 200: `message`, `beneficiary` |
| PATCH | `/api/program-beneficiaries/activate/:beneficiaryId` | None | 200: `message`, `beneficiary` |
| PATCH | `/api/program-beneficiaries/deactivate/:beneficiaryId` | None | 200: `message`, `beneficiary` |

Required creation fields: `programId`, `fullName`. Optional: `age` (number >=1),
`gender` (`male`, `female`, `other`), `phone`, `email`, `address` (string),
`education`, `occupation`, `assistanceDetails`. Update accepts these optional
fields plus `fullName`, `status`; it cannot change program or beneficiary code.

```json
{
  "programId": "SMSPRO001",
  "fullName": "Example Student",
  "age": 14,
  "gender": "female",
  "address": "Example Village",
  "assistanceDetails": "Learning materials"
}
```

Records include `_id`, generated `beneficiaryId`, fields above, `program`,
`addedBy`, `status` (default active), timestamps. Read/create/update/restore
populate program code/name and addedBy name/email; global GET also selects
program status and addedBy role. Other status mutations use raw references.

Status values: `active`, `inactive`, `archived`. Global GET accepts, for example,
`?status=inactive`; omission returns all statuses. Program-specific GET does not
filter status. Archived records must be restored before update/activate/deactivate.
Restore sets active regardless of prior status and does not check parent program.

| Condition | Status / exact message |
| --- | --- |
| Missing creation fields | 400 `Program ID and beneficiary name are required` |
| Invalid global filter | 400 `Invalid beneficiary status` |
| Unavailable creation program | 404 `Program not found or archived` |
| Missing list program | 404 `Program not found` |
| Missing beneficiary | 404 `Beneficiary not found` |
| Archived update | 400 `Archived beneficiary cannot be updated. Restore first.` |
| Repeated archive | 400 `Beneficiary is already archived` |
| Restore non-archived | 400 `Beneficiary is not archived` |
| Activate archived | 400 `Archived beneficiary must be restored first` |
| Activate active | 400 `Beneficiary is already active` |
| Deactivate archived | 400 `Archived beneficiary cannot be deactivated` |
| Deactivate inactive | 400 `Beneficiary is already inactive` |

Invalid model field values on create/update may return 500. Success messages:
`Program beneficiary created successfully`, `Beneficiary details fetched successfully`,
`Beneficiary updated successfully`, `Beneficiary archived successfully`,
`Beneficiary restored successfully`, `Beneficiary activated successfully`,
`Beneficiary deactivated successfully`.

## Donation allocations (admin only)

`programId` is a program code; `donationId` is a donation MongoDB `_id`.
`:allocationId` is an **allocation code** such as `SMSALC001`.

| Method | Full path | Body | Success response keys |
| --- | --- | --- | --- |
| POST | `/api/donation-allocations/create` | Creation fields below | 201: `message`, `allocation` |
| GET | `/api/donation-allocations/program/:programId` | None | 200: `programId`, `programName`, `totalAllocations`, `totalAllocatedAmount`, `allocations` |
| GET | `/api/donation-allocations/details/:allocationId` | None | 200: `message`, `allocation` |
| PUT | `/api/donation-allocations/update/:allocationId` | `allocatedAmount`, `purpose`, `notes`, and/or `allocationDate` | 200: `message`, `allocation` |
| PATCH | `/api/donation-allocations/archive/:allocationId` | None | 200: summary below |
| PATCH | `/api/donation-allocations/restore/:allocationId` | None | 200: summary below |

```json
{
  "donationId": "507f1f77bcf86cd799439013",
  "programId": "SMSPRO001",
  "allocatedAmount": 2500,
  "purpose": "School supplies",
  "notes": "First allocation",
  "allocationDate": "2026-11-13"
}
```

Required: `donationId`, `programId`, `allocatedAmount` (schema minimum 1).
Optional: `purpose`, `notes` (default empty), `allocationDate` (default now).
Creation requires an active donation and non-archived program. Amount cannot
exceed available donation balance or remaining program budget.
Update requires active allocation/donation, checks balances excluding itself,
and validates a supplied date; it does not explicitly reject archived programs.

Allocation fields: `_id`, generated `allocationId`, `donation`, `program`,
`allocatedAmount`, `allocationDate`, `purpose`, `notes`, `status`, `allocatedBy`,
timestamps. Read/create/update populate donation amount/method/purpose/date,
program code/name/budget/allocatedAmount, allocatedBy name/email.
Program lists include archived allocations; `totalAllocatedAmount` sums only active.

Archive reduces the program allocated total and frees donation balance. Restore
requires an available non-archived program, active donation and sufficient
balance/budget. Both return summary objects, not a full allocation:

```json
{
  "message": "Donation allocation archived successfully",
  "allocationId": "SMSALC001",
  "status": "archived",
  "programAllocatedAmount": 0
}
```

Restore uses `Donation allocation restored successfully` and status active.

| Condition | Status / exact message |
| --- | --- |
| Missing creation fields | 400 `Donation ID, Program ID and allocated amount are required` |
| Invalid amount | 400 `Allocated amount must be greater than zero` |
| Missing donation | 404 `Donation not found` |
| Unavailable creation program | 404 `Program not found or archived` |
| Missing list program | 404 `Program not found` |
| Missing detail | 404 `Donation allocation not found` |
| Update/archive missing active allocation | 404 `Active donation allocation not found` |
| Restore missing archived allocation | 404 `Archived donation allocation not found` |
| Update missing parents | 404 `Related donation or program not found` |
| Archive missing program | 404 `Related program not found` |
| Restore unavailable parents | 400 `Related donation or program is unavailable` |
| Archived donation on create | 400 `Cannot allocate an archived donation` |
| Archived donation on update | 400 `Cannot update allocation because donation is archived` |
| Archived donation on restore | 400 `Cannot restore allocation because donation is archived` |
| Create exceeds donation | 400 `Allocation exceeds available donation balance` |
| Create exceeds program | 400 `Allocation exceeds program budget` |
| Update exceeds donation | 400 `Update exceeds available donation balance` |
| Update exceeds program | 400 `Update exceeds program budget` |
| Invalid update date | 400 `Invalid allocation date` |
| Restore exceeds donation | 400 `Cannot restore: donation balance is insufficient` |
| Restore exceeds program | 400 `Cannot restore: program budget is insufficient` |

Create/update donation-balance errors include `donationAmount`, `alreadyAllocated`,
`remainingAmount`; program-budget errors include `programBudget`, `alreadyAllocated`,
`remainingBudget`. Restore errors include `remainingAmount` or `remainingBudget`.

```json
{
  "message": "Allocation exceeds available donation balance",
  "donationAmount": 5000,
  "alreadyAllocated": 4000,
  "remainingAmount": 1000
}
```

Success create/detail/update messages: `Donation allocated to program successfully`,
`Allocation details fetched successfully`, `Donation allocation updated successfully`.
Allocation/program-total writes are separate, not transactional; parallel writes
or partial failures are not guaranteed to preserve balances atomically.

## Dashboard (admin only)

| Method | Full path | Body/query | Success response keys |
| --- | --- | --- | --- |
| GET | `/api/dashboard/stats` | None | 200: `message`, `users`, `donations`, `programs` |

200 response:

```json
{
  "message": "Dashboard statistics fetched successfully",
  "users": { "totalUsers": 12, "totalAdmins": 2, "totalMembers": 10 },
  "donations": { "totalDonations": 50000, "amountUsed": 20000, "balanceAmount": 30000 },
  "programs": {
    "totalPrograms": 3,
    "totalBeneficiaries": 25,
    "completedPrograms": 1,
    "pendingPrograms": 2
  }
}
```

User counts include archived users. `donations.totalDonations` sums active donation
**amounts**, not a count. `amountUsed` sums all active allocations; `balanceAmount`
is totalDonations minus amountUsed. These sums are independent: archiving a
donation with active allocations can produce a negative balance.
Program/beneficiary totals exclude archived records; inactive beneficiaries still
count. Completed programs count status completed.

**Current status mismatch:** `pendingPrograms` counts planned and ongoing, but
Program schema allows planned, active, completed, archived. Active programs are
therefore excluded from pending by this endpoint.
500: `{ "message": "Failed to fetch dashboard statistics", "error": "<details>" }`.

## Shared errors and limits

Controllers generally return `message`, sometimes with an `error` string.
App middleware returns `error` only. Handle both:

```json
{ "message": "User not found" }
```

```json
{ "error": "API endpoint not found" }
```

| Condition | Status | Response |
| --- | --- | --- |
| Unknown API path or unsupported method after router middleware | 404 | `{"error":"API endpoint not found"}` |
| Unknown path outside `/api` | 404 | `{"error":"Not found"}` |
| Malformed JSON | 400 | `{"error":"Invalid request"}` |
| JSON body over `100kb` | 413 | `{"error":"Invalid request"}` |
| Unhandled server error / current Multer errors | 500 | `{"error":"Internal server error"}` |

Protected router middleware runs even for unmatched paths under its prefix;
invalid credentials can produce 401/403 before 404. JSON parsing runs before
CORS, so parser-error responses may not be readable by a cross-origin browser.

Controller-level 500 messages vary by operation, for example
`Failed to fetch members`, `Failed to create donation`,
`Server error while fetching programs`. Many include an underlying `error`
string. There is no shared field-error structure. Invalid types or malformed
MongoDB IDs can return 500 where handlers lack explicit validation. Use HTTP
status and documented payload for normal success handling, except the two
forgot-password 200 cases.

No campaign, SMS-sending, payment-processing, refresh-token, logout, or self-service
profile endpoints are implemented. Donation payment methods record the method;
they do not initiate payment. `/api/campaigns` remains unimplemented.
