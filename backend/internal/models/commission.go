package models

import "time"

type Commission struct {
	ID             int64     `gorm:"primaryKey;autoIncrement" json:"id"`
	ReservationID  int64     `gorm:"not null;uniqueIndex" json:"reservation_id"`
	ParkingLotID   int64     `gorm:"not null;index" json:"parking_lot_id"`
	ReservationAmount float64 `gorm:"not null" json:"reservation_amount"`
	CommissionRate float64   `gorm:"not null;default:5" json:"commission_rate"`
	CommissionAmount float64 `gorm:"not null" json:"commission_amount"`
	ParkingLotAmount float64 `gorm:"not null" json:"parking_lot_amount"`
	Status         string    `gorm:"size:20;not null;default:pending" json:"status"`
	PaidAt         *time.Time `json:"paid_at"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`

	Reservation Reservation `gorm:"foreignKey:ReservationID" json:"-"`
	ParkingLot  ParkingLot  `gorm:"foreignKey:ParkingLotID" json:"parking_lot"`
}