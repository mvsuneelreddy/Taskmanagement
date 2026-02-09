package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"tasker-app-server/db"
	"tasker-app-server/models"
	"time"

	"github.com/go-chi/chi/v5"
)

// SetQuota (Admin)
func SetLeaveQuota(w http.ResponseWriter, r *http.Request) {
	var req models.LeaveQuota
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Upsert quota
	_, err := db.DB.Exec(`
		INSERT INTO leave_quotas (role, period, total_days) VALUES (?, ?, ?)
		ON CONFLICT(role) DO UPDATE SET total_days=excluded.total_days, period=excluded.period
	`, req.Role, req.Period, req.TotalDays)

	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusOK)
}

// GetBalance (User) -> Returns total allowed vs used
func GetLeaveBalance(w http.ResponseWriter, r *http.Request) {
	userIDStr := r.URL.Query().Get("user_id") // In real app, get from context
	userID, _ := strconv.Atoi(userIDStr)

	// Get role
	var role string
	err := db.DB.QueryRow("SELECT role FROM users WHERE id = ?", userID).Scan(&role)
	if err != nil {
		http.Error(w, "User not found", http.StatusNotFound)
		return
	}

	// Get Quota
	var quota models.LeaveQuota
	err = db.DB.QueryRow("SELECT total_days, period FROM leave_quotas WHERE role = ?", role).Scan(&quota.TotalDays, &quota.Period)
	if err != nil {
		// Default if not set
		quota.TotalDays = 0 
		quota.Period = "year"
	}

	// Get Used Leaves (approved)
	var used float64
	// Simple calculation: count days between start and end for all approved requests
	// For MVP, just counting entries (assuming 1 day = 1 entry or simpler logic)
	// Improved logic: Sum days. SQLite date functions can be tricky.
	// Let's do partial aggregation in Go or simple count.
	
	rows, err := db.DB.Query("SELECT start_date, end_date FROM leave_requests WHERE user_id = ? AND status = 'approved'", userID)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var s, e time.Time
			rows.Scan(&s, &e)
			// Calculate days
			days := e.Sub(s).Hours() / 24
			if days < 1 { days = 1 } // Minimum 1 day
			used += days
		}
	}

	json.NewEncoder(w).Encode(map[string]any{
		"allowed": quota.TotalDays,
		"period":  quota.Period,
		"used":    used,
		"remaining": float64(quota.TotalDays) - used,
	})
}

// RequestLeave (User)
func RequestLeave(w http.ResponseWriter, r *http.Request) {
	var req models.LeaveRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	
	startDate, _ := time.Parse("2006-01-02", req.StartDate.Format("2006-01-02"))
	endDate, _ := time.Parse("2006-01-02", req.EndDate.Format("2006-01-02"))

	_, err := db.DB.Exec("INSERT INTO leave_requests (user_id, start_date, end_date, reason, status) VALUES (?, ?, ?, ?, 'pending')",
		req.UserID, startDate, endDate, req.Reason)
	
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusOK)
}

// ListRequests (Admin: all, User: self)
func ListLeaveRequests(w http.ResponseWriter, r *http.Request) {
	userIDStr := r.URL.Query().Get("user_id") // If present, filter by user
	
	query := `SELECT lr.id, lr.user_id, lr.start_date, lr.end_date, lr.reason, lr.status, u.name 
			  FROM leave_requests lr JOIN users u ON lr.user_id = u.id`
	
	var args []any
	if userIDStr != "" {
		query += " WHERE lr.user_id = ?"
		args = append(args, userIDStr)
	}
	query += " ORDER BY lr.start_date DESC"

	rows, err := db.DB.Query(query, args...)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	requests := []models.LeaveRequest{}
	for rows.Next() {
		var r models.LeaveRequest
		rows.Scan(&r.ID, &r.UserID, &r.StartDate, &r.EndDate, &r.Reason, &r.Status, &r.UserName)
		requests = append(requests, r)
	}
	
	json.NewEncoder(w).Encode(requests)
}

// UpdateLeaveStatus (Admin)
func UpdateLeaveStatus(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct { Status string `json:"status"` }
	json.NewDecoder(r.Body).Decode(&req)

	_, err := db.DB.Exec("UPDATE leave_requests SET status = ? WHERE id = ?", req.Status, id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusOK)
}
