// middlewares/auth.js
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { UnauthorizedError, ForbiddenError } from "./errorHandler.js";

export const loggedMiddleware = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header) {
      throw new UnauthorizedError("Missing Authorization header", [
        { field: "authorization", issue: "Header not provided" },
      ]);
    }

    const token = header.split(" ")[1];
    if (!token) {
      throw new UnauthorizedError("Invalid Authorization header format", [
        { field: "authorization", issue: "Token not found in header" },
      ]);
    }

    const decodedToken = jwt.verify(token, "RANDOM_TOKEN_SECRET");
    const userId = decodedToken.userId;

    const user = await User.findById(userId);
    if (!user) {
      throw new UnauthorizedError("User does not exist", [
        { field: "userId", issue: "Invalid token user reference" },
      ]);
    }

    req.auth = { userId, role: user.role };
    next();
  } catch (error) {
    next(error);
  }
};

export const isAdmin = (req, res, next) => {
  try {
    if (req.auth?.role === "admin") {
      return next();
    }

    throw new ForbiddenError("Access forbidden: Admins only", [
      { field: "role", issue: "User is not admin" },
    ]);
  } catch (error) {
    next(error);
  }
};

export const isStudent = (req, res, next) => {
  if (req.auth?.role === "student") return next();
  next(new ForbiddenError("Only students can access this endpoint"));
};

export const isStudentOrSupervisor = (req, res, next) => {
  const allowedRoles = ["student", "academic_supervisor", "company_supervisor"];
  if (allowedRoles.includes(req.auth?.role)) return next();
  next(new ForbiddenError("Only students or supervisors can access this endpoint"));
};

export const isAcademicSupervisor = (req, res, next) => {
  if (req.auth?.role === "academic_supervisor") return next();
  next(
    new ForbiddenError("Only academic supervisors can access this endpoint")
  );
};

export const isCompanySupervisor = (req, res, next) => {
  if (req.auth?.role === "company_supervisor") return next();
  next(new ForbiddenError("Only company supervisors can access this endpoint"));
};

/** Company supervisors must never access meeting-related APIs or data. */
export const forbidCompanySupervisor = (req, res, next) => {
  if (req.auth?.role === "company_supervisor") {
    return next(
      new ForbiddenError(
        "Company supervisors are not authorized to access meetings"
      )
    );
  }
  next();
};
