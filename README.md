# Mobility Operations & Sales Analysis — Live Excel BI Dashboard

An interactive, web-based **Live Excel Analytics Dashboard** tailored for a **Mobility, Sales & Fleet Operations Data Analyst Portfolio** (corporate vehicle rental, logistics fleet, daily charter, and driver services).

Designed with a warm, editorial Scandinavian-inspired business intelligence aesthetic (`#F7F5F0` Alabaster canvas, `#1E2F26` Deep Pine Charcoal header/status bar, `#2D5A47` Deep Sage Pine, `#C86D44` Warm Terracotta, and `#D4A359` Muted Brass Gold).

## Key Features

- **180-Record Transactional Dataset (Jan 2025 – Dec 2026):** Deterministic dataset covering 6 Indonesian branches (`Jakarta`, `Surabaya`, `Bandung`, `Medan`, `Semarang`, `Makassar`), 4 service lines, 4 vehicle categories, and 4 order statuses.
- **100% Interactive Excel Slicers:** Multi-select slicers for **Branch / Region**, **Service Line**, **Vehicle Category**, and **Order Status** with per-slicer *Clear Filter* and global *Reset All Slicers* controls. Every KPI card, chart, pivot table, and bottom status bar metric recalculates in real time.
- **5-Sheet Excel Workbook Navigation:**
  1. `Executive Overview` — 8 KPI cards, 4 interactive slicers, and 4 Recharts visualizations (24-month trend area chart, service line donut chart, branch revenue column chart, and vehicle utilization column chart).
  2. `Sales & Revenue Trend` — YoY (2025 vs 2026) comparison, Revenue vs Operating Cost & Gross Profit chart, and Service Line unit economics pivot table.
  3. `Fleet & SLA Operations` — Order status distribution, On-Time SLA compliance by branch, units booked by vehicle category, and regional operations matrix.
  4. `Data Cleaning & Raw Data` — Power Query / Excel hygiene audit badges (`0 Duplicate IDs`, `Standardized YYYY-MM-DD Dates`, `XLOOKUP Branch Mapping Applied`, `Null Values Handled`), searchable ledger, and **Export Cleaned CSV**.
  5. `Key Business Insights` — Dynamic analytical insight cards and actionable recommendations driven by the active slicer state.
- **Live Excel Controls:** Header controls for **Lock Interaction**, **Scale (80%–120% + Reset)**, and **Full Screen**, plus a live bottom Excel status bar (`Ready`, `Filtered Rows`, `Average`, `Sum`).

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4
- **Charts:** Recharts (`ResponsiveContainer`)
- **Icons:** Lucide React

## Getting Started

```bash
npm install
npm run dev
```

### Production Build

```bash
npm run build
```
