import express, { Request, Response, urlencoded } from "express";
import config from "./configs/config";
import cors from "cors";
import routes from "./routes/routes";
import notFoundMiddleware from "@aathiraa/common/dist/middlewares/not-found.middleware";
import errorMiddleware from "@aathiraa/common/dist/middlewares/error.middleware";
import connection from "./configs/db.config";
const app = express();
connection();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.listen(config.PORT, () => {
  console.log(`Job Service running @${config.PORT}`);
});

routes.forEach(({ route, router }) => {
  app.use(route, router);
});
app.get("/", async (req: Request, res: Response) => {
  res.send("job service");
});
app.use(notFoundMiddleware);
app.use(errorMiddleware);
