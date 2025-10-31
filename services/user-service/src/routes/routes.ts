import authRouter from "./auth.routes";
import userRouter from "./user.routes";
import navRouter from "./notification.routes";
import upiRouter from "./transaction.routes";

export default [
  { route: "/auth", router: authRouter },
  { route: "/user", router: userRouter },
  { route: "/notification", router: navRouter },
  { route: "/transaction", router: upiRouter },
];
