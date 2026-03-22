import Joi from "joi";
import mongoose from "mongoose";
import { formatError, paramDetail } from "../utils/errorFormatter.js";

export const validate = (schemaObj = {}) => {
  return (req, res, next) => {
    try {
      const details = [];

      const validatePart = (partName) => {
        const schema = schemaObj[partName];
        if (!schema) return;

        const { error, value } = schema.validate(req[partName], {
          abortEarly: false,
          stripUnknown: true,
        });

        if (error) {
          error.details.forEach((d) =>
            details.push({
              field: d.path.join("."),
              issue: d.message.replace(/"/g, ""),
            })
          );

          throw {
            code: "VALIDATION_ERROR",
            message: `${partName} validation failed`,
            status: 422,
            details,
          };
        }

        // req.query and req.params can be read-only in Express 5, mutate in place
        if (partName === "query" || partName === "params") {
          const target = req[partName];
          Object.keys(target).forEach((k) => delete target[k]);
          Object.assign(target, value);
        } else {
          req[partName] = value;
        }
      };

      // Validate request parts
      validatePart("body");
      validatePart("query");
      validatePart("params");

      // Auto ObjectId validation
      if (req.params) {
        for (const [key, value] of Object.entries(req.params)) {
          if (
            key.toLowerCase().endsWith("id") &&
            !mongoose.Types.ObjectId.isValid(value)
          ) {
            throw {
              code: "RESOURCE_NOT_FOUND",
              message: "The requested resource does not exist",
              status: 404,
              details: [paramDetail(key, "Invalid ObjectId format")],
            };
          }
        }
      }

      next(); 
    } catch (err) {
      const payload = formatError({
        code: err.code || "INTERNAL_ERROR",
        message: err.message || "Validation middleware failure",
        status: err.status || 500,
        details: err.details || [],
        path: req.originalUrl,
      });

      return res.status(payload.error.status).json(payload);
    }
  };
};
