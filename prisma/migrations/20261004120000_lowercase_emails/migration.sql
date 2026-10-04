-- Login and signup now lowercase emails; lowercase existing ones so they can still log in.
-- Rows whose lowercased email already exists are left alone to avoid a unique violation.
UPDATE "User" u
SET "email" = lower(u."email")
WHERE u."email" <> lower(u."email")
  AND NOT EXISTS (SELECT 1 FROM "User" o WHERE o."email" = lower(u."email"));
