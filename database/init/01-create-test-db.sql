-- Runs once, when the PostgreSQL volume is created for the first time.
-- The backend test suite uses this database and truncates its tables.
-- \gexec makes the statement a no-op if the database already exists.

SELECT 'CREATE DATABASE dockstart_test'
WHERE NOT EXISTS (
    SELECT FROM pg_database WHERE datname = 'dockstart_test'
)\gexec
