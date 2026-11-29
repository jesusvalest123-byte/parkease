package handlers

import (
	"fmt"
	"strings"

	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"

	"parkease/backend/internal/models"
)

type ParkingLotHandler struct {
	DB *gorm.DB
}

type CreateParkingLotRequest struct {
	Name        string   `json:"name"`
	Description string   `json:"description"`
	Address     string   `json:"address"`
	Locality    string   `json:"locality"`
	Latitude    *float64 `json:"latitude"`
	Longitude   *float64 `json:"longitude"`
	Phone       string   `json:"phone"`
	OpeningTime string   `json:"opening_time"`
	ClosingTime string   `json:"closing_time"`
}

func (h *ParkingLotHandler) Create(c fiber.Ctx) error {
	// Comprobar que el usuario sea propietario
	role := c.Locals("role")

	if role != "owner" {
		return c.Status(403).JSON(fiber.Map{
			"success": false,
			"message": "Solo los propietarios pueden registrar parqueaderos",
		})
	}

	var id int64
	if _, err := fmt.Sscan(fmt.Sprint(c.Locals("user_id")), &id); err != nil || id <= 0 {
		return c.Status(401).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo identificar al propietario",
		})
	}

	var request CreateParkingLotRequest

	if err := c.Bind().JSON(&request); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Datos inválidos",
		})
	}

	request.Name = strings.TrimSpace(request.Name)
	request.Address = strings.TrimSpace(request.Address)
	request.Locality = strings.TrimSpace(request.Locality)

	if request.Name == "" || request.Address == "" || request.Locality == "" {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Nombre, dirección y localidad son obligatorios",
		})
	}

	if request.Latitude != nil && (*request.Latitude < -90 || *request.Latitude > 90) {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "La latitud no es válida",
		})
	}

	if request.Longitude != nil && (*request.Longitude < -180 || *request.Longitude > 180) {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "La longitud no es válida",
		})
	}

	parkingLot := models.ParkingLot{
		OwnerID:     id,
		Name:        request.Name,
		Description: request.Description,
		Address:     request.Address,
		Locality:    request.Locality,
		Latitude:    request.Latitude,
		Longitude:   request.Longitude,
		Phone:       request.Phone,
		OpeningTime: request.OpeningTime,
		ClosingTime: request.ClosingTime,
		IsActive:    true,
	}

	if err := h.DB.Create(&parkingLot).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo registrar el parqueadero",
		})
	}

	return c.Status(201).JSON(fiber.Map{
		"success": true,
		"message": "Parqueadero registrado correctamente",
		"parking_lot": parkingLot,
	})
}

func (h *ParkingLotHandler) GetAll(c fiber.Ctx) error {
	var parkingLots []models.ParkingLot

	query := h.DB.
		Preload("Owner").
		Where("is_active = ?", true)

	locality := strings.TrimSpace(c.Query("locality"))

	if locality != "" {
		query = query.Where("LOWER(locality) = LOWER(?)", locality)
	}

	if err := query.Find(&parkingLots).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudieron consultar los parqueaderos",
		})
	}

	return c.JSON(fiber.Map{
		"success":      true,
		"total":        len(parkingLots),
		"parking_lots": parkingLots,
	})
}

func (h *ParkingLotHandler) GetMyParkingLots(c fiber.Ctx) error {
	var ownerID int64

	if _, err := fmt.Sscan(fmt.Sprint(c.Locals("user_id")), &ownerID); err != nil || ownerID <= 0 {
		return c.Status(401).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo identificar al propietario",
		})
	}

	var parkingLots []models.ParkingLot

	if err := h.DB.Where("owner_id = ?", ownerID).
		Order("created_at DESC").
		Find(&parkingLots).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudieron consultar tus parqueaderos",
		})
	}

	return c.JSON(fiber.Map{
		"success":      true,
		"total":        len(parkingLots),
		"parking_lots": parkingLots,
	})
}
