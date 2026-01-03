CREATE DATABASE IF NOT EXISTS auth_db;
USE auth_db;

-- Database: user_db (Auth Service)
-- MySQL doesn't use CREATE EXTENSION for UUIDs, we handle it in app or defaults
-- MySQL doesn't support CREATE TYPE for ENUMs broadly, we do inline

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('superadmin', 'admin', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Superadmin user will be created by seed_superadmin.py script on startup
