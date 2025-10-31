import express, { Request, Response } from "express";
import config from "./configs/config";
import cors from "cors";
import routes from "./routes/routes";
import connection from "./configs/db.config";
import notFoundMiddleware from "@aathiraa/common/dist/middlewares/not-found.middleware";
import errorMiddleware from "@aathiraa/common/dist/middlewares/error.middleware";
const app = express();
connection();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.listen(config.PORT, () => {
  console.log(`Admin Service running @${config.PORT}`);
});

routes.forEach(({ route, router }) => {
  app.use(route, router);
});
app.get("/", async (req: Request, res: Response) => {
  res.send("admin service");
});
app.use(notFoundMiddleware);
app.use(errorMiddleware);