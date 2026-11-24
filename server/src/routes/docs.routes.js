import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { openApiDocument } from "../docs/openapi.js";

export const docsRouter = Router();

docsRouter.get("/openapi.json", (req, res) => {
  res.status(200).json(openApiDocument);
});

docsRouter.use("/", swaggerUi.serve, swaggerUi.setup(openApiDocument));
