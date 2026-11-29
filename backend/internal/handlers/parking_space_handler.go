package handlers

import (
	"strings"

	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"

	"parkease/backend/internal/models"
)

type ParkingSpaceHandler struct {
	DB *gorm.DB
}

type CreateParkingSpaceRequest struct {
	ParkingLotID    int64   `json:"parking_lot_id"`
	VehicleType     string  `json:"vehicle_type"`
	TotalSpaces     int     `json:"total_spaces"`
	AvailableSpaces int     `json:"available_spaces"`
	HourlyRate      float64 `json:"hourly_rate"`
}

func (h *ParkingSpaceHandler) Create(c fiber.Ctx) error {
	role := c.Locals("role")

	if role != "owner" {
		return c.Status(403).JSON(fiber.Map{
			"success": false,
			"message": "Solo los propietarios pueden registrar cupos",
		})
	}

	var request CreateParkingSpaceRequest

	if err := c.Bind().JSON(&request); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Datos inválidos",
		})
	}

	request.VehicleType = strings.ToLower(strings.TrimSpace(request.VehicleType))

	if request.ParkingLotID <= 0 || request.TotalSpaces <= 0 ||
		request.AvailableSpaces < 0 ||
		request.AvailableSpaces > request.TotalSpaces ||
		request.HourlyRate <= 0 {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Verifica el parqueadero, los cupos y la tarifa",
		})
	}

	if request.VehicleType != "automovil" && request.VehicleType != "motocicleta" {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "El tipo de vehículo debe ser automovil o motocicleta",
		})
	}

	var parkingLot models.ParkingLot

	if err := h.DB.First(&parkingLot, request.ParkingLotID).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{
			"success": false,
			"message": "El parqueadero no existe",
		})
	}

	var ownerID int64
	if err := h.DB.Model(&models.User{}).
		Select("id").
		Where("id = ?", parkingLot.OwnerID).
		Scan(&ownerID).Error; err != nil || ownerID == 0 {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo verificar el propietario",
		})
	}

	userID, ok := c.Locals("user_id").(float64)
	if !ok || int64(userID) != parkingLot.OwnerID {
		return c.Status(403).JSON(fiber.Map{
			"success": false,
			"message": "No puedes modificar un parqueadero que no te pertenece",
		})
	}

	parkingSpace := models.ParkingSpace{
		ParkingLotID:    request.ParkingLotID,
		VehicleType:     request.VehicleType,
		TotalSpaces:     request.TotalSpaces,
		AvailableSpaces: request.AvailableSpaces,
		HourlyRate:      request.HourlyRate,
	}

	if err := h.DB.Create(&parkingSpace).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudieron registrar los cupos",
		})
	}

	return c.Status(201).JSON(fiber.Map{
		"success":       true,
		"message":       "Cupos y tarifa registrados correctamente",
		"parking_space": parkingSpace,
	})
}

func (h *ParkingSpaceHandler) GetByParkingLot(c fiber.Ctx) error {
	parkingLotID := c.Params("id")

	var parkingSpaces []models.ParkingSpace

	if err := h.DB.Where("parking_lot_id = ?", parkingLotID).
		Find(&parkingSpaces).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudieron consultar los cupos",
		})
	}

	return c.JSON(fiber.Map{
		"success":        true,
		"total":          len(parkingSpaces),
		"parking_spaces": parkingSpaces,
	})
}