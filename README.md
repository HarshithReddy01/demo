# Email Task Dashboard — Sterling Trustees LLC

A fully interactive, single-page email task dashboard built with React + TypeScript + Tailwind CSS + Lucide React icons. All data is hardcoded mock data; no external API calls.

## Features

- Top bar with title, current user, last-synced timestamp and a Sync Now button
- Live stat pills (High / Medium / Low / Total) that update as tasks are completed
- Filter pills (All / High / Medium / Low / Assigned / Complete) plus a real-time search box
- Task cards grouped by priority, with expand/collapse animation
  - Priority badge, "Assigned to you" badge, attachment chip
  - AI task summary pill
  - Expanded view shows: original body, Open in Outlook, attachments, editable AI suggested reply, To / CC / Attach PDF fields, Send / Assign to Sarah / Mark Complete actions
- Mark Complete animates the card out and moves it to the completed accordion
- Completed accordion at the bottom of the task list
- Downloaded PDF files panel grouped by Contracts / Invoices / Reports / Other
- Duplicate / superseded card shown greyed-out with explanation

## Quick start

```bash
npm install
npm run dev
```

Open the printed URL (default http://localhost:5173) in your browser.

## Tech stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3
- Lucide React icons

## Project layout

```
src/
  App.tsx       Entire interactive dashboard (single-file component)
  main.tsx      React root
  index.css     Tailwind base + small custom layers
```
