# Find Your Slots setup

## Database

1. Create/import the schema in `database/hospital.sql` using MySQL or MariaDB.
2. Set `DB_HOST`, `DB_NAME`, `DB_USER`, and `DB_PASS` in the PHP server environment. The defaults are `127.0.0.1`, `hospital_management`, `root`, and an empty password.
3. Ensure PHP has the PDO MySQL extension enabled.

## Accounts

- Public registration creates patient accounts only.
- Doctor and administrator accounts must be created by an administrator and assigned the correct `user_role` in `users`. Doctor accounts should have a corresponding `doctor_profiles` row. The management screens are placeholders for now, so create these accounts directly in the database until those screens are implemented.
- Only accounts with `status = 'active'` can log in. Keep new doctor accounts pending until they have been reviewed.
- The password stored in `users.password_hash` must be generated with PHP `password_hash($password, PASSWORD_DEFAULT)`. Never store a plain-text password.

To create the first administrator, generate a hash with `php -r "echo password_hash('replace-with-a-private-password', PASSWORD_DEFAULT), PHP_EOL;"`, then run this query with your own details and the generated hash:

```sql
INSERT INTO users (full_name, email, password_hash, user_role, status)
VALUES ('Hospital Admin', 'admin@example.com', 'PASTE_GENERATED_HASH', 'admin', 'active');
```

Replace the example password locally and do not save it in project files.

After login, patients go to `patient/dashboard.php`, doctors to `doctor/dashboard.php`, and administrators to `admin/dashboard.php`. These pages check the authenticated role before displaying the dashboard.
