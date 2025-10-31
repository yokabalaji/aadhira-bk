import dotenv from "dotenv";
import path from "path";
import serviceList from "../common/src/utils/service-list";
import config from "./config";
dotenv.config();

const servers = [
  {
    url: "http://13.202.133.11",
  },
  ...(serviceList.map(({ port }) => ({ url: `http://13.202.133.11:${port}` })) || []),
  // {
  //   url: `https://api.aathiraacommunications.com`,
  // },
  {
    url: `http://localhost:${config.GATEWAY_PORT}`,
  },
  ...(serviceList.map(({ port }) => ({ url: `http://localhost:${port}` })) || []),
  // {
  //   url: `https://3rtpn6f8-5000.inc1.devtunnels.ms/`,
  // },
  // ...(serviceList.map(({ port }) => ({ url: `https://3rtpn6f8-${port}.inc1.devtunnels.ms/` })) || []),
  // {
  //   url: `https://z2vmn311-5000.inc1.devtunnels.ms/`,
  // },
  // ...(serviceList.map(({ port }) => ({ url: `https://z2vmn311-${port}.inc1.devtunnels.ms/` })) || []),
  // {
  //   url: `https://8zgmxhd0-5000.inc1.devtunnels.ms/`,
  // },
  // ...(serviceList.map(({ port }) => ({ url: `https://8zgmxhd0-${port}.inc1.devtunnels.ms/` })) || []),
];

export const swaggerOptions = {
  swaggerDefinition: {
    openapi: "3.0.0",
    info: {
      title: "Aathiraa communications Server Api Documentation",
      version: "1.0.0",
      description: `
    Service Ports:

    - Gateway Service: 5000
    - User Service: 5001
    - Admin Service: 5002
    - Fund Service: 5003
    - History Service: 5004
    - Job Service: 5005
    - Property Service: 5006
    - Recharge Service: 5007
  `,
    },
    servers,
    components: {
      schemas: {
        ErrorResponse: {
          type: "object",
          properties: {
            statusCode: {
              type: "integer",
              example: 400,
            },
            message: {
              type: "string",
              example: "Invalid request",
            },
            error: {
              type: "string",
              example: "Bad Request",
            },
          },
        },
      },
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: serviceList.map(({ service }) => path.resolve(__dirname, `../services/${service}/src/routes/*.ts`)),
};
