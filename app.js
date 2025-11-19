import express from "express";
import cors from "cors";
import mongoose from "mongoose";
export const app = express();
import { router as userRouter } from "./routes/user.js";
import { router as projectRouter } from "./routes/project.js";

mongoose
  .connect(
    "mongodb+srv://wassimouertany:KimaSamFil3sal@cluster0.uaxdvct.mongodb.net/pfe_tracker_db"
  )
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

app.use(cors());
app.use(express.json());

app.use("/api/users", userRouter);
app.use("/api/projects", projectRouter);
import { swaggerUiMiddleware, swaggerSpec } from "./config/swagger.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";

app.use(
  "/api-docs",
  swaggerUiMiddleware.serve,
  swaggerUiMiddleware.setup(swaggerSpec)
);

app.use(notFoundHandler);

app.use(errorHandler);
