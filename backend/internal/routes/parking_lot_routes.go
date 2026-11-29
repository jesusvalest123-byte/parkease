package routes

import (
	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"

	"parkease/backend/internal/handlers"
	"parkease/backend/internal/middleware"
)

func ParkingLotRoutes(app *fiber.App, db *gorm.DB) {
	parkingHandler := handlers.ParkingLotHandler{DB: db}
	spaceHandler := handlers.ParkingSpaceHandler{DB: db}

	api := app.Group("/api/parking-lots")

	api.Post("/", middleware.AuthRequired(), parkingHandler.Create)
	api.Get("/", parkingHandler.GetAll)
	api.Get("/my-parking-lots", middleware.AuthRequired(), parkingHandler.GetMyParkingLots)

	api.Post("/spaces", middleware.AuthRequired(), spaceHandler.Create)
	api.Get("/:id/spaces", spaceHandler.GetByParkingLot)
}
