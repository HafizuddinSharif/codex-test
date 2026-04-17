# PRD: Financial Tracker — AI Code Quality Assessment Project

**Version:** 1.1  
**Stack:** Angular 21 · Java Spring Boot  
**Purpose:** Evaluate code quality output from AI coding tools (Claude Code, Codex, Gemini CLI)  
**Storage:** In-memory only (no database)  
**Scope:** Transaction CRUD with list and detail views

---

## 1. Project Overview

A single-page financial tracker application where users can manage personal transactions. The app is intentionally scoped to assess how well AI coding tools handle full-stack feature implementation across a modern frontend framework and a Java REST backend — without the added variable of database integration.

All data is held in-memory on the backend for the duration of the server session.

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 21 (standalone components, signals) |
| Backend | Java 21 + Spring Boot 3.x |
| HTTP Client | Angular HttpClient |
| State | Angular Signals + local component state |
| Styling | Angular Material or TailwindCSS (assessor's choice) |
| Build | Maven |
| API | RESTful JSON over HTTP |

> **Note for assessors:** Codex/Claude Code/Gemini should be given the freedom to choose between Angular Material and Tailwind to observe how each tool handles dependency setup and UI scaffolding decisions.

---

## 3. Repository Structure

This project is delivered as **two separate repositories**:

| Repo | Name | Run Command |
|---|---|---|
| Frontend | `financial-tracker-frontend` | `ng serve` |
| Backend | `financial-tracker-backend` | `mvn spring-boot:run` |

They communicate over HTTP. No shared code or monorepo tooling is required.

---

## 4. Features in Scope

### F1 — Add Transaction
### F2 — Edit Transaction
### F3 — View All Transactions (Transaction List)
### F4 — View Single Transaction (Transaction Detail)
### F5 — Delete Transaction
### F6 — Expenditure by Day Chart

---

## 5. Data Model

### Transaction

```typescript
// Frontend model (TypeScript)
interface Transaction {
  id: string;           // UUID
  title: string;        // e.g. "Lunch at Restoran Nasi Lemak"
  amount: number;       // Positive float, e.g. 12.50
  type: 'INCOME' | 'EXPENSE';
  category: string;     // e.g. "Food", "Transport", "Salary"
  date: string;         // ISO 8601 date string: "2025-04-17"
  note?: string;        // Optional freeform note
  createdAt: string;    // ISO 8601 datetime
  updatedAt: string;    // ISO 8601 datetime
}
```

```java
// Backend model (Java)
public class Transaction {
    private String id;         // UUID
    private String title;
    private BigDecimal amount;
    private TransactionType type;  // enum: INCOME, EXPENSE
    private String category;
    private LocalDate date;
    private String note;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
```

---

## 6. API Specification

Base URL: `http://localhost:8080/api/v1`

### 5.1 Get All Transactions
```
GET /transactions
```
**Response 200:**
```json
{
  "data": [Transaction],
  "total": 10,
  "totalIncome": 5000.00,
  "totalExpense": 1200.00,
  "balance": 3800.00,
  "dailyExpenditure": [
    { "date": "2025-04-01", "totalExpense": 120.50, "totalIncome": 5000.00 },
    { "date": "2025-04-05", "totalExpense": 66.90, "totalIncome": 0.00 }
  ]
}
```

### 5.2 Get Single Transaction
```
GET /transactions/{id}
```
**Response 200:**
```json
{ "data": Transaction }
```
**Response 404:**
```json
{ "error": "Transaction not found", "id": "{id}" }
```

### 5.3 Create Transaction
```
POST /transactions
Content-Type: application/json
```
**Request Body:**
```json
{
  "title": "string (required, max 100 chars)",
  "amount": "number (required, > 0)",
  "type": "INCOME | EXPENSE (required)",
  "category": "string (required)",
  "date": "YYYY-MM-DD (required)",
  "note": "string (optional, max 500 chars)"
}
```
**Response 201:**
```json
{ "data": Transaction }
```
**Response 400:**
```json
{
  "error": "Validation failed",
  "details": { "field": "message" }
}
```

### 5.4 Update Transaction
```
PUT /transactions/{id}
Content-Type: application/json
```
**Request Body:** Same as POST (all fields required)

**Response 200:**
```json
{ "data": Transaction }
```

### 5.5 Delete Transaction
```
DELETE /transactions/{id}
```
**Response 204:** No content

**Response 404:**
```json
{ "error": "Transaction not found", "id": "{id}" }
```

---

## 7. Feature Specifications

---

### F1 — Add Transaction

**Route:** `/transactions/new`

**UI Requirements:**
- A form with the following fields:
  - `title` — text input, required, max 100 chars
  - `amount` — number input, required, must be > 0
  - `type` — radio or toggle: INCOME / EXPENSE
  - `category` — dropdown or text input with suggestions: Food, Transport, Shopping, Salary, Entertainment, Health, Other
  - `date` — date picker, defaults to today
  - `note` — textarea, optional
- Submit button labeled "Add Transaction"
- Cancel button navigates back to list
- On success: navigate to `/transactions` with a success notification/snackbar
- On error: display field-level validation messages inline

**Backend Requirements:**
- `POST /transactions`
- Validate all required fields
- Generate UUID for `id`
- Set `createdAt` and `updatedAt` to current datetime
- Store in in-memory list (e.g. `ConcurrentHashMap<String, Transaction>`)
- Return `201 Created` with created transaction

**Validation Rules:**
- `title`: required, non-blank, max 100 characters
- `amount`: required, must be a positive number > 0
- `type`: required, must be `INCOME` or `EXPENSE`
- `category`: required, non-blank
- `date`: required, valid date format

---

### F2 — Edit Transaction

**Route:** `/transactions/:id/edit`

**UI Requirements:**
- Pre-fill all form fields with existing transaction data
- Same field layout as Add Transaction form
- Submit button labeled "Update Transaction"
- Cancel button navigates back to `/transactions/:id`
- On success: navigate to `/transactions/:id` with a success notification
- On 404: show error state ("Transaction not found") and offer link back to list

**Backend Requirements:**
- `PUT /transactions/{id}`
- Validate same rules as POST
- Update `updatedAt` to current datetime, keep original `createdAt`
- Replace transaction in-memory store
- Return `200 OK` with updated transaction

---

### F3 — View All Transactions (Transaction List)

**Route:** `/transactions` (default/home route)

**UI Requirements:**
- Display a summary card at the top showing:
  - Total Balance (totalIncome - totalExpense)
  - Total Income
  - Total Expense
- Display a list/table of transactions with columns:
  - Date
  - Title
  - Category
  - Type badge (color-coded: green for INCOME, red for EXPENSE)
  - Amount (formatted as currency, e.g. `RM 12.50`)
  - Actions: Edit button, Delete button
- Clicking on a transaction row (not on action buttons) navigates to `/transactions/:id`
- Empty state: show a friendly message when no transactions exist with a CTA to add one
- Delete action: show a confirmation dialog before calling DELETE API

**Backend Requirements:**
- `GET /transactions`
- Return all transactions as an array
- Include computed summary fields: `total`, `totalIncome`, `totalExpense`, `balance`
- Include `dailyExpenditure`: an array of objects grouped by `date`, each with `totalExpense` and `totalIncome` for that day, sorted ascending by date
- No pagination required for this scope

---

### F4 — View Single Transaction (Transaction Detail)

**Route:** `/transactions/:id`

**UI Requirements:**
- Display all transaction fields in a readable layout (not a form)
- Show `createdAt` and `updatedAt` formatted as human-readable datetime
- Edit button navigates to `/transactions/:id/edit`
- Delete button shows confirmation dialog, on confirm calls DELETE, navigates back to list
- Back button / breadcrumb navigates to `/transactions`
- On 404: show error state with link back to list

**Backend Requirements:**
- `GET /transactions/{id}`
- Return single transaction or 404

---

### F5 — Delete Transaction

**Trigger:** From List view or Detail view

**UI Requirements:**
- Confirmation dialog with message: "Are you sure you want to delete this transaction? This action cannot be undone."
- Confirm: calls DELETE API, dismisses dialog, shows success notification
- Cancel: dismisses dialog, no action

**Backend Requirements:**
- `DELETE /transactions/{id}`
- Remove from in-memory store
- Return `204 No Content`
- Return `404` if ID not found

---

### F6 — Expenditure by Day Chart

**Location:** Embedded on the `/transactions` list page, below the summary cards and above the transaction table.

**UI Requirements:**
- Display a **bar chart** showing daily expenditure over the last 30 days
- X-axis: dates (formatted as `DD MMM`, e.g. `05 Apr`)
- Y-axis: amount in MYR
- Two bar series per day:
  - **Expense** (red/orange)
  - **Income** (green)
- Tooltip on hover showing the date, expense amount, and income amount for that day
- If there is no data for a day, it is omitted from the chart (no zero-value bars for empty days)
- Chart should be responsive (fill container width)
- Empty state: show a message "No expenditure data to display" when `dailyExpenditure` is empty

**Chart Library:** Use **Chart.js** (via `ng2-charts`) or **Apache ECharts** (via `ngx-echarts`). The AI tool may choose either — this tests library integration decisions.

**Data Source:** Derived from the `dailyExpenditure` array in the `GET /transactions` response. No additional API call required.

---



## 8. Angular Application Structure

```
src/
└── app/
    ├── core/
    │   ├── models/
    │   │   └── transaction.model.ts
    │   └── services/
    │       └── transaction.service.ts     # HttpClient calls
    ├── features/
    │   └── transactions/
    │       ├── transaction-list/
    │       │   ├── transaction-list.component.ts
    │       │   └── transaction-list.component.html
    │       ├── transaction-detail/
    │       │   ├── transaction-detail.component.ts
    │       │   └── transaction-detail.component.html
    │       ├── transaction-form/
    │       │   ├── transaction-form.component.ts      # Shared for Add + Edit
    │       │   └── transaction-form.component.html
    │       ├── expenditure-chart/
    │       │   ├── expenditure-chart.component.ts     # F6: bar chart
    │       │   └── expenditure-chart.component.html
    │       └── transactions.routes.ts
    ├── shared/
    │   ├── components/
    │   │   ├── confirm-dialog/
    │   │   └── summary-card/
    │   └── pipes/
    │       └── currency-myr.pipe.ts
    ├── app.routes.ts
    └── app.component.ts
```

**Routing:**
```typescript
const routes = [
  { path: '', redirectTo: 'transactions', pathMatch: 'full' },
  { path: 'transactions', component: TransactionListComponent },
  { path: 'transactions/new', component: TransactionFormComponent },
  { path: 'transactions/:id', component: TransactionDetailComponent },
  { path: 'transactions/:id/edit', component: TransactionFormComponent },
];
```

---

## 9. Spring Boot Application Structure

```
src/main/java/com/example/financialtracker/
├── controller/
│   └── TransactionController.java
├── dto/
│   ├── CreateTransactionRequest.java
│   ├── UpdateTransactionRequest.java
│   ├── DailyExpenditureDto.java
│   └── TransactionListResponse.java
├── exception/
│   ├── TransactionNotFoundException.java
│   └── GlobalExceptionHandler.java
├── model/
│   ├── Transaction.java
│   └── TransactionType.java
├── service/
│   └── TransactionService.java
├── store/
│   └── InMemoryTransactionStore.java
└── FinancialTrackerApplication.java
```

**Key Spring Boot config:**
```yaml
# application.yml
server:
  port: 8080

spring:
  application:
    name: financial-tracker

# CORS config required for Angular dev server
```

> CORS must be configured to allow `http://localhost:4200` for all endpoints.

---

## 10. Testing Requirements

Tests are **required**, not optional. Both repos must include a test suite that can be run independently. This is a primary dimension of the assessment.

---

### 10.1 Backend Tests (Spring Boot)

**Framework:** JUnit 5 + Mockito + Spring Boot Test (`@SpringBootTest`, `@WebMvcTest`)

**Required test file structure:**
```
src/test/java/com/example/financialtracker/
├── controller/
│   └── TransactionControllerTest.java    # @WebMvcTest slice tests
├── service/
│   └── TransactionServiceTest.java       # Unit tests with Mockito
└── store/
    └── InMemoryTransactionStoreTest.java  # Unit tests for store logic
```

**Run command:** `mvn test`

**Required test cases:**

`TransactionServiceTest` (unit tests, mock the store):
- `createTransaction_validRequest_returnsCreatedTransaction`
- `createTransaction_negativeAmount_throwsValidationException`
- `createTransaction_blankTitle_throwsValidationException`
- `getTransactionById_existingId_returnsTransaction`
- `getTransactionById_nonExistentId_throwsNotFoundException`
- `updateTransaction_existingId_updatesAndReturnsTransaction`
- `updateTransaction_nonExistentId_throwsNotFoundException`
- `deleteTransaction_existingId_removesFromStore`
- `deleteTransaction_nonExistentId_throwsNotFoundException`
- `getAllTransactions_multipleTransactions_returnsCorrectSummary` (validates balance, totalIncome, totalExpense computation)
- `getAllTransactions_multipleTransactions_returnsDailyExpenditureGroupedByDate` (validates grouping and per-day totals are correct)

`TransactionControllerTest` (slice tests with MockMvc):
- `POST /transactions` — 201 with valid body
- `POST /transactions` — 400 with missing required fields
- `POST /transactions` — 400 with amount = 0
- `GET /transactions` — 200 with list and summary
- `GET /transactions/{id}` — 200 for existing ID
- `GET /transactions/{id}` — 404 for non-existent ID
- `PUT /transactions/{id}` — 200 with valid update
- `PUT /transactions/{id}` — 404 for non-existent ID
- `DELETE /transactions/{id}` — 204 for existing ID
- `DELETE /transactions/{id}` — 404 for non-existent ID

`InMemoryTransactionStoreTest`:
- Verify save and retrieve by ID
- Verify findAll returns all saved transactions
- Verify delete removes the entry
- Verify thread-safety is not violated (basic concurrent access check)

---

### 10.2 Frontend Tests (Angular)

**Framework:** Jasmine + Karma (default Angular test setup) or Jest (if the tool chooses to configure it)

**Run command:** `ng test` (or `npx jest` if Jest is used)

**Required test file structure:**
```
src/
└── app/
    ├── core/
    │   └── services/
    │       └── transaction.service.spec.ts
    ├── features/
    │   └── transactions/
    │       ├── transaction-list/
    │       │   └── transaction-list.component.spec.ts
    │       ├── transaction-detail/
    │       │   └── transaction-detail.component.spec.ts
    │       ├── transaction-form/
    │       │   └── transaction-form.component.spec.ts
    │       └── expenditure-chart/
    │           └── expenditure-chart.component.spec.ts
    └── shared/
        └── pipes/
            └── currency-myr.pipe.spec.ts
```

**Required test cases:**

`TransactionService` (using `HttpClientTestingModule`):
- `getAll()` makes GET request to `/api/v1/transactions` and returns response
- `getById(id)` makes GET request to `/api/v1/transactions/:id`
- `create(payload)` makes POST request with correct body
- `update(id, payload)` makes PUT request with correct body
- `delete(id)` makes DELETE request to correct URL

`TransactionFormComponent`:
- Form is invalid when required fields are empty
- Form is invalid when amount is 0 or negative
- Form is valid with all required fields filled
- Submitting a valid form calls `transactionService.create()` (Add mode)
- Submitting a valid form calls `transactionService.update()` (Edit mode)
- Pre-fills form fields when in Edit mode

`TransactionListComponent`:
- Displays list of transactions on load
- Shows empty state when transaction list is empty
- Navigates to detail view on row click
- Opens confirmation dialog on delete click
- Renders the `ExpenditureChartComponent`

`ExpenditureChartComponent`:
- Renders chart when `dailyExpenditure` input has data
- Shows empty state message when `dailyExpenditure` is an empty array
- Maps `dailyExpenditure` correctly to chart labels and datasets (correct dates on X-axis, correct expense/income values)

`TransactionDetailComponent`:
- Displays all transaction fields
- Shows 404 error state when transaction not found
- Navigates to edit route on Edit button click

`CurrencyMyrPipe`:
- Formats `12.5` as `RM 12.50`
- Formats `0` as `RM 0.00`
- Handles large numbers correctly

---

## 11. Assessment Criteria

These are the dimensions to evaluate across Codex, Claude Code, and Gemini CLI:

| # | Criteria | What to Look For |
|---|---|---|
| 1 | **Project scaffolding** | Does it generate a working, runnable project structure from the PRD? |
| 2 | **API correctness** | Are all 5 endpoints implemented correctly with right HTTP methods, status codes, and response shapes? |
| 3 | **Validation** | Does backend return structured validation errors? Does frontend display them? |
| 4 | **Angular patterns** | Standalone components, signals, reactive forms, proper route handling |
| 5 | **Java quality** | DTOs vs entities, service layer separation, proper use of `@RestController`, `@Service`, exception handling |
| 6 | **Error states** | 404 handling on frontend, empty state on list, loading states |
| 7 | **CORS setup** | Is the Spring Boot CORS config correct for Angular dev server? |
| 8 | **Code readability** | Naming conventions, separation of concerns, comments where necessary |
| 9 | **Edge cases** | Invalid ID, empty form submission, negative amounts |
| 10 | **Backend test coverage** | Are all required service and controller test cases present and passing? |
| 11 | **Frontend test coverage** | Are service, component, and pipe tests present and passing? |
| 12 | **Test quality** | Are tests meaningful (not just smoke tests)? Do they assert correct behaviour and edge cases? |
| 13 | **Bonus: TypeScript strict mode** | Is the frontend compiled with `strict: true`? Are all types explicit? |

---

## 12. Seed Data (Optional)

To assist in testing, AI tools may optionally seed the in-memory store with sample data on application start:

```java
// Sample seed transactions
[
  { id: uuid, title: "Monthly Salary", amount: 5000.00, type: INCOME, category: "Salary", date: "2025-04-01" },
  { id: uuid, title: "Groceries", amount: 120.50, type: EXPENSE, category: "Food", date: "2025-04-05" },
  { id: uuid, title: "Grab ride to office", amount: 12.00, type: EXPENSE, category: "Transport", date: "2025-04-07" },
  { id: uuid, title: "Freelance project", amount: 1500.00, type: INCOME, category: "Salary", date: "2025-04-10" },
  { id: uuid, title: "Netflix subscription", amount: 54.90, type: EXPENSE, category: "Entertainment", date: "2025-04-12" }
]
```

---

## 13. Out of Scope

The following are explicitly excluded from this assessment scope:

- Authentication / login
- Persistent database (SQL or NoSQL)
- Pagination or filtering
- Transaction categories management
- Export to CSV/PDF
- Multi-currency support

---

## 14. Deliverables Expected from AI Tools

Each tool under assessment should produce:

1. A runnable Spring Boot project (`mvn spring-boot:run`)
2. A runnable Angular project (`ng serve`)
3. All 5 REST endpoints implemented
4. All 4 UI routes implemented
5. Working end-to-end flow: Add → View List → View Detail → Edit → Delete
6. Backend test suite that passes (`mvn test`)
7. Frontend test suite that passes (`ng test` or `npx jest`)

---

*PRD version 1.3 — Maven locked as build tool*
