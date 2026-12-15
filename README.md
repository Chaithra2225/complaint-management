# ComplainCare

A full-stack community complaint management dashboard for submitting, tracking, and resolving civic issues with a clean admin workflow.

> Built with Node.js, Express, and vanilla JavaScript — lightweight, easy to run, and easy to extend.

## Overview

ComplainCare provides a single place for community members to report issues and for administrators to manage resolution progress. It includes a modern dashboard UI with dark/light theme support, real-time status tracking, search and filtering, and a simple REST API backed by local JSON storage.

## Key Features

- **Complaint submission** — Capture issue title, reporter name, category, priority, and description through a structured form.
- **Live status tracking** — Track each complaint by its unique Complaint ID through a clear workflow: `Pending` → `In Progress` → `Resolved`.
- **Dashboard analytics** — View total, pending, in-progress, and resolved counts with a resolution pipeline and category breakdown.
- **Search & filters** — Quickly find complaints by ID, title, reporter, category, or description, and filter by status.
- **Admin console** — Update complaint status or remove invalid/duplicate entries from the dashboard.
- **Dark & light themes** — Theme toggle with persistence via `localStorage` and system preference detection.
- **REST API** — Simple Express API for listing, creating, updating, and deleting complaints.
- **Responsive UI** — Works across desktop and mobile screen sizes.

## Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript |
| Backend    | Node.js, Express 5 |
| Storage    | Local JSON file (`complaints.json`, auto-created at runtime) |
| Styling    | Custom CSS design tokens (`themes.css`) + dashboard styles (`style.css`) |

## Project Structure

```text
.
├── index.html        # Dashboard layout (sidebar, KPIs, forms, admin console)
├── style.css         # Component and layout styles
├── themes.css        # Dark/light theme design tokens
├── dashboard.js      # Theme, navigation, toasts, and analytics rendering
├── script.js         # Complaint form, tracking, filtering, and API integration
├── server.js         # Express REST API and static file server
├── package.json      # Project metadata and scripts
├── .gitignore        # Ignored files (node_modules, local data, logs)
└── complaints.json   # Local data store (generated at runtime, not committed)
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- npm (included with Node.js)

### Installation

```bash
git clone https://github.com/chandanashivakumar1916-cyber/complaint-management.git
cd complaint-management
npm install
```

### Run Locally

```bash
npm start
```

The app will be available at **http://localhost:3000**.

## API Reference

Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/complaints` | Get all complaints |
| `POST` | `/api/complaints` | Create a new complaint |
| `PUT` | `/api/complaints/:id` | Update a complaint (status / handler details) |
| `DELETE` | `/api/complaints/:id` | Delete a complaint |

### Create a complaint

**POST** `/api/complaints`

```json
{
  "title": "Street light not working",
  "name": "Jane Doe",
  "description": "The street light near the park entrance has been out for 3 days.",
  "category": "Electricity",
  "priority": "High"
}
```

### Update a complaint

**PUT** `/api/complaints/:id`

```json
{
  "status": "In Progress",
  "handlerName": "Alex Smith",
  "handlerEmail": "alex@example.com"
}
```

> Valid statuses: `Pending`, `In Progress`, `Resolved`.

## Data Model

Each complaint record is stored in `complaints.json` with fields such as:

```json
{
  "id": "CMP-1710000000000",
  "title": "Water leakage",
  "name": "Resident Name",
  "description": "Issue details...",
  "category": "Water",
  "priority": "Medium",
  "status": "Pending",
  "handlerName": "",
  "handlerEmail": "",
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z"
}
```

## Usage

1. Open the dashboard and submit a complaint from the **Submit Complaint** section.
2. Copy the generated **Complaint ID** (e.g., `CMP-...`).
3. Use **Track Status** to check the current progress of the complaint.
4. Administrators can review all complaints in **All Complaints / Admin Console** and update status or remove entries.

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start the Express server on port 3000 (or `PORT` env var) |

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Port the server listens on |

## Notes

- `complaints.json` is created automatically on first run and is ignored by Git to avoid committing local/test data.
- `node_modules/` is ignored by Git.
- This project uses a file-based JSON store for simplicity. For production use, consider migrating to a database (e.g., SQLite/PostgreSQL/MongoDB) and adding authentication for admin actions.

## Roadmap

- [ ] Persist data in a database
- [ ] Authentication & role-based access for admin actions
- [ ] Email/SMS notifications on status updates
- [ ] File/image attachments for complaints
- [ ] Automated tests and CI

## Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License. See the `package.json` file for details.
