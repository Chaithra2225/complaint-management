# ComplainCare — Community Complaint Management Dashboard

A full-stack community complaint management portal with an aesthetic analytics dashboard, **Dark & Light theme** switching, live status tracking, and an admin workflow console.

## Features

- **Dark & Light Themes**: Seamless theme toggle (`themes.css`) with `localStorage` persistence and system preference detection.
- **Dashboard Analytics**: Live KPI cards (Total, Pending, In Progress, Resolved), resolution pipeline bar, and category breakdown.
- **Submit & Track Complaints**: Submit categorized, prioritized issues and track them via a 3-step visual timeline (`Pending` → `In Progress` → `Resolved`).
- **Search & Status Filters**: Instant search across Complaint ID, title, reporter, category, and description.
- **Admin Console**: Update complaint workflow statuses or delete resolved/invalid entries with non-blocking toast notifications.

## Project Structure

- `index.html` — Dashboard layout, navigation sidebar, KPI grid, forms, and admin console
- `themes.css` — Design tokens for Dark and Light themes
- `style.css` — Responsive dashboard styling and component styles
- `dashboard.js` — Theme manager, toast notifications, navigation, and analytics rendering
- `script.js` — Core complaint submission, tracking, filtering, and API calls
- `server.js` — Express REST API and static asset server (`GET`, `POST`, `PUT`, `DELETE`)
- `complaints.json` — Local JSON data store

## Getting Started

```bash
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.
