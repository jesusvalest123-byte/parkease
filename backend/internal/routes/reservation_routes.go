package routes

import (
	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"

	"parkease/backend/internal/handlers"
	"parkease/backend/internal/middleware"
)

func ReservationRoutes(app *fiber.App, db *gorm.DB) {
	reservationHandler := handlers.ReservationHandler{DB: db}

	api := app.Group("/api/reservations")

	api.Post("/", middleware.AuthRequired(), reservationHandler.Create)
	api.Get("/my-reservations", middleware.AuthRequired(), reservationHandler.GetMyReservations)
	api.Put("/:id/cancel", middleware.AuthRequired(), reservationHandler.Cancel)
}