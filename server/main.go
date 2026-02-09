package main

import (
	"log"
	"net/http"
	"os"
	"tasker-app-server/db"
	"tasker-app-server/handlers"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	// Initialize DB
	db.InitDB()

	r := chi.NewRouter()

	// Middleware
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	// Simple CORS for development
	r.Use(func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Access-Control-Allow-Origin", "*")
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
			if r.Method == "OPTIONS" {
				w.WriteHeader(http.StatusOK)
				return
			}
			next.ServeHTTP(w, r)
		})
	})

	// Routes
	r.Get("/", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("Tasker App API is running"))
	})

	r.Route("/api", func(r chi.Router) {
		r.Post("/login", handlers.Login)
		r.Post("/register", handlers.Register)

		r.Get("/users", handlers.ListUsers)
		r.Put("/users/{id}/role", handlers.UpdateUserRole)

		// Timesheets
		r.Get("/timesheets", handlers.ListTimesheets)
		r.Post("/timesheets", handlers.CreateTimesheet)
		r.Post("/timesheets/submit", handlers.SubmitTimesheets) // New

		r.Get("/sprints", handlers.ListSprints)
		r.Post("/sprints", handlers.CreateSprint)

		r.Get("/tasks", handlers.ListTasks)
		r.Post("/tasks", handlers.CreateTask)
		r.Put("/tasks/{id}/status", handlers.UpdateTaskStatus)
		r.Put("/tasks/{id}/assign", handlers.UpdateTaskAssignee)


		// Leaves
		r.Post("/leaves/config", handlers.SetLeaveQuota)
		r.Get("/leaves/balance", handlers.GetLeaveBalance)
		r.Post("/leaves/request", handlers.RequestLeave)
		r.Get("/leaves/requests", handlers.ListLeaveRequests) // Admin sees all, User sees own (param)
		r.Put("/leaves/{id}/status", handlers.UpdateLeaveStatus)

		// Timesheet Review
		// r.Get("/timesheets/user/{userId}", handlers.ListUserTimesheets) // Re-use ListTimesheets with filter?
		// We can reuse ListTimesheets if we add user_id filter support there.
	})

	log.Printf("Server starting on port %s", port)
	if err := http.ListenAndServe(":"+port, r); err != nil {
		log.Fatalf("Server failed to start: %v", err)
	}
}
