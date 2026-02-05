import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from "typeorm";

export enum UserRole {
  RENTER = "renter",
  OWNER = "owner",
  ADMIN = "admin",
}

@Entity()
export class User {
  @PrimaryGeneratedColumn("uuid")
  declare id: string;

  @Column({ unique: true })
  declare email: string;

  @Column()
  declare password: string;

  @Column()
  declare fullName: string;

  @Column({ default: false })
  declare isEmailVerified: boolean;

  @Column({ type: "timestamp", nullable: true })
  declare emailVerificationExpires: Date | null;

  @Column({ default: false })
  declare isOwner: boolean;

  @Column({ nullable: true })
  declare phoneNumber: string;

  @Column({ nullable: true })
  declare location: string;

  @Column({ default: 0 })
  declare rating: number;

  @Column({ type: "varchar", nullable: true })
  declare emailVerificationToken: string | null;

  @CreateDateColumn()
  declare createdAt: Date;

  @Column({
    type: "enum",
    enum: UserRole,
    default: UserRole.RENTER,
  })
  declare role: UserRole;
}
