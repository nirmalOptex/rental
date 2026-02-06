import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "../modules/users/user.entity";
import { Item } from "../modules/items/items.entity";
import { Booking } from "../modules/booking/booking.entity";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: "localhost",
  port: 5432,
  username: "postgres",
  password: "123123",
  database: "rental_db",
  synchronize: true, // Enabled to recreate tables
  logging: false,
  entities: [User, Item ,Booking], 
});
