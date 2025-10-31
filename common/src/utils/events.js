"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const events = {
    userFetch: {
        url: "user",
        service: "user-service",
        method: "get",
    },
    adminFetch: {
        service: "admin-service",
        url: "user",
        method: "get",
    },
    updateUserWallet: {
        service: "user-service",
        url: "user/wallet",
        method: "patch",
    },
    updateAdminWallet: {
        service: "admin-service",
        url: "admin/update/wallet",
        method: "patch",
    },
    postHistory: {
        service: "history-service",
        url: "history",
        method: "post",
    },
};
exports.default = events;
