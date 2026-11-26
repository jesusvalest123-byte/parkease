package main

import (
	"log"
	"os"

	"github.com/gofiber/fiber/v3"
	"github.com/joho/godotenv"

	"parkease/backend/internal/database"
)

func main() {
	// Cargar variables de entorno
	if err := godotenv.Load(); err != nil {
		log.Fatal("No se pudo cargar el archivo .env")
	}

	// Conectar a PostgreSQL
	db := database.Connect()
	_ = db

	// Crear aplicación Fiber
	app := fiber.New()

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
