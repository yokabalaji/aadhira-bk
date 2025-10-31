"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = useApi;
const axios_1 = __importDefault(require("axios"));
const config_1 = __importDefault(require("../config"));
const events_1 = __importDefault(require("./events"));
const error_middleware_1 = require("../middlewares/error.middleware");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
function useApi(req_1, event_1) {
    return __awaiter(this, arguments, void 0, function* (req, event, _a = {}) {
        var _b;
        var { baseURL, urlParam, headers } = _a, configOverrides = __rest(_a, ["baseURL", "urlParam", "headers"]);
        const { USER_PORT, ADMIN_PORT, HISTORY_PORT } = process.env;
        const eventConfig = events_1.default[event];
        if (!eventConfig) {
            throw new Error(`Event "${event}" not found in events configuration.`);
        }
        const { url, method, service } = eventConfig;
        try {
            if (!("authorization" in req.headers)) {
                throw new error_middleware_1.HttpError("Unauthorized access - missing token", 401);
            }
            const servicePort = service === "user-service"
                ? USER_PORT
                : service === "admin-service"
                    ? ADMIN_PORT
                    : service === "history-service"
                        ? HISTORY_PORT
                        : "";
            const response = yield (0, axios_1.default)(Object.assign({ url: `${baseURL !== null && baseURL !== void 0 ? baseURL : config_1.default.BASE_URL}${!!baseURL ? "" : servicePort}/${url}${urlParam ? `/${urlParam}` : ""}`, method, headers: Object.assign({ Authorization: req.headers.authorization }, (headers || {})) }, configOverrides));
            return response.data;
        }
        catch (error) {
            console.error(`Error calling "${event}" API:`, error.message);
            throw new Error((_b = error.message) !== null && _b !== void 0 ? _b : "Unknown API error");
        }
    });
}
