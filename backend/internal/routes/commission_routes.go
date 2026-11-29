package routes

import (
	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"

	"parkease/backend/internal/handlers"
	"parkease/backend/internal/middleware"
)

func CommissionRoutes(app *fiber.App, db *gorm.DB) {
	commissionHandler := handlers.CommissionHandler{DB: db}

	api := app.Group("/api/commissions")

	api.Get("/my-commissions", middleware.AuthRequired(), commissionHandler.GetMyCommissions)
	api.Get("/", middleware.AuthRequired(), commissionHandler.GetAll)
	api.Put("/:id/pay", middleware.AuthRequired(), commissionHandler.MarkAsPaid)
}
