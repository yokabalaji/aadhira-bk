import { Method } from "axios";

const events: Record<
  string,
  {
    service?: string;
    url: string;
    method: Method;
  }
> = {
  userFetch: {
    service: "user-service",
    url: "user",
    method: "get",
  },
  adminFetch: {
    service: "admin-service",
    url: "admin",
    method: "get",
  },
  updateUserWallet: {
    service: "user-service",
    url: "user/wallet",
    method: "patch",
  },
  updateAdminWallet: {
    service: "admin-service",
    url: "admin/wallet",
    method: "patch",
  },
};

export default events;
