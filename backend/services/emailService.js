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
 * EVOLVEX – Evolve the Ordinary
 * Registration Confirmation Email
 * SRKR ACM Student Chapter
 */
const buildEmailHtml = ({ name, isAcmMember, qrDataUrl }) => {
    // Header image from Cloudinary (.env override supported)
    const bannerUrl = (
        process.env.EMAIL_HEADER_IMAGE_URL ||
        "https://res.cloudinary.com/xroz1pt5/image/upload/f_auto/q_auto/IMG-20261220-WA0049.jpg"
    ).trim();

    const headerRowHtml = `
                    <!-- HEADER BANNER -->
                    <tr>
                        <td style="padding:0;">
                            <img
                                src="${bannerUrl}"
                                alt="EVOLVEX - Evolve the Ordinary"
                                width="750"
                                style="
                                    display:block;
                                    width:100%;
                                    max-width:750px;
                                    height:auto;
                                    border:0;
                                    outline:none;
                                "
                            >
                        </td>
                    </tr>
    `;

    // Prevent HTML injection in participant name
    const safeName = String(name || "Participant")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    const acmNoteHtml = isAcmMember ? `
                            <!-- ACM IMPORTANT NOTE -->
                            <table width="100%"
                                cellpadding="0"
                                cellspacing="0"
                                border="0"
                                style="
                                    background-color:#fff7ed;
                                    border:1px solid #fed7aa;
                                    border-radius:13px;
                                    margin-bottom:28px;
                                ">
                                <tr>
                                    <td style="
                                        padding:16px 20px;
                                        font-size:14.5px;
                                        line-height:1.7;
                                        color:#7c2d12;
                                    ">
                                        <strong style="color:#c2410c;">⚠️ Important Note:</strong>
                                        As you are an <strong>ACM member</strong>, please make sure to bring your
                                        <strong>ACM ID</strong> for verification at the event entrance. It is mandatory for entry.
                                    </td>
                                </tr>
                            </table>
    ` : "";

    const qrSectionHtml = !isAcmMember && qrDataUrl ? `
                            <!-- REGISTRATION QR CODE -->
                            <h3 style="
                                margin:20px 0 12px;
                                font-size:17px;
                                color:#172b45;
                            ">
                                Your Registration QR Code 📲
                            </h3>

                            <table width="100%"
                                cellpadding="0"
                                cellspacing="0"
                                border="0"
                                style="
                                    background-color:#f8fafc;
                                    border:1px solid #e1e5eb;
                                    border-radius:13px;
                                    margin-bottom:28px;
                                ">
                                <tr>
                                    <td align="center" style="padding:20px;">
                                        <div style="
                                            background-color:#ffffff;
                                            padding:12px;
                                            display:inline-block;
                                            border-radius:10px;
                                            border:1px solid #dce1e7;
                                        ">
                                            <img
                                                src="cid:attendance-qr.png"
                                                alt="Your Registration QR Code"
                                                width="220"
                                                height="220"
                                                style="display:block; margin:0 auto; max-width:100%; height:auto; border:0;"
                                            >
                                        </div>
                                        <p style="
                                            margin:12px 0 0;
                                            font-size:13.5px;
                                            line-height:1.6;
                                            color:#475569;
                                        ">
                                            Please keep this QR code handy and present it at the registration desk for event entry.
                                        </p>
                                    </td>
                                </tr>
                            </table>
    ` : "";

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>EVOLVEX Registration Confirmation</title>
    </head>

    <body style="
        margin:0;
        padding:0;
        background-color:#f1f4f8;
        font-family:Arial, Helvetica, sans-serif;
        color:#263445;
    ">

    <table width="100%" cellpadding="0" cellspacing="0"
        border="0"
        style="
            background-color:#f1f4f8;
            padding:20px 10px;
        ">

        <tr>
            <td align="center">

                <!-- MAIN EMAIL CONTAINER -->
                <table width="750"
                    cellpadding="0"
                    cellspacing="0"
                    border="0"
                    style="
                        width:100%;
                        max-width:750px;
                        background-color:#ffffff;
                        border:1px solid #dce1e7;
                        border-radius:18px;
                        overflow:hidden;
                    ">

${headerRowHtml}

                    <!-- EMAIL CONTENT -->
                    <tr>
                        <td style="
                            padding:28px 30px;
                            font-size:16px;
                            line-height:1.9;
                            color:#344054;
                        ">

                            <!-- GREETING -->
                            <p style="
                                margin:5px 0 22px;
                                font-size:18px;
                                font-weight:bold;
                                color:#172b45;
                            ">
                                Dear ${safeName},
                            </p>

                            <!-- CONFIRMATION MESSAGE -->
                            <p style="margin:0 0 20px;">
                                Congratulations! 🎉 Your registration for
                                <strong>EVOLVEX – Think Beyond Explore Within</strong>
                                has been successfully confirmed.
                            </p>

                            <p style="margin:0 0 25px;">
                                Get ready for an engaging technical experience
                                designed to explore the potential of AI,
                                enhance your learning approaches, and foster
                                innovative thinking.
                            </p>

                            <!-- EVENT SCHEDULE -->
                            <h3 style="
                                margin:20px 0 12px;
                                font-size:17px;
                                color:#172b45;
                            ">
                                Event Schedule
                            </h3>

                            <table width="100%"
                                cellpadding="0"
                                cellspacing="0"
                                border="0"
                                style="
                                    background-color:#f8fafc;
                                    border:1px solid #e1e5eb;
                                    border-radius:13px;
                                    margin-bottom:28px;
                                ">

                                <tr>
                                    <td style="
                                        padding:16px 20px;
                                        font-size:15px;
                                        line-height:2.2;
                                        color:#344054;
                                    ">

                                        📅 <strong>Date:</strong>
                                        23rd December 2026<br>

                                        ⏰ <strong>Time:</strong>
                                        9:00 AM – 4:30 PM<br>

                                        📍 <strong>Venue:</strong>
                                        CSE Mini Auditorium

                                    </td>
                                </tr>

                            </table>

                            ${acmNoteHtml}
                            ${qrSectionHtml}

                            <!-- CLOSING MESSAGE -->
                            <p style="
                                margin:0 0 20px;
                                font-size:15px;
                                line-height:1.9;
                            ">
                                We look forward to welcoming you to
                                <strong>EVOLVEX!</strong> We hope this experience
                                marks a meaningful step in your technical and
                                academic journey.
                            </p>

                            <!-- SIGNATURE -->
                            <p style="
                                margin:25px 0 5px;
                                font-size:15px;
                            ">
                                Warm regards,
                            </p>

                            <p style="
                                margin:0;
                                font-size:16px;
                                font-weight:bold;
                                color:#172b45;
                            ">
                                Team ACM
                            </p>

                        </td>
                    </tr>

                    <!-- FOOTER DIVIDER -->
                    <tr>
                        <td style="padding:0 30px;">
                            <hr style="
                                border:0;
                                border-top:1px solid #e1e5eb;
                                margin:0;
                            ">
                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <tr>
                        <td style="
                            padding:20px 30px 25px;
                            text-align:left;
                            background-color:#ffffff;
                        ">

                            <p style="
                                margin:0 0 7px;
                                font-size:15px;
                                font-weight:bold;
                                color:#172b45;
                            ">
                                SRKR ACM Student Chapter
                            </p>

                            <p style="
                                margin:0;
                                font-size:13px;
                                line-height:1.7;
                                color:#84909e;
                            ">
                                Department of Computer Science &amp; Engineering
                                &bull; SRKR Engineering College
                            </p>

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