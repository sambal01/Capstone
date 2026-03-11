-- Clinic Monitoring and Automated Medical Record System
-- MySQL schema + mock seed data for Colegio de Montalban

CREATE DATABASE IF NOT EXISTS clinic_monitoring_db;
USE clinic_monitoring_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS observation_notes;
DROP TABLE IF EXISTS observation_sessions;
DROP TABLE IF EXISTS scheduled_reports;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS certificates;
DROP TABLE IF EXISTS certificate_templates;
DROP TABLE IF EXISTS activities;
DROP TABLE IF EXISTS medicine_movements;
DROP TABLE IF EXISTS treatments;
DROP TABLE IF EXISTS admissions;
DROP TABLE IF EXISTS beds;
DROP TABLE IF EXISTS medicines;
DROP TABLE IF EXISTS illness_statistics;
DROP TABLE IF EXISTS settings;
DROP TABLE IF EXISTS password_change_codes;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS students;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(30) NOT NULL UNIQUE,
  patient_category ENUM('Student','Instructor','Admin Staff','School Staff') NOT NULL DEFAULT 'Student',
  full_name VARCHAR(120) NOT NULL,
  grade_level VARCHAR(20) NOT NULL DEFAULT 'N/A',
  section VARCHAR(40) NOT NULL DEFAULT 'N/A',
  age INT NOT NULL,
  gender VARCHAR(20) NOT NULL DEFAULT 'N/A',
  contact_no VARCHAR(40) NOT NULL,
  medical_history TEXT NOT NULL,
  is_deleted TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  staff_id VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  role ENUM('admin','staff') NOT NULL,
  contact_no VARCHAR(40) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  schedule VARCHAR(120) NOT NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  password VARCHAR(255) NOT NULL,
  profile_photo LONGTEXT NULL,
  created_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE password_change_codes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  code_hash VARCHAR(64) NOT NULL,
  email_snapshot VARCHAR(120) NOT NULL,
  sent_to_email VARCHAR(120) NOT NULL,
  expires_at DATETIME NOT NULL,
  attempt_count INT NOT NULL DEFAULT 0,
  verified_token_hash VARCHAR(64) NULL,
  verified_until DATETIME NULL,
  is_used TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  CONSTRAINT fk_password_change_codes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_password_change_codes_user (user_id, is_used, created_at),
  INDEX idx_password_change_codes_expiry (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE beds (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bed_number VARCHAR(20) NOT NULL UNIQUE,
  status ENUM('available','occupied','critical') NOT NULL DEFAULT 'available',
  current_admission_id INT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE admissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  bed_id INT NOT NULL,
  admitted_by INT NULL,
  assigned_nurse_id INT NULL,
  admission_time DATETIME NOT NULL,
  discharge_time DATETIME NULL,
  chief_complaint VARCHAR(255) NOT NULL,
  status ENUM('under_observation','admitted','critical','transferred','referred','discharged') NOT NULL DEFAULT 'under_observation',
  temperature DECIMAL(4,1) NOT NULL,
  blood_pressure VARCHAR(20) NOT NULL,
  heart_rate INT NOT NULL,
  respiratory_rate INT NOT NULL DEFAULT 20,
  oxygen_saturation INT NOT NULL,
  notes TEXT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_admissions_student FOREIGN KEY (student_id) REFERENCES students(id),
  CONSTRAINT fk_admissions_bed FOREIGN KEY (bed_id) REFERENCES beds(id),
  CONSTRAINT fk_admissions_admitted_by FOREIGN KEY (admitted_by) REFERENCES users(id),
  CONSTRAINT fk_admissions_nurse FOREIGN KEY (assigned_nurse_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE treatments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admission_id INT NULL,
  student_id INT NOT NULL,
  nurse_id INT NULL,
  chief_complaint VARCHAR(255) NOT NULL,
  treatment_type VARCHAR(120) NOT NULL,
  treatment_given VARCHAR(255) NOT NULL,
  medicine_administered VARCHAR(120) NOT NULL,
  notes TEXT NULL,
  created_at DATETIME NOT NULL,
  CONSTRAINT fk_treatments_admission FOREIGN KEY (admission_id) REFERENCES admissions(id),
  CONSTRAINT fk_treatments_student FOREIGN KEY (student_id) REFERENCES students(id),
  CONSTRAINT fk_treatments_nurse FOREIGN KEY (nurse_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE medicines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  unit VARCHAR(20) NOT NULL,
  reorder_level INT NOT NULL DEFAULT 10,
  expiration_date DATE NOT NULL,
  supplier VARCHAR(120) NOT NULL,
  status ENUM('in_stock','low_stock','expired','inactive') NOT NULL DEFAULT 'in_stock',
  is_removed TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE medicine_movements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  medicine_id INT NOT NULL,
  movement_type ENUM('stock_in','stock_out') NOT NULL,
  quantity INT NOT NULL,
  staff_id INT NULL,
  created_at DATETIME NOT NULL,
  CONSTRAINT fk_movements_medicine FOREIGN KEY (medicine_id) REFERENCES medicines(id),
  CONSTRAINT fk_movements_staff FOREIGN KEY (staff_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE activities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  activity_type VARCHAR(60) NOT NULL,
  description VARCHAR(255) NOT NULL,
  actor_name VARCHAR(120) NOT NULL,
  created_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category ENUM('inventory','patients','observation','slips','system') NOT NULL,
  type_key VARCHAR(80) NOT NULL,
  title VARCHAR(160) NOT NULL,
  message VARCHAR(255) NOT NULL,
  ref_module VARCHAR(60) NULL,
  ref_id INT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  read_at DATETIME NULL,
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_notifications_user_read (user_id, is_read, created_at),
  INDEX idx_notifications_type_ref (type_key, ref_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE scheduled_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_key VARCHAR(100) NOT NULL UNIQUE,
  frequency ENUM('daily','weekly','monthly') NOT NULL,
  report_format ENUM('pdf','excel') NOT NULL,
  recipient_email VARCHAR(120) NOT NULL DEFAULT '',
  period_label VARCHAR(80) NOT NULL,
  summary_json LONGTEXT NOT NULL,
  generated_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL,
  INDEX idx_scheduled_reports_generated (generated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE observation_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admission_id INT NOT NULL UNIQUE,
  patient_id INT NOT NULL,
  assigned_staff_id INT NULL,
  start_time DATETIME NULL,
  duration_seconds INT NOT NULL DEFAULT 1800,
  ends_at DATETIME NULL,
  is_paused TINYINT(1) NOT NULL DEFAULT 0,
  paused_remaining_seconds INT NULL,
  status ENUM('idle','running','paused','completed','overdue','discharged','referred','follow_up') NOT NULL DEFAULT 'idle',
  notes TEXT NULL,
  timeline_json LONGTEXT NULL,
  last_notified_status VARCHAR(40) NULL,
  end_time DATETIME NULL,
  final_status ENUM('active','discharged','referred','follow_up') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_observation_admission FOREIGN KEY (admission_id) REFERENCES admissions(id),
  CONSTRAINT fk_observation_patient FOREIGN KEY (patient_id) REFERENCES students(id),
  CONSTRAINT fk_observation_staff FOREIGN KEY (assigned_staff_id) REFERENCES users(id),
  INDEX idx_observation_status (status, final_status),
  INDEX idx_observation_end (ends_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE observation_notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT NOT NULL,
  note_text TEXT NOT NULL,
  created_by INT NULL,
  created_at DATETIME NOT NULL,
  CONSTRAINT fk_observation_note_session FOREIGN KEY (session_id) REFERENCES observation_sessions(id) ON DELETE CASCADE,
  CONSTRAINT fk_observation_note_user FOREIGN KEY (created_by) REFERENCES users(id),
  INDEX idx_observation_notes_session (session_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE illness_statistics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  month_order INT NOT NULL,
  month_label VARCHAR(20) NOT NULL,
  headache INT NOT NULL,
  fever INT NOT NULL,
  stomach_ache INT NOT NULL,
  injury INT NOT NULL,
  others INT NOT NULL,
  total_cases INT NOT NULL,
  utilization_rate INT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE certificate_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  template_name VARCHAR(120) NOT NULL,
  template_body TEXT NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE certificates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  certificate_type VARCHAR(120) NOT NULL,
  content_text LONGTEXT NOT NULL,
  notes TEXT NULL,
  generated_by INT NULL,
  generated_at DATETIME NOT NULL,
  approval_status VARCHAR(20) NOT NULL DEFAULT 'approved',
  approved_by INT NULL,
  approved_at DATETIME NULL,
  CONSTRAINT fk_cert_student FOREIGN KEY (student_id) REFERENCES students(id),
  CONSTRAINT fk_cert_user FOREIGN KEY (generated_by) REFERENCES users(id),
  CONSTRAINT fk_cert_approved_by FOREIGN KEY (approved_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE settings (
  setting_key VARCHAR(80) PRIMARY KEY,
  setting_value VARCHAR(255) NOT NULL,
  updated_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Clean startup dataset (new system, no patient history yet)
INSERT INTO users (staff_id, name, role, contact_no, email, schedule, status, password, created_at) VALUES
('ADM001', 'Alice D. Cruz', 'admin', '09170000001', 'alice.cdm@clinic.local', '07:00 AM - 04:00 PM', 'active', 'password123', NOW()),
('NUR001', 'Dianne S. Flores', 'staff', '09170000004', 'dianne.f@clinic.local', '07:00 AM - 03:00 PM', 'active', 'password123', NOW()),
('NUR002', 'Erwin G. Santos', 'staff', '09170000005', 'erwin.s@clinic.local', '08:00 AM - 04:00 PM', 'active', 'password123', NOW()),
('NUR003', 'Faith L. Mendoza', 'staff', '09170000006', 'faith.m@clinic.local', '09:00 AM - 05:00 PM', 'active', 'password123', NOW());

INSERT INTO beds (id, bed_number, status, current_admission_id) VALUES
(1, 'Bed 1', 'available', NULL),
(2, 'Bed 2', 'available', NULL),
(3, 'Bed 3', 'available', NULL),
(4, 'Bed 4', 'available', NULL),
(5, 'Bed 5', 'available', NULL);

-- No patients/admissions/treatments/notifications seeded yet.
-- The system starts with clean tables for first-time use.

INSERT INTO medicines (
  name, category, stock_quantity, unit, reorder_level, expiration_date, supplier, status, is_removed, created_at
) VALUES
('Paracetamol', 'Analgesic', 0, 'tablet', 20, '2027-12-31', 'Montalban Pharma Supply', 'low_stock', 0, NOW()),
('Ibuprofen', 'Analgesic', 0, 'tablet', 20, '2027-08-30', 'North Health Traders', 'low_stock', 0, NOW()),
('ORS', 'Rehydration', 0, 'sachet', 20, '2028-01-10', 'Wellness Medical Inc.', 'low_stock', 0, NOW()),
('Alcohol 70%', 'Disinfectant', 0, 'bottle', 50, '2028-08-15', 'Careline Supplies', 'low_stock', 0, NOW());

INSERT INTO illness_statistics (month_order, month_label, headache, fever, stomach_ache, injury, others, total_cases, utilization_rate) VALUES
(1, 'Jan', 0, 0, 0, 0, 0, 0, 0),
(2, 'Feb', 0, 0, 0, 0, 0, 0, 0),
(3, 'Mar', 0, 0, 0, 0, 0, 0, 0),
(4, 'Apr', 0, 0, 0, 0, 0, 0, 0),
(5, 'May', 0, 0, 0, 0, 0, 0, 0),
(6, 'Jun', 0, 0, 0, 0, 0, 0, 0);

INSERT INTO certificate_templates (template_name, template_body, is_active) VALUES
('Medical Slip', 'CDM/MEDICAL/FORM-03', 1),
('Excuse Slip', '', 1),
('Monitoring Sheet', 'CDMMEDICAL/MC01', 1),
('Referral Form', '', 1),
('Request Form', 'CDMCLINICR01', 1);

-- Certificate logs are generated dynamically in-app.

INSERT INTO settings (setting_key, setting_value, updated_at) VALUES
('clinic_hours', '08:00 AM - 05:00 PM', NOW()),
('bed_capacity', '5', NOW()),
('notifications', 'enabled', NOW()),
('admin_auth_code_hash', '0db607b275f1bd36f77a3a974082e850765df9014671bbc0801f7bcb83e09a40', NOW());
