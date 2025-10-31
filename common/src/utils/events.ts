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
    url: "user",
    service: "user-service",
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
  postHistory: {
    service: "history-service",
    url: "history",
    method: "post",
  },
  updateUser: {
    service: "user-service",
    url: "user/update-user",
    method: "patch",
  },
  userCount: {
    service: "user-service",
    url: "user/count/user",
    method: "get",
  },
  propertyCount: {
    service: "property-service",
    url: "property/property-count/count",
    method: "get",
  },
  postNotificationUser: {
    service: "user-service",
    url: "notification/user",
    method: "post",
  },
};

export default events;
