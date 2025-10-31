import config from "../configs/config";

export const instantPayHeader = {
  Accept: "application/json",
  "Content-Type": "application/json",
  "X-Ipay-Auth-Code": config.IPAY_AUTH_CODE,
  "X-Ipay-Client-Id": config.IPAY_CLIENT_ID,
  "X-Ipay-Client-Secret": config.IPAY_CLIENT_SECRET,
  "X-Ipay-Endpoint-Ip": "49.47.217.2",
};
