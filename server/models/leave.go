package models

import "time"

type LeaveQuota struct {
	ID        int    `json:"id"`
	Role      string `json:"role"` // admin, employee
	Period    string `json:"period"` // year, month
	TotalDays int    `json:"total_days"`
}

type LeaveRequest struct {
	ID        int       `json:"id"`
	UserID    int       `json:"user_id"`
	StartDate time.Time `json:"start_date"`
	EndDate   time.Time `json:"end_date"`
	Reason    string    `json:"reason"`
	Status    string    `json:"status"` // pending, approved, rejected
	UserName  string    `json:"user_name,omitempty"` // For display
}
