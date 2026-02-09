package handlers

import (
	"encoding/json"
	"net/http"
	"tasker-app-server/db"
	"tasker-app-server/models"
	"time"
)

func ListTimesheets(w http.ResponseWriter, r *http.Request) {
	// Optional filter
	userID := r.URL.Query().Get("user_id")
	
	query := "SELECT id, user_id, date, hours, description, COALESCE(status, 'draft') FROM time_entries"
	var args []any
	
	if userID != "" {
		query += " WHERE user_id = ?"
		args = append(args, userID)
	}
	
	// Add ordering
	query += " ORDER BY date DESC"

	rows, err := db.DB.Query(query, args...)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	entries := []models.TimeEntry{}
	for rows.Next() {
		var t models.TimeEntry
		if err := rows.Scan(&t.ID, &t.UserID, &t.Date, &t.Hours, &t.Description, &t.Status); err != nil {
			continue
		}
		entries = append(entries, t)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(entries)
}

func CreateTimesheet(w http.ResponseWriter, r *http.Request) {
	var req struct {
		UserID      int     `json:"user_id"`
		Date        string  `json:"date"` // "YYYY-MM-DD"
		Hours       float64 `json:"hours"`
		Description string  `json:"description"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		http.Error(w, "Invalid date format, use YYYY-MM-DD", http.StatusBadRequest)
		return
	}

	// Validation 1: No Future Dates
	if date.After(time.Now()) {
		http.Error(w, "Cannot log time for future dates", http.StatusBadRequest)
		return
	}

	// Validation 2: No Approved Leaves
	var leaveCount int
	err = db.DB.QueryRow("SELECT COUNT(*) FROM leave_requests WHERE user_id = ? AND status = 'approved' AND ? BETWEEN start_date AND end_date", req.UserID, date).Scan(&leaveCount)
	if err != nil {
		http.Error(w, "Database error checking leaves", http.StatusInternalServerError)
		return
	}
	if leaveCount > 0 {
		http.Error(w, "Cannot log time on approved leave dates", http.StatusBadRequest)
		return
	}

	result, err := db.DB.Exec("INSERT INTO time_entries (user_id, date, hours, description, status) VALUES (?, ?, ?, ?, 'draft')", 
		req.UserID, date, req.Hours, req.Description)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	id, _ := result.LastInsertId()
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]any{"id": id, "message": "Time entry created"})
}

func SubmitTimesheets(w http.ResponseWriter, r *http.Request) {
	var req struct {
		UserID int `json:"user_id"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Submit all 'draft' entries for this user
	_, err := db.DB.Exec("UPDATE time_entries SET status = 'submitted' WHERE user_id = ? AND status = 'draft'", req.UserID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
