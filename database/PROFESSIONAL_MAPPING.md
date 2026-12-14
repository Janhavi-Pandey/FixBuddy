# FixBuddy Professional Mapping Documentation

## Mock Professional ID to Database Profile ID Mapping

This document explains how the mock professional IDs from the frontend map to database professional profile IDs.

### Mock Professionals (Frontend)

The frontend uses these mock professional IDs in `src/data/professionals.js`:

| Mock ID | Name | Service | Profession |
|---------|------|---------|------------|
| `pro-1` | Rajesh Kumar | Electrical | Electrician |
| `pro-2` | Meera Joseph | Cleaning | Home Cleaner |
| `pro-3` | Suresh Patel | AC Repair | AC Technician |

### Database Partner Users

The seed script creates partner user accounts with these emails:

| Mock ID | Email | Name | Role |
|---------|-------|------|------|
| `pro-1` | rajesh.kumar@fixbuddy.mock | Rajesh Kumar | partner |
| `pro-2` | meera.joseph@fixbuddy.mock | Meera Joseph | partner |
| `pro-3` | suresh.patel@fixbuddy.mock | Suresh Patel | partner |

### Database Professional Profiles

Each partner user has a professional profile record:

| Mock ID | Email → User ID | Service ID | Professional Profile ID |
|---------|-----------------|------------|------------------------|
| `pro-1` | rajesh.kumar@fixbuddy.mock → (auto-generated) | Electrical ID → (auto-generated) | (auto-generated) |
| `pro-2` | meera.joseph@fixbuddy.mock → (auto-generated) | Cleaning ID → (auto-generated) | (auto-generated) |
| `pro-3` | suresh.patel@fixbuddy.mock → (auto-generated) | AC Repair ID → (auto-generated) | (auto-generated) |

**Important:** The database IDs are auto-incremented, so they depend on what data already exists in your database. Use the API endpoint to get the current mapping.

## API Endpoint

### GET /api/professionals/:mockId

Returns the database profile information for a given mock professional ID.

**Example Request:**
```bash
curl http://localhost:4000/api/professionals/pro-1
```

**Example Response:**
```json
{
  "mockId": "pro-1",
  "professionalProfileId": 1,
  "userId": 4,
  "name": "Rajesh Kumar",
  "email": "rajesh.kumar@fixbuddy.mock",
  "phone": "+91 98765 43210",
  "serviceId": 2,
  "serviceName": "Electrical",
  "experience": "5-10 Years",
  "isAvailable": true
}
```

**Error Responses:**

- **404 - Mock ID not found:**
  ```json
  {
    "error": "Professional not found",
    "message": "No professional found with mock ID: pro-99"
  }
  ```

- **404 - Profile not found (seed not run):**
  ```json
  {
    "error": "Professional profile not found",
    "message": "Partner user exists but has no professional profile. Run the seed script."
  }
  ```

## Running the Seed Script

### Step 1: Run the SQL seed script

```bash
mysql -u your_username -p fixbuddy < database/seed_partners.sql
```

Or run the script in MySQL Workbench:
1. Open `database/seed_partners.sql`
2. Execute the script
3. Review the results displayed at the end

### Step 2: Verify the seed worked

Run this query in MySQL Workbench:

```sql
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
```

Expected output:
```
+----------------------+---------+---------------+------------------------------+--------------+-------------+--------------+
| professional_profile_id | user_id | partner_name  | partner_email                | service_name | experience | is_available |
+----------------------+---------+---------------+------------------------------+--------------+-------------+--------------+
|                    1 |       4 | Rajesh Kumar  | rajesh.kumar@fixbuddy.mock   | Electrical   | 5-10 Years  |            1 |
|                    2 |       5 | Meera Joseph  | meera.joseph@fixbuddy.mock   | Cleaning     | 3-5 Years   |            1 |
|                    3 |       6 | Suresh Patel  | suresh.patel@fixbuddy.mock   | AC Repair    | 5-10 Years  |            0 |
+----------------------+---------+---------------+------------------------------+--------------+-------------+--------------+
```

*(Note: The actual IDs may differ based on your existing data)*

### Step 3: Test the API endpoint

```bash
# Test each professional
curl http://localhost:4000/api/professionals/pro-1
curl http://localhost:4000/api/professionals/pro-2
curl http://localhost:4000/api/professionals/pro-3
```

## Idempotency

The seed script uses `INSERT IGNORE` to ensure it can be run multiple times without creating duplicates:

- **Users:** `INSERT IGNORE` on the unique `email` constraint
- **Professional Profiles:** `INSERT IGNORE` on the unique `user_id` constraint

If the records already exist, the script will skip them and proceed safely.

## Important Notes

1. **Mock Auth Only:** These partner accounts use placeholder password hashes. They are NOT secure and should NOT be used in production.

2. **Auto-Increment IDs:** The database IDs are auto-generated and depend on existing data. Always use the API endpoint to get the current mapping rather than hardcoding IDs.

3. **Service Dependency:** The seed script requires the services table to be populated with "Electrical", "Cleaning", and "AC Repair" services. If these services don't exist, the script will fail.

4. **Foreign Key Constraints:** The seed script uses a transaction to ensure all records are created atomically. If any part fails, the entire transaction rolls back.

## Usage in Booking Creation

When creating a booking, use this flow:

1. Frontend sends mock professional ID (e.g., "pro-1")
2. Backend calls `/api/professionals/pro-1` to get the database profile ID
3. Backend uses `professionalProfileId` as `assigned_professional_id` in the booking
4. Backend uses `serviceId` as `service_id` in the booking

This decouples the frontend mock IDs from the database schema while maintaining the foreign key constraints.
