-- FixBuddy Partner Professional Seed Script
-- This script creates partner user accounts and professional profiles for the 3 mock professionals
-- It is idempotent: uses INSERT IGNORE to avoid duplicates based on unique constraints
--
-- MOCK PROFESSIONAL ID MAPPING:
-- pro-1 (Rajesh Kumar, Electrical)   → user with email rajesh.kumar@fixbuddy.mock
-- pro-2 (Meera Joseph, Cleaning)    → user with email meera.joseph@fixbuddy.mock
-- pro-3 (Suresh Patel, AC Repair)    → user with email suresh.patel@fixbuddy.mock
--
-- IMPORTANT: This uses placeholder password hashes for MVP mock auth only.
-- DO NOT use this in production without proper password hashing and authentication.

-- Start transaction for atomicity
START TRANSACTION;

-- Get service IDs for the three services
SET @electrical_service_id = (SELECT id FROM services WHERE name = 'Electrical' LIMIT 1);
SET @cleaning_service_id = (SELECT id FROM services WHERE name = 'Cleaning' LIMIT 1);
SET @ac_repair_service_id = (SELECT id FROM services WHERE name = 'AC Repair' LIMIT 1);

-- Verify services exist (will fail transaction if any service is missing)
SELECT @electrical_service_id AS electrical_service_id,
       @cleaning_service_id AS cleaning_service_id,
       @ac_repair_service_id AS ac_repair_service_id;

-- Insert partner users (INSERT IGNORE skips if email already exists)
-- pro-1: Rajesh Kumar (Electrical)
INSERT IGNORE INTO users (name, email, password_hash, phone, role, address, city)
VALUES (
  'Rajesh Kumar',
  'rajesh.kumar@fixbuddy.mock',
  'mock_auth_placeholder_hash_v1',
  '+91 98765 43210',
  'partner',
  'Andheri West, Mumbai',
  'Mumbai'
);

-- pro-2: Meera Joseph (Cleaning)
INSERT IGNORE INTO users (name, email, password_hash, phone, role, address, city)
VALUES (
  'Meera Joseph',
  'meera.joseph@fixbuddy.mock',
  'mock_auth_placeholder_hash_v1',
  '+91 98765 43211',
  'partner',
  'Bandra East, Mumbai',
  'Mumbai'
);

-- pro-3: Suresh Patel (AC Repair)
INSERT IGNORE INTO users (name, email, password_hash, phone, role, address, city)
VALUES (
  'Suresh Patel',
  'suresh.patel@fixbuddy.mock',
  'mock_auth_placeholder_hash_v1',
  '+91 98765 43212',
  'partner',
  'Powai, Mumbai',
  'Mumbai'
);

-- Get the user IDs for the newly created (or existing) partner users
SET @rajesh_user_id = (SELECT id FROM users WHERE email = 'rajesh.kumar@fixbuddy.mock' LIMIT 1);
SET @meera_user_id = (SELECT id FROM users WHERE email = 'meera.joseph@fixbuddy.mock' LIMIT 1);
SET @suresh_user_id = (SELECT id FROM users WHERE email = 'suresh.patel@fixbuddy.mock' LIMIT 1);

-- Verify user IDs were found
SELECT @rajesh_user_id AS rajesh_user_id,
       @meera_user_id AS meera_user_id,
       @suresh_user_id AS suresh_user_id;

-- Insert professional profiles (INSERT IGNORE skips if user_id already has a profile)
-- pro-1: Rajesh Kumar - Electrical Service
INSERT IGNORE INTO professional_profiles (user_id, primary_service_id, experience, is_available)
VALUES (
  @rajesh_user_id,
  @electrical_service_id,
  '5-10 Years',
  1
);

-- pro-2: Meera Joseph - Cleaning Service
INSERT IGNORE INTO professional_profiles (user_id, primary_service_id, experience, is_available)
VALUES (
  @meera_user_id,
  @cleaning_service_id,
  '3-5 Years',
  1
);

-- pro-3: Suresh Patel - AC Repair Service
INSERT IGNORE INTO professional_profiles (user_id, primary_service_id, experience, is_available)
VALUES (
  @suresh_user_id,
  @ac_repair_service_id,
  '5-10 Years',
  0
);

-- Commit transaction
COMMIT;

-- Display results for verification
SELECT
  pp.id AS professional_profile_id,
  u.id AS user_id,
  u.name AS partner_name,
  u.email AS partner_email,
  s.name AS service_name,
  pp.experience,
  pp.is_available
FROM professional_profiles pp
JOIN users u ON pp.user_id = u.id
JOIN services s ON pp.primary_service_id = s.id
WHERE u.email IN ('rajesh.kumar@fixbuddy.mock', 'meera.joseph@fixbuddy.mock', 'suresh.patel@fixbuddy.mock')
ORDER BY u.name;
