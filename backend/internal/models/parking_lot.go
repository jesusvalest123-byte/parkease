package models

import "time"

type ParkingLot struct {
	ID          int64     `gorm:"primaryKey;autoIncrement" json:"id"`
	OwnerID     int64     `gorm:"not null;index" json:"owner_id"`
	Name        string    `gorm:"size:150;not null" json:"name"`
	Description string    `gorm:"type:text" json:"description"`
	Address     string    `gorm:"size:255;not null" json:"address"`
	Locality    string    `gorm:"size:100;not null;index" json:"locality"`
	Latitude    *float64  `json:"latitude"`
	Longitude   *float64  `json:"longitude"`
	Phone       string    `gorm:"size:20" json:"phone"`
	OpeningTime string    `gorm:"size:10" json:"opening_time"`
	ClosingTime string    `gorm:"size:10" json:"closing_time"`
	IsActive    bool      `gorm:"default:true" json:"is_active"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`

	Owner User `gorm:"foreignKey:OwnerID" json:"owner"`
}
