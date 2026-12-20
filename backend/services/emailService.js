import dotenv from "dotenv";
import QRCode from "qrcode";

dotenv.config();

/**
 * Generates an attendance QR code as base64 string
 */
export const generateQrDataUrl = async (content) => {
    try {
        const qrDataUrl = await QRCode.toDataURL(content, {
            width: 320,
            margin: 2,
            color: {
                dark: "#0F172A",
                light: "#FFFFFF",
            },
            errorCorrectionLevel: "H",
        });
        return qrDataUrl;
    } catch (err) {
        console.error("Failed to generate QR Code:", err.message);
        return null;
    }
};

/**
 * Constructs a modern, mobile-friendly HTML email for EVOLVEX
 * Uses dedicated ACM Member template (no QR) when isAcmMember is true,
 * and keeps the Non-ACM QR template unchanged otherwise.
 */
const buildEmailHtml = ({ name, isAcmMember, qrDataUrl, registrationNumber }) => {
    const bannerUrl = (
        process.env.EMAIL_HEADER_IMAGE_URL ||
        "https://res.cloudinary.com/xroz1pt5/image/upload/f_auto/q_auto/IMG-20261220-WA0049.jpg"
    ).trim();

    if (isAcmMember) {
        return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>EVOLVEX Registration Confirmation</title>
    </head>

    <body style="
        margin: 0;
        padding: 0;
        background-color: #f4f6f9;
        font-family: Arial, Helvetica, sans-serif;
    ">

        <table width="100%" cellpadding="0" cellspacing="0"
            style="background-color: #f4f6f9; padding: 30px 10px;">

            <tr>
                <td align="center">

                    <table width="600" cellpadding="0" cellspacing="0"
                        style="
                            max-width: 600px;
                            width: 100%;
                            background-color: #ffffff;
                            border-radius: 12px;
                            overflow: hidden;
                        ">

                        <!-- Header Banner -->
                        <tr>
                            <td style="padding: 0; margin: 0; line-height: 0; font-size: 0; background-color: #101827;">
                                <img
                                    src="${bannerUrl}"
                                    alt="EVOLVEX - Evolve the Ordinary | SRKR ACM Student Chapter"
                                    width="600"
                                    style="width: 100%; max-width: 600px; height: auto; display: block; border: 0; margin: 0;"
                                />
                            </td>
                        </tr>

                        <!-- Main Content -->
                        <tr>
                            <td style="padding: 35px 30px; color: #333333;">

                                <h2 style="
                                    color: #111827;
                                    font-size: 22px;
                                ">
                                    Dear ${name || "Participant"},
                                </h2>

                                <p style="font-size: 15px; line-height: 1.7;">
                                    Congratulations! 🎉 Your registration for
                                    <strong>EVOLVEX – Evolve the Ordinary</strong>
                                    has been successfully confirmed.
                                </p>

                                <p style="font-size: 15px; line-height: 1.7;">
                                    Get ready for an engaging technical experience
                                    designed to explore the potential of AI,
                                    enhance your learning approaches, and foster
                                    innovative thinking.
                                </p>

                                <!-- Event Schedule -->
                                <div style="
                                    background-color: #f0fdf8;
                                    border-left: 4px solid #10b981;
                                    padding: 20px;
                                    margin: 25px 0;
                                    border-radius: 6px;
                                ">

                                    <h3 style="
                                        margin-top: 0;
                                        color: #047857;
                                        font-size: 18px;
                                    ">
                                        Event Schedule
                                    </h3>

                                    <p style="margin: 12px 0;">
                                        📅 <strong>Date:</strong>
                                        23rd December 2026
                                    </p>

                                    <p style="margin: 12px 0;">
                                        ⏰ <strong>Time:</strong>
                                        9:00 AM – 4:30 PM
                                    </p>

                                    <p style="margin: 12px 0;">
                                        📍 <strong>Venue:</strong>
                                        CSE Mini Auditorium
                                    </p>

                                </div>

                                <!-- ACM Important Note -->
                                <div style="
                                    background-color: #fff7ed;
                                    border: 1px solid #fed7aa;
                                    padding: 18px;
                                    border-radius: 8px;
                                    margin: 25px 0;
                                ">

                                    <h3 style="
                                        margin: 0 0 10px;
                                        color: #c2410c;
                                        font-size: 16px;
                                    ">
                                        ⚠️ Important Note
                                    </h3>

                                    <p style="
                                        margin: 0;
                                        font-size: 14px;
                                        line-height: 1.7;
                                        color: #7c2d12;
                                    ">
                                        As you are an <strong>ACM member</strong>,
                                        please make sure to bring your
                                        <strong>ACM ID</strong> for verification
                                        at the event entrance. It is mandatory
                                        for entry.
                                    </p>

                                </div>

                                <p style="font-size: 15px; line-height: 1.7;">
                                    We look forward to welcoming you to
                                    <strong>EVOLVEX!</strong> Hope this experience
                                    marks a meaningful step in your technical
                                    and academic journey.
                                </p>

                                <p style="
                                    margin-top: 30px;
                                    font-size: 15px;
                                    line-height: 1.6;
                                ">
                                    Warm regards,<br>
                                    <strong>Team ACM</strong>
                                </p>

                            </td>
                        </tr>

                        <!-- Footer -->
                        <tr>
                            <td align="center" style="
                                background-color: #101827;
                                padding: 18px;
                                color: #9ca3af;
                                font-size: 12px;
                            ">
                                © 2026 Team ACM | EVOLVEX – Evolve the Ordinary
                            </td>
                        </tr>

                    </table>

                </td>
            </tr>
        </table>

    </body>
    </html>
    `;
    }

    const qrSectionHtml = !isAcmMember && qrDataUrl ? `
                                <!-- Registration QR Code -->
                                <div style="
                                    background-color: #f8fafc;
                                    border: 1px solid #cbd5e1;
                                    padding: 20px;
                                    margin: 25px 0;
                                    border-radius: 8px;
                                    text-align: center;
                                ">
                                    <h3 style="
                                        margin: 0 0 14px;
                                        color: #0f172a;
                                        font-size: 16px;
                                    ">
                                        Your Registration QR Code 📲
                                    </h3>

                                    <div style="
                                        background: #ffffff;
                                        padding: 12px;
                                        display: inline-block;
                                        border-radius: 10px;
                                        border: 1px solid #cbd5e1;
                                    ">
                                        <img
                                            src="cid:attendance-qr.png"
                                            alt="Your Registration QR Code"
                                            width="220"
                                            height="220"
                                            style="display: block; margin: 0 auto; max-width: 100%; height: auto;"
                                        />
                                    </div>

                                    <p style="
                                        margin: 12px 0 0;
                                        font-size: 13.5px;
                                        line-height: 1.6;
                                        color: #475569;
                                    ">
                                        Please keep this QR code handy and present it at the registration desk for event entry.
                                    </p>
                                </div>
    ` : "";

    const regLineHtml = registrationNumber ? `
                                <p style="
                                    margin: 0 0 16px;
                                    font-size: 14px;
                                    color: #475569;
                                ">
                                    <strong>Registration No:</strong> ${registrationNumber}
                                </p>
    ` : "";

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>EVOLVEX Registration Successful</title>
    </head>

    <body style="
        margin: 0;
        padding: 0;
        background-color: #f4f6f9;
        font-family: Arial, Helvetica, sans-serif;
    ">

        <table width="100%" cellpadding="0" cellspacing="0"
            style="background-color: #f4f6f9; padding: 30px 10px;">

            <tr>
                <td align="center">

                    <table width="600" cellpadding="0" cellspacing="0"
                        style="
                            max-width: 600px;
                            width: 100%;
                            background-color: #ffffff;
                            border-radius: 12px;
                            overflow: hidden;
                        ">

                        <!-- Header Banner -->
                        <tr>
                            <td align="center"
                                style="
                                    padding: 0;
                                    margin: 0;
                                    line-height: 0;
                                    font-size: 0;
                                    background-color: #101827;
                                ">
                                <img
                                    src="${bannerUrl}"
                                    alt="EVOLVEX - Evolve the Ordinary | SRKR ACM Student Chapter"
                                    width="600"
                                    style="width: 100%; max-width: 600px; height: auto; display: block; border: 0; margin: 0;"
                                />
                            </td>
                        </tr>

                        <!-- Main Content -->
                        <tr>
                            <td style="padding: 35px 30px; color: #333333;">

                                <h2 style="
                                    color: #111827;
                                    font-size: 22px;
                                    margin-top: 0;
                                ">
                                    Dear ${name || "Participant"},
                                </h2>

                                <p style="font-size: 15px; line-height: 1.7;">
                                    Congratulations! 🎉 Your registration for
                                    <strong>EVOLVEX – Evolve the Ordinary</strong>
                                    has been successfully confirmed.
                                </p>

                                ${regLineHtml}

                                <p style="font-size: 15px; line-height: 1.7;">
                                    Get ready for an engaging technical experience
                                    designed to explore the potential of AI,
                                    enhance your learning approaches, and foster
                                    innovative thinking.
                                </p>

                                <!-- Event Schedule -->
                                <div style="
                                    background-color: #f0fdf8;
                                    border-left: 4px solid #10b981;
                                    padding: 20px;
                                    margin: 25px 0;
                                    border-radius: 6px;
                                ">

                                    <h3 style="
                                        margin-top: 0;
                                        color: #047857;
                                        font-size: 18px;
                                    ">
                                        Event Schedule
                                    </h3>

                                    <p style="margin: 12px 0;">
                                        📅 <strong>Date:</strong>
                                        23rd December 2026
                                    </p>

                                    <p style="margin: 12px 0;">
                                        ⏰ <strong>Time:</strong>
                                        9:00 AM – 4:30 PM
                                    </p>

                                    <p style="margin: 12px 0;">
                                        📍 <strong>Venue:</strong>
                                        CSE Mini Auditorium
                                    </p>

                                </div>

                                ${qrSectionHtml}

                                <p style="font-size: 15px; line-height: 1.7;">
                                    We look forward to welcoming you to
                                    <strong>EVOLVEX!</strong> We hope this experience
                                    marks a meaningful step in your technical
                                    and academic journey.
                                </p>

                                <p style="
                                    margin-top: 30px;
                                    font-size: 15px;
                                    line-height: 1.6;
                                ">
                                    Warm regards,<br>
                                    <strong>Team ACM</strong>
                                </p>

                            </td>
                        </tr>

                        <!-- Footer -->
                        <tr>
                            <td align="center" style="
                                background-color: #101827;
                                padding: 18px;
                                color: #9ca3af;
                                font-size: 12px;
                                line-height: 1.6;
                            ">
                                <strong style="color: #e5e7eb;">SRKR ACM Student Chapter</strong><br>
                                Department of Computer Science &amp; Engineering &bull; SRKR Engineering College<br>
                                &copy; 2026 Team ACM | EVOLVEX – Evolve the Ordinary
                            </td>
                        </tr>

                    </table>

                </td>
            </tr>
        </table>

    </body>
    </html>
    `;
};

/**
 * Returns configured Brevo accounts in priority order (Primary -> Backup _1)
 */
const getBrevoAccounts = () => {
    const accounts = [];

    const primaryKey = (process.env.BREVO_API_KEY || "").trim();
    const primaryEmail = (process.env.BREVO_SENDER_EMAIL || "").trim();
    const primaryName = (process.env.BREVO_SENDER_NAME || "SRKR ACM Student Chapter").trim().replace(/^["']|["']$/g, "");
    const primarySmtpLogin = (process.env.BREVO_SMTP_LOGIN || primaryEmail).trim();

    if (primaryKey && primaryEmail) {
        accounts.push({
            label: "Primary Brevo",
            apiKey: primaryKey,
            senderEmail: primaryEmail,
            senderName: primaryName,
            smtpLogin: primarySmtpLogin,
        });
    }

    const backupKey = (process.env.BREVO_API_KEY_1 || "").trim();
    const backupEmail = (process.env.BREVO_SENDER_EMAIL_1 || "").trim();
    const backupName = (process.env.BREVO_SENDER_NAME_1 || "SRKR ACM Student Chapter").trim().replace(/^["']|["']$/g, "");
    const backupSmtpLogin = (process.env.BREVO_SMTP_LOGIN_1 || backupEmail).trim();

    if (backupKey && backupEmail) {
        accounts.push({
            label: "Backup Brevo (_1)",
            apiKey: backupKey,
            senderEmail: backupEmail,
            senderName: backupName,
            smtpLogin: backupSmtpLogin,
        });
    }

    return accounts;
};

/**
 * Dispatches an email using a single Brevo account config (supports both SMTP xsmtpsib- and REST API xkeysib-)
 */
const sendViaBrevoAccount = async (account, { toEmail, toName, subject, htmlContent, qrBase64Only }) => {
    const key = account.apiKey;

    // MODE 1: Brevo SMTP Relay via Nodemailer (used when key starts with xsmtpsib-)
    if (key.startsWith("xsmtpsib-")) {
        const nodemailer = (await import("nodemailer")).default;

        const transporter = nodemailer.createTransport({
            host: "smtp-relay.brevo.com",
            port: 587,
            secure: false,
            auth: {
                user: account.smtpLogin,
                pass: key,
            },
        });

        const mailAttachments = [];
        if (qrBase64Only) {
            mailAttachments.push({
                filename: "attendance-qr.png",
                content: Buffer.from(qrBase64Only, "base64"),
                cid: "attendance-qr.png",
            });
        }

        await transporter.sendMail({
            from: `"${account.senderName}" <${account.senderEmail}>`,
            to: toEmail,
            subject,
            html: htmlContent,
            attachments: mailAttachments,
            headers: {
                "X-Entity-Ref-ID": `evovlex-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            },
        });

        return true;
    }

    // MODE 2: Brevo v3 HTTP REST API (used when key starts with xkeysib-)
    const attachments = [];
    if (qrBase64Only) {
        attachments.push({
            name: "attendance-qr.png",
            content: qrBase64Only,
        });
    }

    const payload = {
        sender: {
            name: account.senderName,
            email: account.senderEmail,
        },
        to: [
            {
                email: toEmail,
                name: toName,
            },
        ],
        subject,
        htmlContent,
        headers: {
            "X-Entity-Ref-ID": `evovlex-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        },
    };

    if (attachments.length > 0) {
        payload.attachment = attachments;
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "api-key": key,
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Brevo API Error (${response.status}): ${errorText}`);
    }

    return true;
};

/**
 * Sends confirmation email using Brevo with automatic failover from primary to backup (_1) account
 */
export const sendRegistrationEmail = async ({
    name,
    email,
    isAcmMember,
    qrToken,
    registrationNumber,
    branch,
}) => {
    const accounts = getBrevoAccounts();
    if (accounts.length === 0) {
        console.warn("⚠️ No Brevo API key / sender email configured. Skipping email dispatch.");
        return false;
    }

    let qrDataUrl = null;
    let qrBase64Only = null;

    // Only generate & attach a new QR code for Non-ACM participants (ACM members use their existing ACM ID QR)
    if (qrToken && !isAcmMember) {
        // Universal verification URL for camera scanning + EBM attendance verification
        const appBase = (process.env.APP_URL || (process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(",")[0] : "") || "https://srkracm-evovlex.vercel.app").trim().replace(/\/+$/, "");
        const verifyUrl = `${appBase}/verify/${qrToken}`;

        qrDataUrl = await generateQrDataUrl(verifyUrl);
        if (qrDataUrl) {
            qrBase64Only = qrDataUrl.replace(/^data:image\/png;base64,/, "");
        }
    }

    const htmlContent = buildEmailHtml({ name, isAcmMember, qrDataUrl, registrationNumber });
    const subject = "EvolveX Registration Successful! 🎉";

    let lastError = null;
    for (let i = 0; i < accounts.length; i++) {
        const account = accounts[i];
        try {
            await sendViaBrevoAccount(account, {
                toEmail: email,
                toName: name,
                subject,
                htmlContent,
                qrBase64Only,
            });
            if (i > 0) {
                console.log(`🔁 Failover succeeded via ${account.label} (${account.senderEmail})`);
            }
            return true;
        } catch (err) {
            lastError = err;
            console.warn(`⚠️ ${account.label} failed for ${email}: ${err.message}`);
            if (i < accounts.length - 1) {
                console.log(`↪️ Switching to ${accounts[i + 1].label}...`);
            }
        }
    }

    throw lastError || new Error("All configured Brevo accounts failed.");
};

/**
 * Wrapper with retry logic for robust email delivery
 */
export const sendRegistrationEmailWithRetry = async (data, attempts = 3) => {
    for (let i = 1; i <= attempts; i++) {
        try {
            await sendRegistrationEmail(data);
            console.log(`✅ Confirmation email sent to ${data.email} (${data.isAcmMember ? "ACM Member" : "Non-ACM Member"})`);
            return true;
        } catch (error) {
            console.error(`❌ Email attempt ${i} failed for ${data.email}:`, error.message);
            if (i < attempts) {
                await new Promise((resolve) => setTimeout(resolve, 1000 * i));
            }
        }
    }
    return false;
};