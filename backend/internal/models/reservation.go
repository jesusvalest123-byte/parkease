package models

import "time"

type Reservation struct {
	ID             int64     `gorm:"primaryKey;autoIncrement" json:"id"`
	UserID         int64     `gorm:"not null;index" json:"user_id"`
	ParkingLotID   int64     `gorm:"not null;index" json:"parking_lot_id"`
	ParkingSpaceID int64     `gorm:"not null;index" json:"parking_space_id"`
	StartTime      time.Time `gorm:"not null" json:"start_time"`
	EndTime        time.Time `gorm:"not null" json:"end_time"`
	TotalPrice     float64   `gorm:"not null" json:"total_price"`
	Status         string    `gorm:"size:20;not null;default:confirmed" json:"status"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`


	User         User         `gorm:"foreignKey:UserID" json:"user"`
	ParkingLot   ParkingLot   `gorm:"foreignKey:ParkingLotID" json:"parking_lot"`
	ParkingSpace ParkingSpace `gorm:"foreignKey:ParkingSpaceID" json:"parking_space"`
	
}