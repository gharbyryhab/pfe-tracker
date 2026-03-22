import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

export const app = express();

import { router as userStoryRouter } from "./routes/userstory.js";
import { router as userRouter } from "./routes/user.js";
import { router as projectRouter } from "./routes/project.js";
import { router as sprintRouter } from "./routes/sprint.js";
import { router as reportVersionRouter } from "./routes/reportVersion.js";
import taskRoutes from "./routes/taskRoutes.js";
import meetingRoutes from "./routes/meetingRoutes.js";
import validationRoutes from "./routes/validationRoutes.js";
import { router as dashboardRouter } from "./routes/dashboard.js";
import { router as reportRouter } from "./routes/reportRoutes.js"; 


mongoose
  mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));
  
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.use("/api/users", userRouter);
app.use("/api/projects", projectRouter);
app.use("/api/sprints", sprintRouter);
app.use("/api/userstories", userStoryRouter);
app.use("/api/report-versions", reportVersionRouter);
app.use("/api/tasks", taskRoutes);
app.use("/api/meetings", meetingRoutes);
app.use("/api/validations", validationRoutes);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/reports", reportRouter);

import { swaggerUiMiddleware, swaggerSpec } from "./config/swagger.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";

// Swagger Docs
app.use(
  "/api-docs",
  swaggerUiMiddleware.serve,
  swaggerUiMiddleware.setup(swaggerSpec)
);

// Not Found Handler
app.use(notFoundHandler);

// Global Error Handler
app.use(errorHandler);