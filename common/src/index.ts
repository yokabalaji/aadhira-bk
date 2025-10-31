import errorMessage from "./lang/error.message";
import successMessage from "./lang/success.message";
import { authMiddleware } from "./middlewares/auth.middleware";
import errorMiddleware from "./middlewares/error.middleware";
import notFoundMiddleware from "./middlewares/not-found.middleware";
import useApi from "./utils/CommunicationManager";
import events from "./utils/events";
import jwtConfig from "./utils/jwt.config";
import { Repository } from "./utils/Repository";
import serviceList from "./utils/service-list";
import { successResponse } from "./utils/success.response";

export default {
  errorMessage,
  successMessage,
  authMiddleware,
  errorMiddleware,
  notFoundMiddleware,
  useApi,
  events,
  jwtConfig,
  Repository,
  serviceList,
  successResponse,
};
