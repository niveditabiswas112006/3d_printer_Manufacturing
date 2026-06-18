# API Documentation

## Authentication
- `POST /api/auth/login` - Authenticate user
- `GET /api/auth/me` - Get current user

## Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## Regions
- `GET /api/regions` - List regions
- `POST /api/regions` - Add region
- `PUT /api/regions/:id` - Update region
- `DELETE /api/regions/:id` - Delete region

## Facilities
- `GET /api/facilities` - List facilities
- `POST /api/facilities` - Add facility
- `PUT /api/facilities/:id` - Update facility
- `DELETE /api/facilities/:id` - Delete facility

## Printers
- `GET /api/printers` - List printers
- `POST /api/printers` - Add printer
- `PUT /api/printers/:id` - Update printer
- `DELETE /api/printers/:id` - Delete printer

## Jobs
- `GET /api/jobs` - List jobs
- `POST /api/jobs` - Add job
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job
- `POST /api/jobs/:id/approve` - Approve/Reject job

## Dashboards
- `GET /api/dashboard/admin` - Admin metrics
- `GET /api/dashboard/manager` - Manager metrics
- `GET /api/dashboard/operator` - Operator metrics
- `GET /api/dashboard/executive` - Executive metrics

## Analytics
- `GET /api/analytics` - Get charting data
- `GET /api/analytics/report/pdf` - Download PDF report
- `GET /api/analytics/report/csv` - Download CSV report
