import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm"
import { User } from "../users/user.entity"

export enum ItemCategory {
  VEHICLE = "vehicle",
  CAMERA = "camera",
  TOOL = "tool",
  OTHER = "other",
}

@Entity()
export class Item {
  @PrimaryGeneratedColumn("uuid")
  declare id: string

  @Column()
  declare title: string

  @Column({ type: "text" })
  declare description: string

  @Column({ type: "enum", enum: ItemCategory, default: ItemCategory.OTHER })
  declare category: ItemCategory

  @Column("decimal", { precision: 10, scale: 2 })
  declare pricePerDay: number

  @Column("decimal", { precision: 10, scale: 2, default: 0 })
  declare securityDeposit: number

  @Column()
  declare location: string

  @Column({ default: true })
  declare isActive: boolean

  @ManyToOne(() => User, (user) => user.id)
  declare owner: User

  @CreateDateColumn()
  declare createdAt: Date

  @UpdateDateColumn()
    declare updatedAt: Date
}
