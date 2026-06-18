-- V13: Update appointment status flow
-- Replace BOOKED with PENDING, CONFIRMED, REJECTED statuses.
-- Existing BOOKED appointments are migrated to CONFIRMED.

-- Step 1: Drop the old CHECK constraint on status
ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_status_check;

-- Step 2: Migrate existing BOOKED rows to CONFIRMED
UPDATE appointments SET status = 'CONFIRMED' WHERE status = 'BOOKED';

-- Step 3: Add the new CHECK constraint with updated status values
ALTER TABLE appointments ADD CONSTRAINT appointments_status_check
    CHECK (status IN ('PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED', 'NO_SHOW'));
