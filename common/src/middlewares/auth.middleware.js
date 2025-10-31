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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const error_middleware_1 = require("./error.middleware");
const express_async_handler_1 = __importDefault(require("express-async-handler"));
const config_1 = __importDefault(require("../config"));
const error_message_1 = __importDefault(require("../lang/error.message"));
exports.authMiddleware = (0, express_async_handler_1.default)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith("Bearer ")) {
            const token = authHeader.split(" ")[1];
            if (!token) {
                throw new error_middleware_1.HttpError(error_message_1.default.UNAUTHORIZED, 401);
            }
            try {
                const data = jsonwebtoken_1.default.verify(token, config_1.default.JWT_SECRET || "");
                req.user = data;
                next();
            }
            catch (err) {
                throw new error_middleware_1.HttpError(error_message_1.default.UNAUTHORIZED, 401);
            }
        }
        else {
            throw new error_middleware_1.HttpError(error_message_1.default.TOKEN_NOT_FOUND, 404);
        }
    }
    catch (error) {
        throw new Error(error);
    }
}));
