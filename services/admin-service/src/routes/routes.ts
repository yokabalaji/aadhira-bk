import roleRouter from "./role.routes";
import adminRouter from "./admin.routes";
import commissionRouter from "./commission.routes";

export default [
  {
    route: "/role",
    router: roleRouter,
  },
  {
    route: "/admin",
    router: adminRouter,
  },
  {
    route: "/commission",
    router: commissionRouter,
  },
];
