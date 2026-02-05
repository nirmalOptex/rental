import { AppDataSource } from "./config/data-source";
import app from "./app";
import dotenv from "dotenv"

dotenv.config()

const port = 5000;
AppDataSource.initialize()
  .then(() => {
    console.log("Database connected");
    app.listen(port, () => console.log(`Server running on port : ${port}`));
  })
  .catch(console.error);
