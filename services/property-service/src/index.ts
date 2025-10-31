import express, { Request, Response } from "express";
import config from "./configs/config";
import cors from "cors";
import routes from "./routes/routes";
import notFoundMiddleware from "@aathiraa/common/dist/middlewares/not-found.middleware";
import errorMiddleware from "@aathiraa/common/dist/middlewares/error.middleware";
import connection from "./configs/db.config";
import dotenv from "dotenv";
const app = express();
dotenv.config();

connection();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.listen(config.PORT, () => {
  console.log(`Property Service running @${config.PORT}`);
});

routes.forEach(({ route, router }) => {
  app.use(route, router);
});

app.get("/", async (req: Request, res: Response) => {
  res.send("property service");
});
app.use(notFoundMiddleware);
app.use(errorMiddleware);
