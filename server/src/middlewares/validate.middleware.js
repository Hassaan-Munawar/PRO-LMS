import { ApiError } from "../utils/apiError.js";

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params
    });

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message
      }));

      return next(ApiError.badRequest("Validation failed", details));
    }

    req.validated = result.data;
    return next();
  };
}
