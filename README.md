# 3DPrint Additive Manufacturing Cloud

This is a complete enterprise-grade cloud platform for managing an additive manufacturing organization across multiple regions and facilities.

## Features
- **Role-Based Access Control**: Admins, Managers, Operators, Executives, and Auditors have tailored views.
- **Facility & Printer Management**: Manage FDM, SLA, SLS, and DMLS printers across different regions.
- **Print Job Workflow Engine**: Track jobs from Pending -> Approved -> Running -> QC -> Completed.
- **Analytics & Dashboards**: Built with Recharts for visual insights into production.
- **Reporting**: PDF and CSV exports for analytics.
- **Infrastructure & Monitoring**: Deployed with Docker Compose, monitored with Prometheus & Grafana. AWS deployment via Terraform.

## Tech Stack
- Frontend: React.js, Vite, Tailwind CSS, React Router, Recharts
- Backend: Node.js, Express, MySQL 8, JWT Auth, PDFKit, json2csv
- DevOps: Docker, Docker Compose, Prometheus, Grafana
- Infrastructure: Terraform (AWS EC2, VPC, Security Groups)

## Quick Start (Docker)

1. Clone the repository
2. Run `docker compose up -d` in the root directory.
3. Access Frontend at `http://localhost:5173`
4. Access Backend API at `http://localhost:5000`
5. Access Grafana at `http://localhost:3000`

### Demo Accounts
- admin@3dprint.com / 123456
- manager@3dprint.com / 123456
- operator@3dprint.com / 123456
- executive@3dprint.com / 123456

For full deployment and API documentation, check the `docs/` folder.
