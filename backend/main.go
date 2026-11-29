package main

import (
	"log"
	"os"

	"github.com/gofiber/fiber/v3"
	"github.com/joho/godotenv"

	"parkease/backend/internal/database"
	"parkease/backend/internal/models"
	"parkease/backend/internal/routes"
	"parkease/backend/internal/handlers"
	"parkease/backend/internal/middleware"

)

func main() {
	// Cargar variables de entorno
	if err := godotenv.Load(); err != nil {
		log.Fatal("No se pudo cargar el archivo .env")
	}

	// Conectar a PostgreSQL
	db := database.Connect()
	_ = db

	err := db.AutoMigrate(
   		&models.User{},
    	&models.ParkingLot{},
		&models.ParkingSpace{},
		&models.Reservation{},
		&models.Commission{},
	)

	if err != nil {
    	log.Fatal("Error creando las tablas:", err)
	}

	log.Println("Tablas creadas correctamente")

	// Crear aplicación Fiber
	app := fiber.New()

	// Registrar rutas
	routes.UserRoutes(app, db)
	routes.ParkingLotRoutes(app, db)
	routes.ReservationRoutes(app, db)
	routes.CommissionRoutes(app, db)

	// Ruta privada de prueba
	app.Get("/api/profile", middleware.AuthRequired(), handlers.Profile)

	// Ruta de comprobación
	app.Get("/api/health", func(c fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"success": true,
			"message": "ParkEase API funcionando correctamente",
			"database": "connected",
		})
	})

	// Puerto del servidor
	port := os.Getenv("APP_PORT")
	if port == "" {
		port = "8080"
	}

	log.Fatal(app.Listen(":" + port))
}
