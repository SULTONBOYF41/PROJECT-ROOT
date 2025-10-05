INSERT INTO admin_users (email, password_hash, full_name, role)
VALUES ('admin@ruhshona.uz', '$2b$10$COQ1z8UFgH13f.9cWddMVOdT/YkPSQhPlsoifSUDHHGtmjeDN5dsC', 'Bosh Administrator', 'super_admin')
ON CONFLICT (email) DO UPDATE
SET password_hash = EXCLUDED.password_hash,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role;
