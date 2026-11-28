package handlers

import (
	"fmt"
	"math"
	"time"

	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"

	"parkease/backend/internal/models"
)

type ReservationHandler struct {
	DB *gorm.DB
}

type CreateReservationRequest struct {
	ParkingSpaceID int64  `json:"parking_space_id"`
	StartTime      string `json:"start_time"`
	EndTime        string `json:"end_time"`
}

func (h *ReservationHandler) Create(c fiber.Ctx) error {
	// Solo los conductores pueden reservar.
	if c.Locals("role") != "driver" {
		return c.Status(403).JSON(fiber.Map{
			"success": false,
			"message": "Solo los conductores pueden realizar reservas",
		})
	}

	// Identificar al usuario autenticado.
	var userID int64
	if _, err := fmt.Sscan(fmt.Sprint(c.Locals("user_id")), &userID); err != nil || userID <= 0 {
		return c.Status(401).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo identificar al usuario",
		})
	}

	// Recibir los datos.
	var request CreateReservationRequest

	if err := c.Bind().JSON(&request); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Datos inválidos",
		})
	}

	if request.ParkingSpaceID <= 0 {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Debes seleccionar un tipo de cupo válido",
		})
	}

	// Convertir las fechas.
	startTime, err := time.Parse(time.RFC3339, request.StartTime)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "La fecha de inicio no tiene un formato válido",
		})
	}

	endTime, err := time.Parse(time.RFC3339, request.EndTime)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "La fecha de finalización no tiene un formato válido",
		})
	}

	if !startTime.After(time.Now()) || !endTime.After(startTime) {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Verifica las fechas y horas de la reserva",
		})
	}

	// Calcular el precio por horas iniciadas.
	duration := endTime.Sub(startTime)
	hours := math.Ceil(duration.Hours())

	var reservation models.Reservation

	err = h.DB.Transaction(func(tx *gorm.DB) error {
		var parkingSpace models.ParkingSpace

		// Bloquear el registro mientras se procesa la reserva.
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			First(&parkingSpace, request.ParkingSpaceID).Error; err != nil {
			return err
		}

		if parkingSpace.AvailableSpaces <= 0 {
			return fmt.Errorf("NO_SPACES")
		}

		var parkingLot models.ParkingLot

		if err := tx.First(&parkingLot, parkingSpace.ParkingLotID).Error; err != nil {
			return err
		}

		if !parkingLot.IsActive {
			return fmt.Errorf("INACTIVE_LOT")
		}

		totalPrice := hours * parkingSpace.HourlyRate

		reservation = models.Reservation{
			UserID:         userID,
			ParkingLotID:   parkingSpace.ParkingLotID,
			ParkingSpaceID: parkingSpace.ID,
			StartTime:      startTime,
			EndTime:        endTime,
			TotalPrice:     totalPrice,
			Status:         "confirmed",
		}

		// Guardar la reserva.
		if err := tx.Create(&reservation).Error; err != nil {
			return err
		}

		// Calcular la comisión del 5%.
		commissionAmount := math.Round(reservation.TotalPrice * 0.05)

		parkingLotAmount := reservation.TotalPrice - commissionAmount

		commission := models.Commission{
			ReservationID:     reservation.ID,
			ParkingLotID:      reservation.ParkingLotID,
			ReservationAmount: reservation.TotalPrice,
			CommissionRate:    5,
			CommissionAmount:  commissionAmount,
			ParkingLotAmount:  parkingLotAmount,
			Status:            "pending",
	}

// Registrar la comisión.
if err := tx.Create(&commission).Error; err != nil {
    return err
}

		// Descontar un cupo disponible.
		parkingSpace.AvailableSpaces--

		if err := tx.Save(&parkingSpace).Error; err != nil {
			return err
		}

		return nil
	})

	if err != nil {
		switch err.Error() {
		case "NO_SPACES":
			return c.Status(409).JSON(fiber.Map{
				"success": false,
				"message": "No hay cupos disponibles",
			})
		case "INACTIVE_LOT":
			return c.Status(400).JSON(fiber.Map{
				"success": false,
				"message": "Este parqueadero no está activo",
			})
		}

		if err == gorm.ErrRecordNotFound {
			return c.Status(404).JSON(fiber.Map{
				"success": false,
				"message": "No se encontró el cupo seleccionado",
			})
		}

		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo realizar la reserva",
		})
	}

	return c.Status(201).JSON(fiber.Map{
		"success":     true,
		"message":     "Reserva realizada correctamente",
		"reservation": reservation,
	})
}

func (h *ReservationHandler) GetMyReservations(c fiber.Ctx) error {
	var userID int64

	if _, err := fmt.Sscan(fmt.Sprint(c.Locals("user_id")), &userID); err != nil || userID <= 0 {
		return c.Status(401).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo identificar al usuario",
		})
	}

	var reservations []models.Reservation

	if err := h.DB.Preload("ParkingLot").
		Preload("ParkingSpace").
		Where("user_id = ?", userID).
		Order("created_at DESC").
		Find(&reservations).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudieron consultar las reservas",
		})
	}

	return c.JSON(fiber.Map{
		"success":      true,
		"total":        len(reservations),
		"reservations": reservations,
	})
}

func (h *ReservationHandler) Cancel(c fiber.Ctx) error {
	var userID int64

	if _, err := fmt.Sscan(fmt.Sprint(c.Locals("user_id")), &userID); err != nil || userID <= 0 {
		return c.Status(401).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo identificar al usuario",
		})
	}

	reservationID := c.Params("id")

	err := h.DB.Transaction(func(tx *gorm.DB) error {
		var reservation models.Reservation

		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			Where("id = ? AND user_id = ?", reservationID, userID).
			First(&reservation).Error; err != nil {
			return err
		}

		if reservation.Status == "cancelled" {
			return fmt.Errorf("ALREADY_CANCELLED")
		}

		if reservation.Status != "confirmed" {
			return fmt.Errorf("INVALID_STATUS")
		}

		if !time.Now().Before(reservation.StartTime) {
			return fmt.Errorf("RESERVATION_STARTED")
		}

		var parkingSpace models.ParkingSpace

		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			First(&parkingSpace, reservation.ParkingSpaceID).Error; err != nil {
			return err
		}

		if parkingSpace.AvailableSpaces < parkingSpace.TotalSpaces {
			parkingSpace.AvailableSpaces++
		}

		if err := tx.Save(&parkingSpace).Error; err != nil {
			return err
		}

		reservation.Status = "cancelled"

		if err := tx.Save(&reservation).Error; err != nil {
			return err
		}

		// Cancelar la comisión asociada a la reserva.
var commission models.Commission

err := tx.Where("reservation_id = ?", reservation.ID).
    First(&commission).Error

	if err == nil {
    commission.Status = "cancelled"

    if err := tx.Save(&commission).Error; err != nil {
        return err
    }

	// Cancelar la comisión asociada a la reserva.
var commission models.Commission

err := tx.Where("reservation_id = ?", reservation.ID).
    First(&commission).Error

if err == nil {
    commission.Status = "cancelled"

    if err := tx.Save(&commission).Error; err != nil {
        return err
    }
} else if err != gorm.ErrRecordNotFound {
    return err
 }

	} else if err != gorm.ErrRecordNotFound {
    return err
}

		return nil
	})

	if err != nil {
		switch err.Error() {
		case "ALREADY_CANCELLED":
			return c.Status(409).JSON(fiber.Map{
				"success": false,
				"message": "Esta reserva ya fue cancelada",
			})
		case "INVALID_STATUS":
			return c.Status(400).JSON(fiber.Map{
				"success": false,
				"message": "Esta reserva no se puede cancelar",
			})
		case "RESERVATION_STARTED":
			return c.Status(400).JSON(fiber.Map{
				"success": false,
				"message": "No puedes cancelar una reserva que ya comenzó",
			})
		}

		if err == gorm.ErrRecordNotFound {
			return c.Status(404).JSON(fiber.Map{
				"success": false,
				"message": "No se encontró la reserva",
			})
		}

		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo cancelar la reserva",
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Reserva cancelada correctamente. El cupo fue liberado",
	})
}