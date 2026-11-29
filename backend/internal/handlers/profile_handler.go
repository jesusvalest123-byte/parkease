package handlers

import "github.com/gofiber/fiber/v3"

func Profile(c fiber.Ctx) error {
	return c.JSON(fiber.Map{
		"success": true,
		"message": "Acceso autorizado",
		"user_id": c.Locals("user_id"),
		"email":   c.Locals("email"),
		"role":    c.Locals("role"),
	})
}
