# StayFinder - Hotel Listing Application

A full-stack hotel directory and CRUD application built with React, Redux, Express, and PostgreSQL (using native SQL queries).

## Tech Stack

- **Frontend:** React 18, Redux Toolkit, React Router, React Helmet Async, plain HTML/CSS
- **Backend:** Node.js, Express, Multer (for local image uploads), `pg` (native SQL queries, no ORM)
- **Database:** PostgreSQL (`schema.sql` and `seed.sql` included), plus a JSON-backed dummy mode so the app can run locally without installing Postgres first

## Project Structure

```
hotel_project/
├── backend/
│   ├── data/                # Dummy JSON store used when USE_DUMMY_DB=true
│   ├── db/                  # PostgreSQL schema and seed SQL scripts
│   ├── uploads/             # Uploaded hotel images served at /uploads
│   └── src/
│       ├── config/          # Database pool and mode setup
│       ├── controllers/     # Request handlers for hotels CRUD
│       ├── middleware/      # Multer file upload and payload validation
│       ├── models/          # Native SQL queries and dummy store adapter
│       ├── routes/          # Express API routes
│       ├── app.js
│       └── server.js
└── frontend/
    └── src/
        ├── api/             # Fetch wrappers for backend endpoints
        ├── components/      # Reusable UI components (form, cards, pagination, map, modals)
        ├── pages/           # List, Add/Edit Form, and Detail pages
        └── store/           # Redux store and hotel slice
```

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
```

Copy or review `backend/.env`:

```env
PORT=5000
USE_DUMMY_DB=true

PGHOST=localhost
PGPORT=5432
PGDATABASE=hotel_db
PGUSER=postgres
PGPASSWORD=postgres
```

By default, `USE_DUMMY_DB=true` reads and writes to `backend/data/hotels.json` with 8 pre-seeded hotels and local images in `backend/uploads/`.

Start the API server:

```bash
npm run dev
```

The backend runs on `http://localhost:5000`.

### 2. Switching to PostgreSQL (Optional)

If you have PostgreSQL running locally:

1. Create a database (e.g. `hotel_db`).
2. Run the table and seed scripts:
   ```bash
   psql -U postgres -d hotel_db -f backend/db/schema.sql
   psql -U postgres -d hotel_db -f backend/db/seed.sql
   ```
3. Set `USE_DUMMY_DB=false` and your database credentials in `backend/.env`.
4. Restart the backend server. All database operations in `backend/src/models/hotelModel.js` execute parameterized native SQL queries via `pg`.

### 3. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:3000`.

## Implemented Features

- **Add / Edit Hotel Form:** One reusable `HotelForm` component handles both creating and editing hotels with client-side and server-side validation, file upload preview, and optional browser Geolocation autofill for coordinates.
- **Hotel List Page:** Card-based responsive layout showing image, title, price, coordinates, and a short description snippet. Includes title search, min/max price filtering, and `limit` / `offset` pagination.
- **Delete Confirmation & Popup:** Confirms before deleting a record, removes the linked image file from the server, and shows a confirmation popup after deletion.
- **Hotel Detail Page & Map:** Clicking a hotel card opens its detail view with full description, pricing, an embedded OpenStreetMap pin for the hotel's latitude and longitude, and browser Geolocation distance calculation.
- **SEO & Accessibility:** Dynamic page titles and meta descriptions via `react-helmet-async`, plus descriptive `alt` attributes on images.

## API Endpoints

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/hotels` | Fetch paginated hotels. Supports `title`, `minPrice`, `maxPrice`, `limit`, `offset`. |
| `GET` | `/api/hotels/:id` | Fetch a single hotel by ID. |
| `POST` | `/api/hotels` | Create a hotel (`multipart/form-data` with `image`, `title`, `description`, `latitude`, `longitude`, `price`). |
| `PUT` | `/api/hotels/:id` | Update a hotel by ID (`image` is optional when editing). |
| `DELETE` | `/api/hotels/:id` | Delete a hotel by ID and remove its image from `uploads/` (pass `?deleteImage=false` to keep the file). |
