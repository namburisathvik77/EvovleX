import axios from "axios";

// Dynamically determine the backend API URL:
// 1. On localhost / 127.0.0.1, always use the local backend (respecting VITE_API_URL only if it is also local).
// 2. On a private LAN IP (e.g. 192.168.x.x:5173), route to http://<hostname>:5000/api for mobile testing.
// 3. In production, use VITE_API_URL from .env or fall back to https://evovlex-2k26.onrender.com/api.
const getBaseUrl = () => {
    const envUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");

    if (typeof window !== "undefined" && window.location && window.location.hostname) {
        const hostname = window.location.hostname;
        if (hostname === "localhost" || hostname === "127.0.0.1") {
            return envUrl && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(envUrl)
                ? envUrl
                : `http://${hostname}:5000/api`;
        }
        if (/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(hostname)) {
            return `http://${hostname}:5000/api`;
        }
    }

    if (envUrl) {
        return envUrl;
    }

    return "https://evovlex-2k26.onrender.com/api";
};

const API = axios.create({
    baseURL: getBaseUrl(),
    headers: {
        "Content-Type": "application/json",
    },
});

/**
 * Check if an ACM ID (e.g. 26ACMXXX) and its registered Gmail match in ACE_REG
 */
export const checkMemberId = async (acmId, email) => {
    API.defaults.baseURL = getBaseUrl();
    const base = (API.defaults.baseURL || "").replace(/\/+$/, "");
    const cleanId = encodeURIComponent(String(acmId || "").trim().toUpperCase().replace(/\s+/g, ""));
    const cleanEmail = encodeURIComponent(String(email || "").trim().toLowerCase());

    const endpoint = base.endsWith("/api")
        ? `/registrations/check-member/${cleanId}?email=${cleanEmail}`
        : `/api/registrations/check-member/${cleanId}?email=${cleanEmail}`;

    const response = await API.get(endpoint);
    return response.data;
};

/**
 * Submit participant registration (online UPI or secret offline desk)
 */
export const registerParticipant = async (data) => {
    API.defaults.baseURL = getBaseUrl();

    const base = (API.defaults.baseURL || "").replace(/\/+$/, "");
    const endpoint = base.endsWith("/api")
        ? "/registrations"
        : "/api/registrations";

    const response = await API.post(
        endpoint,
        data
    );

    return response.data;
};

/**
 * Fetch dynamic payment configuration (Free for ACM Members, Non-ACM ₹30 QR URL, UPI ID, Payee Name)
 */
export const fetchPaymentConfig = async () => {
    try {
        API.defaults.baseURL = getBaseUrl();
        const base = (API.defaults.baseURL || "").replace(/\/+$/, "");
        const endpoint = base.endsWith("/api")
            ? "/registrations/payment-info"
            : "/api/registrations/payment-info";

        const response = await API.get(endpoint);
        return response.data;
    } catch (err) {
        console.warn("Could not fetch remote payment config, using defaults:", err?.message);
        return {
            success: true,
            qrAcmUrl: "",
            qrNonAcmUrl: (import.meta.env.VITE_PAYMENT_QR_NON_ACM_30_URL || "").trim(),
            upiId: "srkr.acm@upi",
            payeeName: "SRKR ACM Student Chapter",
            acmFee: 0,
            nonAcmFee: 30,
            registrationsClosed: false,
            totalRegistrations: 0,
            maxRegistrations: 215,
        };
    }
};

/**
 * Secret coordinator toggle to close or reopen registrations globally (passcode protected)
 */
export const toggleRegistrationStatus = async (passcode, closed) => {
    API.defaults.baseURL = getBaseUrl();
    const base = (API.defaults.baseURL || "").replace(/\/+$/, "");
    const endpoint = base.endsWith("/api")
        ? "/registrations/toggle-status"
        : "/api/registrations/toggle-status";

    const response = await API.post(endpoint, { passcode, closed });
    return response.data;
};


