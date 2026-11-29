package routes

import (
	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"

	"parkease/backend/internal/handlers"
	"parkease/backend/internal/middleware"

)

func UserRoutes(app *fiber.App, db *gorm.DB) {
	userHandler := handlers.UserHandler{
		DB: db,
	}

	authHandler := handlers.AuthHandler{
		DB: db,
	}

	api := app.Group("/api/users")

	api.Post("/register", userHandler.Register)
	api.Post("/login", authHandler.Login)
	api.Get("/", middleware.AuthRequired(), userHandler.GetAll)
}
