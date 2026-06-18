# 🌐 3DPrint Additive Manufacturing Cloud Platform

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-blue?style=for-the-badge" alt="Version 1.0.0">
  <img src="https://img.shields.io/badge/license-MIT-green?style=for-the-badge" alt="License MIT">
  <img src="https://img.shields.io/badge/build-passing-brightgreen?style=for-the-badge" alt="Build Status">
</p>

An enterprise-grade, cloud-native SaaS platform designed to manage and orchestrate additive manufacturing operations across multiple global regions, facilities, and active industrial printer fleets.

---

## 🛠️ Tech Stack & Language Badges

### Frontend
![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![CSS3](https://img.shields.io/badge/css3-%231572B6.svg?style=for-the-badge&logo=css3&logoColor=white)

### Backend & Database
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB)
![MySQL](https://img.shields.io/badge/mysql-%2300f.svg?style=for-the-badge&logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)

### DevOps & Monitoring
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![Prometheus](https://img.shields.io/badge/Prometheus-E6522C?style=for-the-badge&logo=Prometheus&logoColor=white)
![Grafana](https://img.shields.io/badge/grafana-%23F46800.svg?style=for-the-badge&logo=grafana&logoColor=white)
![Terraform](https://img.shields.io/badge/terraform-%235835CC.svg?style=for-the-badge&logo=terraform&logoColor=white)

---

## ✨ Features

- 🔐 **Role-Based Access Control (RBAC)**: Tailored workflows for **Admin**, **Manager**, **Operator**, **Executive**, and **Auditor** roles.
- 🏢 **Multi-Facility Management**: Deploy, configure, and monitor FDM, SLA, SLS, and DMLS industrial printers across different geographical regions.
- ⚙️ **Workflow Orchestration Engine**: Track print jobs in real-time through standard stages: `Pending` ➔ `Approved` ➔ `Running` ➔ `QC (Quality Control)` ➔ `Completed`.
- 📊 **Executive & System Analytics**: Interactive dashboards rendered via Recharts, monitoring production volumes, costs, system uptime, and utilization rates.
- 📥 **Interactive Reports**: Download complete CSV and formatted PDF summaries of fleet operations.
- 📈 **Infrastructure & Monitoring**: Automatic system metrics extraction using Prometheus coupled with real-time Grafana dashboards.

---

## ⚡ Quick Start

### 📦 Deploying via Docker Compose (Recommended)

Start the entire application stack (Frontend, Backend API, MySQL, Prometheus, Grafana) with a single command:

```bash
docker compose up -d
```

#### 🚪 Port Bindings
* 💻 **Frontend**: [http://localhost:5173](http://localhost:5173)
* ⚙️ **Backend API**: [http://localhost:5000/api](http://localhost:5000/api) (Host mapping: `5002` ➔ container port `5001`)
* 📊 **Grafana Dashboard**: [http://localhost:3000](http://localhost:3000)
* 📡 **Prometheus Console**: [http://localhost:9090](http://localhost:9090)

---

## 🔑 Demo Access Credentials

Use the following logins to test different RBAC role views:

| Role | Username | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@3dprint.com` | `123456` | Full CRUD, user directory controls, monitoring |
| **Manager** | `manager@3dprint.com` | `123456` | Job approval, fleet updates, CSV/PDF reports |
| **Operator** | `operator@3dprint.com` | `123456` | Job dispatch, print pipeline progression |
| **Executive** | `executive@3dprint.com` | `123456` | Cost charts, regional metrics, read-only stats |

---

## 📁 Project Structure

```
├── backend/            # Express.js REST API server
├── frontend/           # React.js client interface
├── database/           # MySQL database schema & seed scripts
├── docker/             # Docker configuration files
├── monitoring/         # Prometheus configurations & Grafana provisions
├── terraform/          # AWS Cloud Infrastructure scripts
└── scripts/            # Helper deployment/backup bash utilities
```

For detailed architectural details and API endpoints, check out the documentation files inside [docs/](file:///Users/niveditabiswas/3dprint-cloud-platform/docs) directory.
