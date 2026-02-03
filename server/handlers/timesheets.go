package handlers

import (
	"encoding/json"
	"net/http"
	"tasker-app-server/db"
	"tasker-app-server/models"
	"time"
)

func ListTimesheets(w http.ResponseWriter, r *http.Request) {
	// In a real app we would filter by user if not admin.
	// For now, we return all or support ?user_id=X
	
	query := "SELECT t.id, t.user_id, t.date, t.hours, t.description, u.name FROM time_entries t JOIN users u ON t.user_id = u.id ORDER BY t.date DESC"
	rows, err := db.DB.Query(query)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	type TimesheetResponse struct {
		models.TimeEntry
		UserName string `json:"user_name"`
	}

	entries := []TimesheetResponse{}
	for rows.Next() {
		var t TimesheetResponse
		if err := rows.Scan(&t.ID, &t.UserID, &t.Date, &t.Hours, &t.Description, &t.UserName); err != nil {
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

	result, err := db.DB.Exec("INSERT INTO time_entries (user_id, date, hours, description) VALUES (?, ?, ?, ?)", 
		req.UserID, date, req.Hours, req.Description)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	id, _ := result.LastInsertId()
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]any{"id": id, "message": "Time entry created"})
}
