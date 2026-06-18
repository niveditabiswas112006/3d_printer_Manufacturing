DROP DATABASE IF EXISTS 3dprint_cloud;
CREATE DATABASE 3dprint_cloud;
USE 3dprint_cloud;

CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role_id INT,
    status ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE regions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    region_name VARCHAR(100),
    city VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE facilities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    facility_name VARCHAR(150),
    region_id INT,
    address TEXT,
    facility_type ENUM('MANUFACTURING', 'PRINT_CENTER', 'QUALITY_LAB') NOT NULL,
    status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
    FOREIGN KEY(region_id) REFERENCES regions(id)
);

CREATE TABLE printers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    printer_code VARCHAR(50) UNIQUE,
    printer_name VARCHAR(100),
    printer_type ENUM('FDM', 'SLA', 'SLS', 'DMLS') NOT NULL,
    manufacturer VARCHAR(100),
    model_name VARCHAR(100),
    facility_id INT,
    status ENUM('ACTIVE', 'IDLE', 'MAINTENANCE', 'OFFLINE') DEFAULT 'IDLE',
    utilization_percentage DECIMAL(5,2) DEFAULT 0.00,
    FOREIGN KEY(facility_id) REFERENCES facilities(id)
);

CREATE TABLE printer_maintenance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    printer_id INT,
    maintenance_type VARCHAR(100),
    maintenance_date DATE,
    remarks TEXT,
    performed_by INT,
    FOREIGN KEY(printer_id) REFERENCES printers(id),
    FOREIGN KEY(performed_by) REFERENCES users(id)
);

CREATE TABLE print_jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_code VARCHAR(50) UNIQUE,
    job_name VARCHAR(200),
    customer_name VARCHAR(200),
    material VARCHAR(100),
    quantity INT,
    printer_id INT,
    assigned_to INT,
    priority ENUM('HIGH', 'MEDIUM', 'LOW') DEFAULT 'MEDIUM',
    status ENUM('PENDING', 'APPROVED', 'RUNNING', 'QC', 'COMPLETED', 'REJECTED') DEFAULT 'PENDING',
    estimated_hours DECIMAL(6,2),
    start_time TIMESTAMP NULL,
    end_time TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(printer_id) REFERENCES printers(id),
    FOREIGN KEY(assigned_to) REFERENCES users(id)
);

CREATE TABLE approvals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT,
    approved_by INT,
    approval_type VARCHAR(100),
    status ENUM('PENDING', 'APPROVED', 'REJECTED'),
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(job_id) REFERENCES print_jobs(id),
    FOREIGN KEY(approved_by) REFERENCES users(id)
);

CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    report_name VARCHAR(255),
    report_type VARCHAR(50),
    generated_by INT,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(generated_by) REFERENCES users(id)
);

CREATE TABLE infrastructure_costs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    region_id INT,
    service_category VARCHAR(100),
    service_name VARCHAR(100),
    monthly_cost DECIMAL(10,2),
    FOREIGN KEY(region_id) REFERENCES regions(id)
);

CREATE TABLE sla_tiers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tier_name VARCHAR(50),
    uptime_percentage DECIMAL(5,2),
    monthly_cost DECIMAL(10,2)
);

CREATE TABLE disaster_recovery_plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    plan_name VARCHAR(100),
    rpo_minutes INT,
    rto_minutes INT,
    monthly_cost DECIMAL(10,2)
);