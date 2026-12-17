# Parking Reservation System

A full-stack parking reservation application built as a university thesis project. Registered users can search parking facilities, reserve available parking spaces for their vehicles, pay through Stripe Checkout, and manage or cancel their reservations.

## Features

- User registration, login, and JWT-based authentication
- User profile and vehicle management
- Parking-facility and area search
- Facility details, images, and available parking-space lookup
- Reservation creation with time-range and availability validation
- Ten-minute pending-payment reservation holds
- Stripe Checkout payments and Stripe webhook processing
- Reservation cancellation with Stripe refunds
- Reservation and payment status tracking
- Email notifications for upcoming reservations and parking expiration through Mailtrap
- Administrator interface for adding areas, parking facilities, and facility images
- Scheduled expiration of unpaid reservation holds

## Technology stack

### Backend

- Java 17 and Spring Boot 4.1.1
- Spring MVC, Spring Security, Spring Data JPA, and Hibernate
- PostgreSQL 16 and Flyway migrations
- JWT authentication
- Stripe Java SDK 34.2.0
- Mailtrap Java SDK
- Maven

### Frontend

- React, Vite, React Router, and Tailwind CSS
- Leaflet and React Leaflet

The frontend is built into `src/main/resources/static`, so Spring Boot can serve the compiled web application. During development, Vite can run separately on port `5173` and proxy API requests to the backend.

## Requirements

- Java 17 or newer
- Docker and Docker Compose
- Node.js and npm
- Stripe test account and API keys for payment functionality

## Configuration

The included Docker Compose configuration creates the PostgreSQL database expected by `src/main/resources/application.properties`.

| Variable | Purpose | Default |
| --- | --- | --- |
| `STRIPE_SECRET_KEY` | Stripe server-side API key | required for Stripe API calls |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | required for webhook verification |
| `MAILTRAP_TOKEN` | Mailtrap API token | empty |
| `MAILTRAP_SANDBOX` | Use a Mailtrap sandbox | `true` |
| `MAILTRAP_SANDBOX_ID` | Mailtrap sandbox ID | `0` |
| `MAIL_FROM` | Notification sender address | `no-reply@parking.local` |
| `ADMIN_USERNAME` | Initial administrator username | `admin` |
| `ADMIN_INITIAL_PASSWORD` | Initial administrator password | required |
| `UPLOAD_DIR` | Facility-image storage directory | `uploads/facilities` |
| `APP_PUBLIC_BASE_URL` | Public backend URL for uploaded images | `http://localhost:8083` |

The frontend URL defaults to `http://localhost:5173`, and the backend listens on port `8083`.

## Running the application

### 1. Start PostgreSQL

From the project root:

```bash
docker compose up -d postgres
```

This starts PostgreSQL on `localhost:5432` with database `parking`, username `postgres`, and password `postgres`.

### 2. Start the backend

Set the required environment variables. In PowerShell:

```powershell
$env:STRIPE_SECRET_KEY="sk_test_..."
$env:STRIPE_WEBHOOK_SECRET="whsec_..."
$env:ADMIN_INITIAL_PASSWORD="change-this-password"
```

Then run:

```powershell
./mvnw.cmd spring-boot:run
```

The backend is available at `http://localhost:8083`. Flyway applies migrations on startup. If the configured admin username does not exist, an administrator account is created from `ADMIN_USERNAME` and `ADMIN_INITIAL_PASSWORD`.

### 3. Run the frontend in development mode

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies the application API paths to the backend.

### 4. Build and serve the frontend through Spring Boot

```bash
cd frontend
npm install
npm run build
```

Then start the backend and open `http://localhost:8083`.

## Stripe webhooks

Stripe sends events to `POST http://<public-backend-url>/webhook/payment`. For local development, expose port `8083` with a Stripe-supported forwarding tool or secure tunnel, then set `STRIPE_WEBHOOK_SECRET` to that endpoint's signing secret. Payment confirmation and refund status come from verified Stripe webhooks; the browser success page is informational.

## Testing

Run the backend test suite with:

```bash
./mvnw test
```

The repository includes application-context, entity, and PostgreSQL repository tests. Docker must be available for the Testcontainers-based repository tests.

## Useful URLs

- Frontend development server: `http://localhost:5173`
- Spring Boot application: `http://localhost:8083`
- pgAdmin, when started with `docker compose up -d`: `http://localhost:5050`
- pgAdmin credentials: `admin@example.com` / `admin`

## Project documentation

- API specification: [`docs/openapi.yaml`](docs/openapi.yaml)
- Database schema: [`docs/database/database-schema.png`](docs/database/database-schema.png)
- Stripe integration: [`docs/stripe-integration.md`](docs/stripe-integration.md)
