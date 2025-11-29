import express from "express";
import cors from "cors";
import mongoose from "mongoose";

export const app = express();

import { router as userStoryRouter } from "./routes/userstory.js";
import { router as userRouter } from "./routes/user.js";
import { router as projectRouter } from "./routes/project.js";
import { router as sprintRouter } from "./routes/sprint.js";
import { router as reportVersionRouter } from "./routes/reportVersion.js";
import taskRoutes from "./routes/taskRoutes.js"; // AJOUT DES ROUTES TASKS (TEAM C)
import meetingRoutes from "./routes/meetingRoutes.js";
import validationRoutes from "./routes/validationRoutes.js";

//TEAM A
import { router as dashboardRouter } from "./routes/dashboard.js";

mongoose
  .connect(
    "mongodb+srv://wassimouertany:KimaSamFil3sal@cluster0.uaxdvct.mongodb.net/pfe_tracker_db"
  )
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

app.use(cors());
app.use(express.json());

// AJOUT DES ROUTES
app.use("/api/users", userRouter);
app.use("/api/projects", projectRouter);
app.use("/api/sprints", sprintRouter);
app.use("/api/userstories", userStoryRouter);
app.use("/api/report-versions", reportVersionRouter);
app.use("/api/tasks", taskRoutes); // AJOUT DE LA ROUTE TASKS (TEAM C)
app.use("/api/meetings", meetingRoutes);
app.use("/api/validations", validationRoutes);

//TEAM A
app.use("/api/dashboard", dashboardRouter);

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
