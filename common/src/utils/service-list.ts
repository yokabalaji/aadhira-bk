import config from "../config";

export default [
  {
    service: "user-service",
    port: config.USER_PORT,
    route: "/user",
  },
  {
    service: "admin-service",
    port: config.ADMIN_PORT,
    route: "/admin",
  },
  {
    service: "fund-service",
    port: config.FUND_PORT,
    route: "/fund-request",
  },
  {
    service: "history-service",
    port: config.HISTORY_PORT,
    route: "/history",
  },
  {
    service: "job-service",
    port: config.JOB_PORT,
    route: "/job",
  },
  {
    service: "property-service",
    port: config.PROPERTY_PORT,
    route: "/property",
  },
  {
    service: "recharge-service",
    port: config.THIRD_PARTY_SERVICE,
    route: "/recharge",
  },
];
