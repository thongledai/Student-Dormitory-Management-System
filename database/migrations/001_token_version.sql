-- Apply once to an existing SDMS database before enabling /api.
ALTER TABLE users ADD COLUMN token_version BIGINT UNSIGNED NOT NULL DEFAULT 0;
