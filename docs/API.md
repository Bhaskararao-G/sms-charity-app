# SMS Charity API: frontend integration guide

Reviewed against repository source on **8 November 2026**. This describes the
implemented contract and its current limitations. Example data is fictional.

## Connection and setup

| Setting | Current behavior |
| --- | --- |
| Local API origin | `http://localhost:5000`, overridable with backend `PORT` |
| Base path | `/api`; no version segment |
| POST requests | JSON with `Content-Type: application/json` |
| Responses | JSON with no common `data` wrapper |
| JSON body limit | `100kb` |
| Authentication | All five listed endpoints are public; no Authorization header needed |
| Cookies | No session cookies are set |

### Backend configuration

Install and run from `backend/` using `npm install` and `npm run dev` (or
`npm.cmd` on PowerShell if execution policy blocks `npm.ps1`). The startup
command loads `backend/.env` if present and awaits MongoDB before listening.
The checked-in `.env.example` lists only `PORT`; the code also uses these variables:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/sms-charity
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:5173
EMAIL_USER=your-sender@gmail.com
EMAIL_PASS=your-smtp-credential
```

| Variable | Purpose |
| --- | --- |
| `PORT` | Optional; defaults to `5000`; integer from 1 to 65535 |
| `MONGODB_URI` | Required for startup and user operations |
| `JWT_SECRET` | Required to sign a JWT on successful login |
| `JWT_EXPIRES_IN` | Optional token lifetime; defaults to `1d` |
| `FRONTEND_URL` | Frontend origin used for reset links; omit a trailing slash |
| `EMAIL_USER`, `EMAIL_PASS` | Sender credentials for reset emails |

Keep these secrets on the backend, outside frontend `VITE_*` variables and
committed files. SMTP is fixed to `smtp.gmail.com`, port `587`, `secure: false`.
Database, JWT, and mail operations depend on valid configuration.

### Browser requests during development

Install and run from `frontend/` using `npm install` and `npm run dev`.
Use the printed Vite URL, normally `http://localhost:5173`.

The current Vite config has **no API proxy**, and Express has **no CORS middleware**.
Direct browser requests from Vite to port 5000 encounter CORS restrictions.
Add this property to the existing `defineConfig` object in
`frontend/vite.config.js`, preserving its plugins:

```js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
    },
  },
},
```

Restart Vite, then use relative URLs such as `/api/auth/login`. Update the proxy
target if backend `PORT` changes. This is a proposed configuration; this
documentation change does not install the proxy. Production needs a same-origin
`/api` reverse proxy or backend CORS configuration for the frontend origin.
Express frontend static serving is currently commented out.

## Endpoint summary

| Method | Path | Purpose | Success |
| --- | --- | --- | --- |
| GET | `/api/health` | API availability | 200 |
| POST | `/api/auth/register` | Create a user | 201 |
| POST | `/api/auth/login` | Receive JWT and user | 200 |
| POST | `/api/auth/forgotpassword` | Request reset email | 200; two possible messages |
| POST | `/api/auth/resetpassword` | Set password using emailed token | 200 |

No campaign, donation, SMS, payment, dashboard-data, profile/current-user, logout,
token-refresh, or token-verification endpoints are implemented. `/api/campaigns`
returns 404 despite the old campaign test.

## Health

**`GET /api/health`** â€” no body or parameters.

**200 response**

```json
{
  "status": "ok",
  "service": "sms-charity-api"
}
```

```sh
curl http://localhost:5000/api/health
```

Use `curl.exe` on Windows if `curl` resolves to a PowerShell alias. Health reports
process availability; it does not perform a live database or email check.

## Register

**`POST /api/auth/register`**

| Body field | Type | Required | Behavior |
| --- | --- | --- | --- |
| `fullName` | string | Yes | Stored with surrounding whitespace trimmed |
| `email` | string | Yes | Stored and looked up lowercase with surrounding whitespace trimmed |
| `password` | string | Yes | Hashed before storage; controller checks presence but no minimum length |

Send `fullName`, not the signup form's local state name `name`.
`confirmPassword` is frontend-only; compare it before submitting.
The current frontend requires a name of at least 3 characters, valid email
format, and a password of at least 8 characters. These are frontend validations,
not equivalent backend registration rules. Send nonempty strings; backend type
and email-format validation is incomplete, so some invalid inputs return 500.

**Request**

```json
{
  "fullName": "Asha Kumar",
  "email": "asha@example.com",
  "password": "ExamplePassword123!"
}
```

**201 response**

```json
{
  "message": "Registration successful",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "fullName": "Asha Kumar",
    "email": "asha@example.com"
  }
}
```

`id` is a MongoDB ObjectId serialized as a string. No password or JWT is returned.
Redirect to login after successful registration.

| Status | Exact `message` |
| --- | --- |
| 400 | `Please provide full name, email and password` |
| 409 | `Email already registered` |
| 500 | `Registration failed` |

409 applies when the duplicate lookup finds a user. Other database errors,
including a duplicate-key race during creation, fall through to 500.

## Login

**`POST /api/auth/login`**

| Body field | Type | Required | Behavior |
| --- | --- | --- | --- |
| `email` | string | Yes | Lowercased and trimmed for lookup |
| `password` | string | Yes | Compared with the stored hash |

**Request**

```json
{
  "email": "asha@example.com",
  "password": "ExamplePassword123!"
}
```

**200 response** (`token` below is a placeholder)

```json
{
  "message": "Login successful",
  "token": "<signed-jwt>",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "fullName": "Asha Kumar",
    "email": "asha@example.com"
  }
}
```

| Status | Exact `message` |
| --- | --- |
| 400 | `Please provide email and password` |
| 401 | `Invalid email or password` |
| 500 | `Login failed` |

JWT contains `userId` plus generated timing claims. Expiry defaults to one day,
configurable with `JWT_EXPIRES_IN`. No refresh token is issued. No current route
verifies JWTs or requires a bearer token, so there is no protected API contract yet.

Only set frontend auth state and navigate to `/dashboard` after a successful
response. Keep the returned user/token in application auth state; this repo has
no implemented token persistence strategy. The frontend's `isLoggedIn` flag only
controls UI navigation and is not server authentication. Client-side logout does
not revoke tokens. Password reset also does not revoke previously issued JWTs.

## Forgot password

**`POST /api/auth/forgotpassword`**

| Body field | Type | Required | Behavior |
| --- | --- | --- | --- |
| `email` | string | Yes | Lowercased and trimmed for lookup |

**Request**

```json
{
  "email": "asha@example.com"
}
```

**200: registered email, SMTP send completed**

```json
{
  "message": "Reset link will be sent to your email"
}
```

**200: email not registered**

```json
{
  "message": "Email is not registered. please check and try again"
}
```

Display the returned message. `response.ok` alone does not mean an email was
sent. These responses currently disclose whether the email is registered,
despite the controller comment suggesting identical responses.

| Status | Exact `message` |
| --- | --- |
| 400 | `Please provide your email` |
| 500 | `Unable to process password reset request` |

For a registered user, the backend generates a 64-character hexadecimal token,
saves its SHA-256 hash and a 15-minute expiry, then emails this link:

```text
{FRONTEND_URL}/resetpassword/{token}
```

The raw token is sent by email only, not in the JSON response. Another reset
request replaces the prior token. The token is saved before sending email, so
an SMTP failure may still replace an earlier reset token.

## Reset password

**`POST /api/auth/resetpassword`**

| Body field | Type | Required | Behavior |
| --- | --- | --- | --- |
| `token` | string | Yes | Raw token read from the emailed frontend URL |
| `newPassword` | string | Yes | At least 8 characters; hashed before storage |

Send the token in JSON, not in the API path or query. Do not hash it in the
browser. Password confirmation remains frontend-only.

**Request**

```json
{
  "token": "<raw-token-from-email-link>",
  "newPassword": "NewExamplePassword123!"
}
```

**200 response**

```json
{
  "message": "Password reset successful. Please login with your new password."
}
```

| Status | Exact `message` |
| --- | --- |
| 400 | `Please provide token and new password` |
| 400 | `Password must be at least 8 characters long` |
| 400 | `Invalid or expired token` |
| 500 | `Password reset failed` |

Successful reset clears the saved token and expiry, preventing subsequent reuse.
No JWT is returned; send the user to login at `/`. For invalid/expired tokens,
offer a new request at `/forgot-password`.

The frontend currently has no `/resetpassword/:token` route or reset form.
Add that route and read `token` with React Router's `useParams()`. Without it,
the emailed link reaches the catch-all and redirects to `/`.

## Shared errors

Controller errors use `message`; app-level errors use `error`:

```json
{ "message": "Invalid email or password" }
```

```json
{ "error": "API endpoint not found" }
```

| Condition | Status | JSON response |
| --- | --- | --- |
| Unknown route under `/api` or unsupported method there | 404 | `{"error":"API endpoint not found"}` |
| Unknown route outside `/api` | 404 | `{"error":"Not found"}` |
| Malformed JSON | 400 | `{"error":"Invalid request"}` |
| JSON body exceeds `100kb` | 413 | `{"error":"Invalid request"}` |
| Unhandled server error reaching app middleware | 500 | `{"error":"Internal server error"}` |

Wrong types, missing/unparsed bodies, and model validation failures may instead
produce the endpoint's generic 500 `message`. There is no consistent field-error
object. Network/CORS failures have no API JSON response; handle these separately.
