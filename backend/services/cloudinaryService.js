import crypto from "crypto";

/**
 * Uploads a base64 data URL (e.g. payment screenshot) to Cloudinary using signed REST API v1_1.
 * Returns the hosted secure_url, or null if Cloudinary is not fully configured or upload fails.
 */
export const uploadPaymentScreenshotToCloudinary = async (
    base64DataUrl,
    { registrationNumber, utrId } = {}
) => {
    if (!base64DataUrl || typeof base64DataUrl !== "string") {
        return null;
    }

    // Already an external URL
    if (/^https?:\/\//i.test(base64DataUrl.trim())) {
        return base64DataUrl.trim();
    }

    const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
    const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
    const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();
    const folder = (process.env.CLOUDINARY_UPLOAD_FOLDER || "evolvex/payments").trim();

    if (!cloudName || !apiKey || !apiSecret) {
        console.warn("⚠️ Cloudinary credentials incomplete (need CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET). Falling back to DB base64.");
        return null;
    }

    try {
        const timestamp = Math.floor(Date.now() / 1000);
        const safeReg = String(registrationNumber || "REG").replace(/[^a-zA-Z0-9_-]/g, "");
        const safeUtr = String(utrId || Date.now()).replace(/[^a-zA-Z0-9_-]/g, "");
        const publicId = `payment_${safeReg}_${safeUtr}_${timestamp}`;

        // Cloudinary signature: alphabetical params joined by & + apiSecret, SHA-1 hex
        const paramsToSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}`;
        const signature = crypto
            .createHash("sha1")
            .update(`${paramsToSign}${apiSecret}`)
            .digest("hex");

        const formBody = new URLSearchParams();
        formBody.append("file", base64DataUrl);
        formBody.append("api_key", apiKey);
        formBody.append("timestamp", String(timestamp));
        formBody.append("folder", folder);
        formBody.append("public_id", publicId);
        formBody.append("signature", signature);

        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
            {
                method: "POST",
                body: formBody,
            }
        );

        const data = await response.json();
        if (!response.ok || !data.secure_url) {
            throw new Error(data?.error?.message || `Cloudinary HTTP ${response.status}`);
        }

        console.log(`☁️ Uploaded payment screenshot to Cloudinary: ${data.secure_url}`);
        return data.secure_url;
    } catch (err) {
        console.error("⚠️ Cloudinary upload failed (falling back to DB base64):", err.message);
        return null;
    }
};
