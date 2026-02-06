
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { User } from "../users/user.entity";
import { Item } from "../items/items.entity";

export enum BookingStatus {
  HOLD = "hold", // Initial state, 10-minute expiry window
  CONFIRMED = "confirmed", // Payment confirmed, booking locked
  EXPIRED = "expired", // Hold window expired without confirmation
  DECLINED = "declined", // Owner rejected (optional)
  CANCELLED = "cancelled", // User cancelled
}

@Entity()
export class Booking {
  @PrimaryGeneratedColumn("uuid")
  declare id: string;

  @ManyToOne(() => User, (user) => user.id)
  declare renter: User;

  @ManyToOne(() => Item, (item) => item.id)
  declare item: Item;

  @Column({ type: "date" })
  declare startDate: string;

  @Column({ type: "date" })
  declare endDate: string;

  @Column({ type: "enum", enum: BookingStatus, default: BookingStatus.HOLD })
  declare status: BookingStatus;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  declare totalPrice: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  declare securityDeposit: number;

  @Column({ default: false })
  declare insurance: boolean;

  // ⏱️ 10-minute expiry window for HOLD status
  @Column({ type: "timestamp" })
  declare expiresAt: Date;

  @CreateDateColumn()
  declare createdAt: Date;

  @UpdateDateColumn()
  declare updatedAt: Date;
}