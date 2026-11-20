-- PURPOSE
-- Remove expired shipment bytes, source fragments and chat history in one transaction.
-- SUMMARY
-- Run as account_eraser. A retry after interruption can safely repeat the statement.
delete from app.intake_batches where expires_at <= statement_timestamp();
