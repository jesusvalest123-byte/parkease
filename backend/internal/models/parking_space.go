package models

import "time"

type ParkingSpace struct {
	ID              int64     `gorm:"primaryKey;autoIncrement" json:"id"`
	ParkingLotID    int64     `gorm:"not null;index" json:"parking_lot_id"`
	VehicleType     string    `gorm:"size:20;not null" json:"vehicle_type"`
	TotalSpaces     int       `gorm:"not null" json:"total_spaces"`
	AvailableSpaces int       `gorm:"not null" json:"available_spaces"`
	HourlyRate      float64   `gorm:"not null" json:"hourly_rate"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`

	ParkingLot ParkingLot `gorm:"foreignKey:ParkingLotID" json:"-"`
}