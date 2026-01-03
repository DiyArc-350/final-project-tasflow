CREATE DATABASE IF NOT EXISTS project_db;
USE project_db;

-- Database: project_db (Main Service)
-- Converted to MySQL Syntax

CREATE TABLE IF NOT EXISTS tasks (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    priority ENUM('High', 'Medium', 'Low') DEFAULT 'Medium',
    status ENUM('Todo', 'In Progress', 'Done') DEFAULT 'Todo',
    deadline TIMESTAMP NULL,
    assignee VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);