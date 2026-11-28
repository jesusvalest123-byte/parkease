package handlers

import (
	"os"
	"strings"
	"time"

	"github.com/gofiber/fiber/v3"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"

	"parkease/backend/internal/models"
)

type AuthHandler struct {
	DB *gorm.DB
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (h *AuthHandler) Login(c fiber.Ctx) error {
	var request LoginRequest

	if err := c.Bind().JSON(&request); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Datos inválidos",
		})
	}

	request.Email = strings.ToLower(strings.TrimSpace(request.Email))

	if request.Email == "" || request.Password == "" {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Correo y contraseña son obligatorios",
		})
	}

	var user models.User

	if err := h.DB.Where("email = ?", request.Email).First(&user).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return c.Status(401).JSON(fiber.Map{
				"success": false,
				"message": "Correo o contraseña incorrectos",
			})
		}

		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "Error consultando el usuario",
		})
	}

	if err := bcrypt.CompareHashAndPassword(
		[]byte(user.Password),
		[]byte(request.Password),
	); err != nil {
		return c.Status(401).JSON(fiber.Map{
			"success": false,
			"message": "Correo o contraseña incorrectos",
		})
	}

	secret := []byte(os.Getenv("JWT_SECRET"))

	if len(secret) < 32 {
   		return c.Status(500).JSON(fiber.Map{
        	"success": false,
       	 	"message": "La configuración de autenticación no es válida",
   		 })
	}

	claims := jwt.MapClaims{
		"user_id": user.ID,
		"email":   user.Email,
		"role":    user.Role,
		"exp":     time.Now().Add(24 * time.Hour).Unix(),
		"iat":     time.Now().Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)

	tokenString, err := token.SignedString(secret)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo generar el token",
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Inicio de sesión exitoso",
		"token":   tokenString,
		"user": fiber.Map{
			"id":    user.ID,
			"name":  user.Name,
			"email": user.Email,
			"role":  user.Role,
		},
	})
}

