package handlers

import (
	"encoding/json"
	"net/http"
	"tasker-app-server/db"
)

type DashboardStats struct {
	TotalEmployees int     `json:"total_employees"`
	CompletedTasks int     `json:"completed_tasks"`
	TotalHours     float64 `json:"total_hours"`
	ActiveIssues   int     `json:"active_issues"`
}

func GetDashboardStats(w http.ResponseWriter, r *http.Request) {
	stats := DashboardStats{}

	// 1. Total Employees
	err := db.DB.QueryRow("SELECT COUNT(*) FROM users").Scan(&stats.TotalEmployees)
	if err != nil {
		// Log error but continue with 0
	}

	// 2. Completed Tasks
	err = db.DB.QueryRow("SELECT COUNT(*) FROM tasks WHERE status = 'done'").Scan(&stats.CompletedTasks)
	if err != nil {
	}

	// 3. Total Hours
	var hours *float64 // Handle NULL if no entries
	err = db.DB.QueryRow("SELECT SUM(hours) FROM time_entries").Scan(&hours)
	if hours != nil {
		stats.TotalHours = *hours
	}

	// 4. Active Issues (status != 'done')
	err = db.DB.QueryRow("SELECT COUNT(*) FROM tasks WHERE status != 'done'").Scan(&stats.ActiveIssues)
	if err != nil {
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(stats)
}
