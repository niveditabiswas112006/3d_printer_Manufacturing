USE 3dprint_cloud;

INSERT INTO roles(role_name) VALUES
('ADMIN'), ('MANAGER'), ('OPERATOR'), ('EXECUTIVE'), ('AUDITOR');

-- Password is '123456' for all users
INSERT INTO users (full_name, email, password, role_id, status) VALUES
('System Admin', 'admin@3dprint.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxep68lN4EqK51z6a', 1, 'ACTIVE'),
('Plant Manager', 'manager@3dprint.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxep68lN4EqK51z6a', 2, 'ACTIVE'),
('Floor Operator', 'operator@3dprint.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxep68lN4EqK51z6a', 3, 'ACTIVE'),
('Chief Executive', 'executive@3dprint.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxep68lN4EqK51z6a', 4, 'ACTIVE'),
('Compliance Auditor', 'auditor@3dprint.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxep68lN4EqK51z6a', 5, 'ACTIVE');

INSERT INTO regions (region_name, city) VALUES
('Mumbai Region', 'Mumbai'),
('Pune Region', 'Pune'),
('Delhi Region', 'Delhi'),
('Bangalore Region', 'Bangalore');

INSERT INTO facilities (facility_name, region_id, address, facility_type, status) VALUES
('Mumbai Central Hub', 1, 'Andheri East, Mumbai', 'MANUFACTURING', 'ACTIVE'),
('Pune Print Farm', 2, 'Hinjewadi, Pune', 'PRINT_CENTER', 'ACTIVE'),
('Delhi Quality Lab', 3, 'Okhla, Delhi', 'QUALITY_LAB', 'ACTIVE'),
('Bangalore Tech Center', 4, 'Electronic City, Bangalore', 'MANUFACTURING', 'ACTIVE');

INSERT INTO printers (printer_code, printer_name, printer_type, manufacturer, model_name, facility_id, status, utilization_percentage) VALUES
('PR-MUM-01', 'Alpha FDM-1', 'FDM', 'UltiMaker', 'S5', 1, 'ACTIVE', 75.5),
('PR-MUM-02', 'Beta SLA-1', 'SLA', 'Formlabs', 'Form 3', 1, 'ACTIVE', 60.0),
('PR-PUN-01', 'Gamma SLS-1', 'SLS', 'EOS', 'Formiga P110', 2, 'IDLE', 0.0),
('PR-DEL-01', 'Delta DMLS-1', 'DMLS', 'EOS', 'M290', 3, 'MAINTENANCE', 0.0),
('PR-BLR-01', 'Epsilon FDM-1', 'FDM', 'Stratasys', 'F370', 4, 'ACTIVE', 85.0);

INSERT INTO printer_maintenance (printer_id, maintenance_type, maintenance_date, remarks, performed_by) VALUES
(4, 'Routine Check', '2023-10-15', 'Laser calibration needed.', 3),
(3, 'Part Replacement', '2023-10-10', 'Replaced powder recoater.', 3);

INSERT INTO print_jobs (job_code, job_name, customer_name, material, quantity, printer_id, assigned_to, priority, status, estimated_hours) VALUES
('JOB-1001', 'Automotive Prototype', 'Tata Motors', 'ABS', 5, 1, 3, 'HIGH', 'RUNNING', 12.5),
('JOB-1002', 'Dental Models', 'Smile Clinic', 'Dental Resin', 50, 2, 3, 'MEDIUM', 'COMPLETED', 8.0),
('JOB-1003', 'Aerospace Bracket', 'ISRO', 'Titanium', 2, 4, 3, 'HIGH', 'PENDING', 24.0);

INSERT INTO approvals (job_id, approved_by, approval_type, status, remarks) VALUES
(1, 2, 'MANAGER_APPROVAL', 'APPROVED', 'Approved for high priority execution.'),
(2, 2, 'MANAGER_APPROVAL', 'APPROVED', 'Routine job.'),
(3, 2, 'MANAGER_APPROVAL', 'PENDING', 'Waiting for material check.');

INSERT INTO infrastructure_costs (region_id, service_category, service_name, monthly_cost) VALUES
(1, 'Compute', 'EC2 Instances', 500.00),
(1, 'Storage', 'S3 Buckets', 150.00),
(2, 'Compute', 'EC2 Instances', 300.00);

INSERT INTO sla_tiers (tier_name, uptime_percentage, monthly_cost) VALUES
('Standard', 99.0, 100.00),
('Premium', 99.9, 500.00),
('Enterprise', 99.99, 1500.00);

INSERT INTO disaster_recovery_plans (plan_name, rpo_minutes, rto_minutes, monthly_cost) VALUES
('Basic', 1440, 1440, 200.00),
('Standard', 60, 240, 1000.00),
('Mission Critical', 5, 15, 5000.00);
