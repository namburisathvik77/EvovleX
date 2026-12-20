import Registration from "../models/Registration.js";
import { sendRegistrationEmail } from "./emailService.js";

const KEEP_ALIVE_INTERVAL_MS = 14 * 60 * 1000; // 14 minutes (prevents Render free-tier sleep)
const EMAIL_RETRY_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes (retries Pending/Failed emails)

let isRetryingEmails = false;

/**
 * Self-ping cron job to keep Render backend awake in production.
 */
const runKeepAlivePing = async () => {
    const backendUrl = (process.env.BACKEND_URL || "").trim().replace(/\/+$/, "");
    if (!backendUrl || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(backendUrl)) {
        return;
    }

    try {
        const res = await fetch(`${backendUrl}/`);
        console.log(`🕒 [Cron] Keep-alive ping -> ${backendUrl}/ (${res.status})`);
    } catch (err) {
        console.warn(`⚠️ [Cron] Keep-alive ping failed: ${err.message}`);
    }
};

/**
 * Retries any Pending or Failed confirmation emails from the last 24 hours.
 */
export const retryFailedEmails = async () => {
    if (isRetryingEmails) return;
    isRetryingEmails = true;

    try {
        const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const pendingDocs = await Registration.find({
            emailStatus: { $in: ["Pending", "Failed"] },
            createdAt: { $gte: cutoff },
        })
            .sort({ createdAt: 1 })
            .limit(10);

        if (pendingDocs.length === 0) return;

        console.log(`🕒 [Cron] Retrying ${pendingDocs.length} Pending/Failed confirmation email(s)...`);

        for (const doc of pendingDocs) {
            try {
                const sent = await sendRegistrationEmail({
                    name: doc.name,
                    email: doc.email,
                    isAcmMember: doc.isAcmMember,
                    qrToken: doc.qrToken,
                    registrationNumber: doc.registrationNumber,
                    branch: doc.branch,
                });
                if (sent) {
                    doc.emailStatus = "Sent";
                    await doc.save();
                    console.log(`✅ [Cron] Retry email sent to ${doc.email}`);
                }
            } catch (err) {
                console.warn(`⚠️ [Cron] Retry failed for ${doc.email}: ${err.message}`);
            }
        }
    } catch (err) {
        console.error("⚠️ [Cron] Email retry job error:", err.message);
    } finally {
        isRetryingEmails = false;
    }
};

/**
 * Starts background cron jobs (can be disabled via ENABLE_CRON_JOBS=false).
 */
export const startCronJobs = () => {
    if (process.env.ENABLE_CRON_JOBS === "false") {
        console.log("⏸️ Background cron jobs disabled (ENABLE_CRON_JOBS=false).");
        return;
    }

    const keepAliveTimer = setInterval(runKeepAlivePing, KEEP_ALIVE_INTERVAL_MS);
    keepAliveTimer.unref?.();

    const emailRetryTimer = setInterval(retryFailedEmails, EMAIL_RETRY_INTERVAL_MS);
    emailRetryTimer.unref?.();

    console.log("⏰ Cron jobs started: Keep-alive ping (14m) & Email retry (10m).");
};
