# Architecture Documentation

## Overview
The 3DPrint Additive Manufacturing Cloud is a modern three-tier application built using cloud-native principles.

## Components

1. **Frontend (React.js + Vite + Tailwind CSS)**
   - Deployed as a static application (via Nginx in Docker).
   - Handles the presentation layer and user interactions.
   - Communicates with the backend via RESTful APIs.

2. **Backend (Node.js + Express.js)**
   - Serves as the API gateway and business logic handler.
   - Connects to the MySQL database via `mysql2/promise`.
   - Secures endpoints using JWT authentication and custom RBAC middleware.
   - Handles PDF/CSV generation.

3. **Database (MySQL 8)**
   - Relational database storing users, facilities, printers, jobs, and audits.
   - Seeded with comprehensive mock data.

4. **DevOps & Monitoring**
   - Containerized using Docker Compose.
   - Prometheus scrapes metrics from Node-Exporter and cAdvisor.
   - Grafana visualizes the infrastructure and application metrics.

5. **Infrastructure (Terraform)**
   - AWS VPC with Public and Private Subnets.
   - EC2 instance running Docker.
   - Security Groups locking down access (80, 443, 22).

## High-Level Architecture Diagram
\`\`\`mermaid
graph TD;
    Client[Web Browser] -->|HTTP/HTTPS| Nginx[Nginx Web Server]
    Nginx -->|Serves Static Files| ReactFrontend[React.js Frontend]
    ReactFrontend -->|REST API| NodeBackend[Node.js Backend]
    NodeBackend -->|SQL| MySQL[MySQL Database]
    Prometheus[Prometheus] -->|Scrapes Metrics| NodeBackend
    Grafana[Grafana] -->|Reads Metrics| Prometheus
\`\`\`
