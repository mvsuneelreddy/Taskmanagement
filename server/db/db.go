package db

import (
	"database/sql"
	"log"

	_ "github.com/mattn/go-sqlite3"
)

var DB *sql.DB

func InitDB() {
	var err error
	DB, err = sql.Open("sqlite3", "./tasker.db")
	if err != nil {
		log.Fatal(err)
	}

	createTables()
}

func createTables() {
	query := `
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT CHECK(role IN ('admin', 'employee')) NOT NULL DEFAULT 'employee'
    );

    CREATE TABLE IF NOT EXISTS sprints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        start_date DATETIME,
        end_date DATETIME,
        status TEXT DEFAULT 'planning'
    );

    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'todo',
        assignee_id INTEGER,
        sprint_id INTEGER,
        FOREIGN KEY (assignee_id) REFERENCES users(id),
        FOREIGN KEY (sprint_id) REFERENCES sprints(id)
    );

    CREATE TABLE IF NOT EXISTS time_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        date DATETIME NOT NULL,
        hours REAL NOT NULL,
        description TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS leave_quotas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        role TEXT UNIQUE NOT NULL,
        period TEXT NOT NULL,
        total_days INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leave_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        start_date DATETIME NOT NULL,
        end_date DATETIME NOT NULL,
        reason TEXT,
        status TEXT DEFAULT 'pending',
        FOREIGN KEY (user_id) REFERENCES users(id)
    );
    `

	_, err := DB.Exec(query)
	if err != nil {
		log.Fatal(err)
	}

    // Migration: Add status to time_entries if not exists
    // We ignore error here as it might fail if column exists, which is acceptable for this prototype
    DB.Exec("ALTER TABLE time_entries ADD COLUMN status TEXT DEFAULT 'draft'")
}
