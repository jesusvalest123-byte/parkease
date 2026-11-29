
package handlers

import (
	"fmt"
	"time"

	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"

	"parkease/backend/internal/models"
)

type CommissionHandler struct {
	DB *gorm.DB
}

func (h *CommissionHandler) GetMyCommissions(c fiber.Ctx) error {
	if c.Locals("role") != "owner" {
		return c.Status(403).JSON(fiber.Map{
			"success": false,
			"message": "Solo los propietarios pueden consultar estas comisiones",
		})
	}

	var ownerID int64

	if _, err := fmt.Sscan(fmt.Sprint(c.Locals("user_id")), &ownerID); err != nil || ownerID <= 0 {
		return c.Status(401).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo identificar al propietario",
		})
	}

	var commissions []models.Commission

	err := h.DB.
		Joins("JOIN parking_lots ON parking_lots.id = commissions.parking_lot_id").
		Where("parking_lots.owner_id = ?", ownerID).
		Order("commissions.created_at DESC").
		Find(&commissions).Error

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudieron consultar las comisiones",
		})
	}

	var totalGenerated float64
	var totalPending float64
	var totalPaid float64

	for _, commission := range commissions {
		totalGenerated += commission.CommissionAmount

		if commission.Status == "pending" {
			totalPending += commission.CommissionAmount
		}

		if commission.Status == "paid" {
			totalPaid += commission.CommissionAmount
		}
	}

	return c.JSON(fiber.Map{
		"success": true,
		"summary": fiber.Map{
			"total_generated": totalGenerated,
			"total_pending":   totalPending,
			"total_paid":      totalPaid,
		},
		"total":       len(commissions),
		"commissions": commissions,
	})
}

func (h *CommissionHandler) MarkAsPaid(c fiber.Ctx) error {
	if c.Locals("role") != "admin" {
		return c.Status(403).JSON(fiber.Map{
			"success": false,
			"message": "Solo el administrador puede registrar pagos",
		})
	}

	commissionID := c.Params("id")

	var commission models.Commission

	if err := h.DB.First(&commission, commissionID).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{
			"success": false,
			"message": "Comisión no encontrada",
		})
	}

	if commission.Status == "cancelled" {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "No se puede pagar una comisión cancelada",
		})
	}

	if commission.Status == "paid" {
		return c.Status(400).JSON(fiber.Map{
			"success": false,
			"message": "Esta comisión ya fue pagada",
		})
	}

	now := time.Now()
	commission.Status = "paid"
	commission.PaidAt = &now

	if err := h.DB.Save(&commission).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudo registrar el pago",
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Pago de comisión registrado correctamente",
		"commission": commission,
	})
}
func (h *CommissionHandler) GetAll(c fiber.Ctx) error {
	if c.Locals("role") != "admin" {
		return c.Status(403).JSON(fiber.Map{
			"success": false,
			"message": "Solo el administrador puede consultar todas las comisiones",
		})
	}

	var commissions []models.Commission

	err := h.DB.
		Preload("ParkingLot").
		Preload("ParkingLot.Owner").
		Order("created_at DESC").
		Find(&commissions).Error

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"success": false,
			"message": "No se pudieron consultar las comisiones",
		})
	}

	var totalGenerated float64
	var totalPending float64
	var totalPaid float64

	for _, commission := range commissions {
		if commission.Status == "cancelled" {
			continue
		}

		totalGenerated += commission.CommissionAmount

		if commission.Status == "pending" {
			totalPending += commission.CommissionAmount
		}

		if commission.Status == "paid" {
			totalPaid += commission.CommissionAmount
		}
	}

	return c.JSON(fiber.Map{
		"success": true,
		"summary": fiber.Map{
			"total_generated": totalGenerated,
			"total_pending":   totalPending,
			"total_paid":      totalPaid,
		},
		"total":       len(commissions),
		"commissions": commissions,
	})
}