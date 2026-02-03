package handlers

import (
	"encoding/json"
	"net/http"
	"tasker-app-server/db"
	"tasker-app-server/models"
)

func Login(w http.ResponseWriter, r *http.Request) {
	var req models.LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	var user models.User
	err := db.DB.QueryRow("SELECT id, name, email, role FROM users WHERE email = ? AND password = ?", req.Email, req.Password).Scan(&user.ID, &user.Name, &user.Email, &user.Role)
	if err != nil {
		http.Error(w, "Invalid credentials", http.StatusUnauthorized)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(user)
}

func Register(w http.ResponseWriter, r *http.Request) {
	var req models.RegisterRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Simple validation
	if req.Role == "" {
		req.Role = "employee"
	}

	result, err := db.DB.Exec("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", req.Name, req.Email, req.Password, req.Role)
	if err != nil {
		http.Error(w, "Error creating user", http.StatusInternalServerError)
		return
	}

	id, _ := result.LastInsertId()
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]any{"id": id, "message": "User created"})
}
