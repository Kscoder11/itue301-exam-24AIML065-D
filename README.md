# MediSlot

A clinic appointment system for the ITUE301 Set B practical, roll number **24AIML065**, batch **D**. Patients book and track visits, doctors advance their own patient queue, and MongoDB enforces one active appointment per doctor and slot.

[Task-wise practical report (PDF)](./24AIML065_SetB_Report.pdf) · [Editable Word report](./24AIML065_SetB_Report.docx) · [Original screenshots](./screenshots/) · [Postman collection](./backend/postman/MediSlot.postman_collection.json)

## Run locally

Use Node.js 22.12 or newer, npm and MongoDB 7 or newer. The recorded run used Node 24, MongoDB 8.2 and Chrome on Windows. Run the following from the repository root with a local MongoDB service already listening on port 27017, or supply an Atlas connection string.

```powershell
npm ci --prefix backend
npm ci --prefix frontend
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

1. Paste the generated value into `JWT_SECRET` in `backend/.env`. Set `SEED_DOCTOR_PASSWORD` to a password of your choice. Adjust `MONGO_URI` if using Atlas. Keep both local environment files private.
2. Run `npm --prefix backend run seed`, then `npm --prefix backend start`. The API starts on port 5000 after MongoDB connects and its indexes finish building.
3. In another terminal run `npm --prefix frontend run dev` and open **http://localhost:5173**. Choose **New patient? Create an account** to start booking.
4. For a doctor session, sign in with the value of `SEED_DOCTOR_EMAIL` (default `doctor@example.test`) and the seed password. The seed links Dr. Mira Shah’s `Doctor` record and clinician `User` by giving them the same `_id`. Re-running the seed preserves existing availability and credentials.

`VITE_API_URL` is the full versioned API base URL. `CLIENT_ORIGINS` is a comma-separated list of frontend origins. The examples include both Vite development and preview. To test the production build, run `npm --prefix frontend run build`, then `npm --prefix frontend run preview` and open **http://localhost:4173**.

## Using the clinic

| Role | What the account can do |
| --- | --- |
| Patient | Book an available doctor, view personal appointments, combine status and visit-type filters, and cancel a booked visit. |
| Doctor | View their own queue at `/doctor`, move a visit forward one step and update their availability through the API. |
| Admin | Update any doctor’s availability through the API. Provision this role directly in the database. |

The seed includes general medicine at ₹500, dermatology at ₹750 and an unavailable cardiologist at ₹900. In-person visits use the consultation fee. Video visits use 80%, rounded to the nearest rupee. The booking form derives the preview on every render. The server independently computes the charge and ignores client-supplied fees.

Book a half-hour slot from 09:00 through 12:30. Dates use ISO calendar days and are stored at UTC midnight. The workflow is `booked → checked-in → in-consultation → completed`. Only a booked visit can be cancelled. Cancellation retains the record and immediately releases the slot.

## API reference

All paths below start with `/api/v1`. Send JSON for request bodies and `Authorization: Bearer <token>` for protected requests. Registration always creates a patient. Login returns a two-hour JWT and public user details.

| Method and route | Access | Input or result |
| --- | --- | --- |
| POST `/auth/register` | Public | `name, email, phone, password` → 201 |
| POST `/auth/login` | Public | `email, password` → user and token |
| GET `/doctors` | Signed in | Doctor list, fees, availability and `X-Cache` |
| PATCH `/doctors/:id` | Own doctor or admin | Boolean `isAvailable` |
| POST `/appointments` | Patient | `doctorId, date, timeSlot, visitType` → 201 and `appointment.appointmentNo` |
| GET `/appointments/my` | Signed in | Personal appointments by descending date, with doctor name and specialization |
| GET `/appointments/doctor` | Doctor | Own queue with patient names |
| PATCH `/appointments/:id/cancel` | Owning patient | Updated appointment |
| PATCH `/appointments/:id/status` | Assigned doctor | Next `status` → updated appointment |

Use the appointment’s MongoDB `_id` in PATCH URLs. The human-readable `appointmentNo` is shown on cards. Common errors are 400 for invalid input or transitions, 401 for an invalid session, 403 for a disallowed role, 404 for an unknown record or route, and 409 for occupied slots or duplicate email. Errors carry `success: false` and a message. Schema errors also include an `errors` array.

**Richardson Maturity Model — Level 2.** The API exposes resource URIs and uses HTTP methods and status codes to describe operations and outcomes.  
Clients know the routes for cancellation and status updates ahead of time. Responses do not supply hypermedia controls for discovering those actions.

## Measured performance

### Doctor panel bundle

These are Vite’s decimal kB from two production builds of the same Task 2 features. Only the DoctorPanel import and Suspense boundary changed between builds.

| Build | Main JS | Main JS gzip | Separate DoctorPanel JS |
| --- | ---: | ---: | ---: |
| Eager import | 272.93 kB | 86.52 kB | — |
| Lazy import | 272.77 kB | 86.74 kB | 1.57 kB (0.80 kB gzip) |

The raw entry shrank by 0.16 kB and its gzip size increased by 0.22 kB. The Network captures show the practical effect: the browser first fetches the clinician code when the doctor route opens.

### Doctor list cache

Three consecutive pairs measured in the Postman desktop Lightweight API Client on loopback. Each pair followed a successful doctor availability PATCH. Both GETs returned HTTP 200.

| Pair | MISS | HIT |
| --- | ---: | ---: |
| 1 | 13 ms | 10 ms |
| 2 | 12 ms | 13 ms |
| 3 | 12 ms | 10 ms |
| **Mean** | **12.33 ms** | **11.00 ms** |

The cached reads averaged 1.33 ms faster in this sample, although the second HIT took 1 ms longer than its paired MISS.

The list uses one `node-cache` key with a 60-second TTL. A successful availability change invalidates it. A generation counter also prevents an in-flight, pre-update database read from repopulating the key after that invalidation.

### Background reminders

The shared `AppointmentEvents` emitter dispatches `appointment-booked` after persistence. Its registered listener starts a two-second timer and catches its own errors. The following lines came from one booking run. The logger measures time through the response’s `finish` event.

```text
08:30:15.301Z [REMINDER] start MS-79fed033-64f8-4d6c-8cea-7a307b4682b6
08:30:15.301Z [POST] [/api/v1/appointments] [201] [8.50 ms]
08:30:17.305Z [REMINDER] done MS-79fed033-64f8-4d6c-8cea-7a307b4682b6
```

### Three backend instances

- Each process holds a separate doctor cache. An update can leave the other two stale. Use a shared Redis cache with coordinated invalidation.
- An in-process event disappears on restart and reaches only listeners in that process. Write an outbox entry with the booking and deliver it through a durable queue to idempotent reminder workers.
- Two instances can both pass a read-before-write clash check. The shared MongoDB partial unique index already enforces one non-cancelled visit per doctor, UTC date and slot. The losing insert returns 409.
- Stateless API instances can serve the next request on any node when they share JWT verification configuration and keep authoritative state and durable jobs in external services.

## Verification and screenshots

Run `npm --prefix backend test` with MongoDB reachable. The integration test creates and removes a uniquely named test database on that server. It races two patients, checks server-side rounding, verifies ownership, rebooks a cancelled slot, exercises forward-only transitions and checks the populated patient history.

Import the included collection into Postman. Set environment variables `baseUrl`, `doctorEmail` and `doctorPassword` from your local setup. Run the collection in order against seeded test data. The first request creates a new fictional patient, the login requests store the tokens and subsequent requests reuse them. The default date is seven days ahead. Override `visitDate` or `slot` with a free slot if needed. The run changes the seeded doctor's availability and ends with it set to true. The verified collection run passed **37 assertions across 24 requests**.

| Capture | How to reproduce it |
| --- | --- |
| Appointment cards and filters | Book an in-person and a video visit. As the assigned doctor, check one in. Return to the patient’s **My appointments** and leave both filters on **All**. Include both filter labels and the badges. |
| Successful booking | In Postman, send **Book video visit**. Capture the method, URL, **201 Created**, returned appointment number and fee. |
| Slot conflict | Immediately send **Repeat occupied slot**. Capture **409 Conflict** and the server message before cancelling the booking. |
| Separate build chunk | Run `npm --prefix frontend run build`. Include the lines for `index-*.js` and `DoctorPanel-*.js`. |
| Lazy network request | Use the production preview. Sign in as the seeded doctor, open **My appointments**, then open DevTools → Network. Enable **Disable cache**, select the slow **3G** preset (labelled **3G** in the tested Chrome), filter **JS**, and reload. Capture the entry script. Click **Doctor panel** without closing Network and capture the added chunk. |
| Cache headers and timings | Use each **Invalidate list** PATCH, then its two **Cache** GETs in order within 60 seconds. Capture the response **Headers** tab showing `X-Cache: MISS` and then `X-Cache: HIT`. Record each response time. |
| Reminder order | With the API terminal open, book a free slot and wait two seconds. Capture the start line, the POST logger’s 201 and the matching reminder completion timestamp. |
| Saved MongoDB document | In Compass or Atlas open your database → **Appointment** → **Documents**. Filter by `appointmentNo` from the 201 response. Show doctor/patient IDs, UTC date, fee, status and timestamps. |
| Database error mapping | Send **Duplicate email**. Capture 409 and `Email already registered.` with the response body. |

On Windows, use **Win + Shift + S** to capture the relevant window. Keep the response visible and Bearer tokens, passwords and connection credentials out of the frame.

## Task commits

| Task | Commit |
| --- | --- |
| 1 · React pages, auth state and reusable components | `af5c388` |
| 2 · API integration, filters and lazy loading | `5c56d74` |
| 3 · Express routes and middleware | `eb9ea14` |
| 4 · MongoDB integrity, seed and race test | `b118bf5` |
| 5 · Cache, invalidation and asynchronous reminders | `12137ee` |
