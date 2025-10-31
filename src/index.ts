import express, { Request, Response } from "express";
import serviceList from "../common/src/utils/service-list";
import { createProxyMiddleware } from "http-proxy-middleware";
import config from "../configs/config";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { swaggerOptions } from "../configs/swagger.config";
const app = express();

serviceList.forEach(({ route, port }) => {
  app.use(
    route,
    createProxyMiddleware({
      target: `${config.BASE_URL}${port}`,
      changeOrigin: true,
    })
  );
});

app.listen(config.GATEWAY_PORT, () => {
  console.log(`API Gateway is running on port ${config.GATEWAY_PORT}`);
});

const spec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(spec));
app.use("/", async (req: Request, res: Response) => {
  res.send("Hello, all");
});
