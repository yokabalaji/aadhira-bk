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
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpError = void 0;
exports.default = default_1;
class HttpError extends Error {
    // fields
    constructor(message, statusCode = 500) {
        super(`${statusCode}^^^${message}`);
        this.status = statusCode;
        this.name = "";
    }
}
exports.HttpError = HttpError;
function default_1(err, req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        err.name = "";
        if ((err === null || err === void 0 ? void 0 : err.message.split("^^^").length) > 1) {
            err.status = parseInt(err === null || err === void 0 ? void 0 : err.message.split("^^^")[0]);
            err.message = err === null || err === void 0 ? void 0 : err.message.split("^^^")[1];
        }
        res.status((err === null || err === void 0 ? void 0 : err.status) || 500).json({
            success: false,
            message: err === null || err === void 0 ? void 0 : err.message,
            stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
        });
    });
}
