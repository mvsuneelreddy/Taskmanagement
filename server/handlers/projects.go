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

// --- Sprints ---

func ListSprints(w http.ResponseWriter, r *http.Request) {
	query := "SELECT id, name, start_date, end_date, status FROM sprints ORDER BY start_date DESC"
	rows, err := db.DB.Query(query)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	sprints := []models.Sprint{}
	for rows.Next() {
		var s models.Sprint
		if err := rows.Scan(&s.ID, &s.Name, &s.StartDate, &s.EndDate, &s.Status); err != nil {
			continue
		}
		sprints = append(sprints, s)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(sprints)
}

func CreateSprint(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Name      string `json:"name"`
		StartDate string `json:"start_date"`
		EndDate   string `json:"end_date"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	startDate, _ := time.Parse("2006-01-02", req.StartDate)
	endDate, _ := time.Parse("2006-01-02", req.EndDate)

	result, err := db.DB.Exec("INSERT INTO sprints (name, start_date, end_date) VALUES (?, ?, ?)", req.Name, startDate, endDate)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	id, _ := result.LastInsertId()
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]any{"id": id, "message": "Sprint created"})
}

// --- Tasks ---

func ListTasks(w http.ResponseWriter, r *http.Request) {
	// Optional filter by sprint_id
	sprintID := r.URL.Query().Get("sprint_id")
	
	query := `
		SELECT t.id, t.title, t.description, t.status, t.assignee_id, t.sprint_id, u.name 
		FROM tasks t 
		LEFT JOIN users u ON t.assignee_id = u.id`
	
	var args []any
	if sprintID != "" {
		query += " WHERE t.sprint_id = ?"
		args = append(args, sprintID)
	}
	
	finalRows, err := db.DB.Query(query, args...)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer finalRows.Close()

	type TaskResponse struct {
		models.Task
		AssigneeName *string `json:"assignee_name"`
	}

	tasks := []TaskResponse{}
	for finalRows.Next() {
		var t TaskResponse
		if err := finalRows.Scan(&t.ID, &t.Title, &t.Description, &t.Status, &t.AssigneeID, &t.SprintID, &t.AssigneeName); err != nil {
			continue
		}
		tasks = append(tasks, t)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(tasks)
}

func CreateTask(w http.ResponseWriter, r *http.Request) {
	var req models.Task
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	
	if req.Status == "" {
		req.Status = "todo"
	}

	res, err := db.DB.Exec("INSERT INTO tasks (title, description, status, sprint_id, assignee_id) VALUES (?, ?, ?, ?, ?)", 
		req.Title, req.Description, req.Status, req.SprintID, req.AssigneeID)
	
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	id, _ := res.LastInsertId()
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]any{"id": id, "message": "Task created"})
}

func UpdateTaskStatus(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	id, _ := strconv.Atoi(idStr)
	
	var req struct {
		Status string `json:"status"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	_, err := db.DB.Exec("UPDATE tasks SET status = ? WHERE id = ?", req.Status, id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}

func UpdateTaskAssignee(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		AssigneeID int `json:"assignee_id"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	_, err := db.DB.Exec("UPDATE tasks SET assignee_id = ? WHERE id = ?", req.AssigneeID, id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusOK)
}
