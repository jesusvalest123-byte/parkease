package handlers

import (
	"strings"

	"github.com/gofiber/fiber/v3"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"

	"parkease/backend/internal/models"
)

type UserHandler struct {
	DB *gorm.DB
}

type RegisterRequest struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
	Phone    string `json:"phone"`
	Role     string `json:"role"`
}

func (h *UserHandler) Register(c fiber.Ctx) error {
	var request RegisterRequest

	if err := c.Bind().JSON(&request); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Datos inválidos",
		})
	}

	request.Name = strings.TrimSpace(request.Name)
	request.Email = strings.ToLower(strings.TrimSpace(request.Email))
	request.Phone = strings.TrimSpace(request.Phone)
	request.Role = strings.ToLower(strings.TrimSpace(request.Role))

	if request.Name == "" || request.Email == "" || request.Password == "" {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Nombre, correo y contraseña son obligatorios",
		})
	}

	if len(request.Password) < 8 {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "La contraseña debe tener al menos 8 caracteres",
		})
	}

	if request.Role != "driver" && request.Role != "owner" && request.Role != "admin" {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "El tipo de cuenta no es válido",
		})
	}

	var existingUser models.User

	result := h.DB.Where("email = ?", request.Email).First(&existingUser)

	if result.Error == nil {
		return c.Status(409).JSON(fiber.Map{
			"success": false,
			"message": "Este correo ya está registrado",
		})
	}

	if result.Error != gorm.ErrRecordNotFound {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "Error consultando el usuario",
		})
	}

	hashedPassword, err := bcrypt.GenerateFromPassword(
		[]byte(request.Password),
		bcrypt.DefaultCost,
	)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo proteger la contraseña",
		})
	}

	user := models.User{
		Name:     request.Name,
		Email:    request.Email,
		Password: string(hashedPassword),
		Phone:    request.Phone,
		Role:     request.Role,
	}

	if err := h.DB.Create(&user).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo registrar el usuario",
		})
	}

	return c.Status(201).JSON(fiber.Map{
		"success": true,
		"message": "Usuario registrado correctamente",
		"user": fiber.Map{
			"id": user.ID,
			"name": user.Name,
			"email": user.Email,
			"phone": user.Phone,
			"role": user.Role,
		},
	})
}


func (h *UserHandler) GetAll(c fiber.Ctx) error {
	// Verificar que el usuario sea administrador.
	if c.Locals("role") != "admin" {
		return c.Status(403).JSON(fiber.Map{
			"success": false,
			"message": "No tienes permisos para consultar los usuarios",
		})
	}

	var users []models.User

	if err := h.DB.
		Select("id", "name", "email", "phone", "role", "created_at").
		Order("created_at DESC").
		Find(&users).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudieron consultar los usuarios",
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"total":   len(users),
		"users":   users,
	})
}

