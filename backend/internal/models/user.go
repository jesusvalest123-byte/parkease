package models

import "time"

type User struct {
    ID        int64     `gorm:"primaryKey;autoIncrement" json:"id"`
    Name      string    `gorm:"size:100;not null" json:"name"`
    Email     string    `gorm:"size:150;uniqueIndex;not null" json:"email"`
    Password  string    `gorm:"not null" json:"-"`
    Phone     string    `gorm:"size:20" json:"phone"`
    Role      string    `gorm:"size:20;not null;default:driver" json:"role"`
    CreatedAt time.Time `json:"created_at"`
    UpdatedAt time.Time `json:"updated_at"`
}