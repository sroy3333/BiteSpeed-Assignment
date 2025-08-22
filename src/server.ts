import cors from "cors";
import express from "express";
import bodyParser from "body-parser";
import contactRoutes from "./routes/contactRoutes";
import { sequelize } from "./config/db";
import { Contact } from "./models/contactModel";
import path from "path";


const app = express();
app.use(bodyParser.json());
app.use(cors()); // <-- allow all origins (ok for dev)

// Routes
app.use("/api", contactRoutes);
app.use(express.static(path.join(__dirname, "../Frontend/dist")));

// Start server after DB sync
(async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected");

    await sequelize.sync({ alter: true });
    console.log("Models synced");

    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error);
  }
})();
 