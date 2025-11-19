import Joi from "joi";
import mongoose from "mongoose";
import { formatError, paramDetail } from "../utils/errorFormatter.js";

export const validate = (schemaObj = {}) => {
  return (req, res, next) => {
    try {
      const details = [];

      // Generic validator for any part: body, query, params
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
              issue: d.message.replace(/"/g, ""), // cleaner message
            })
          );

          const payload = formatError({
            code: "VALIDATION_ERROR",
            message: `${partName} validation failed`,
            status: 422,
            details,
            path: req.originalUrl,
          });

          return res.status(422).json(payload);
        }

        req[partName] = value; // validated & cleaned
      };

      // Validate all parts
      validatePart("body");
      validatePart("query");
      validatePart("params");

      // Auto ObjectId validation for any param ending with "Id"
      if (req.params) {
        for (const [key, value] of Object.entries(req.params)) {
          if (key.toLowerCase().endsWith("id")) {
            if (!mongoose.Types.ObjectId.isValid(value)) {
              const payload = formatError({
                code: "RESOURCE_NOT_FOUND",
                message: "The requested resource does not exist",
                status: 404,
                details: [paramDetail(key, "Invalid ObjectId format")],
                path: req.originalUrl,
              });
              return res.status(404).json(payload);
            }
          }
        }
      }

      next();
    } catch (err) {
      const payload = formatError({
        code: "INTERNAL_ERROR",
        message: "Validation middleware failure",
        status: 500,
        details: [{ field: "validation", issue: err.message }],
        path: req.originalUrl,
      });
      return res.status(500).json(payload);
    }
  };
};
