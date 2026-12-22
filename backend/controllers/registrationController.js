import {
    registerUser,
    getPortalManualClosedState,
    setPortalManualClosedState,
} from "../services/registrationService.js";
import { getAcmMembersCollection, normalizeAcmBranch, normalizeAcmId } from "../config/acmDb.js";
import Registration from "../models/Registration.js";

/**
 * Check if an ACM ID (e.g. 26ACMXXX) AND its registered Gmail match in ACE_REG.registrations
 * Excludes Lateral entry members (1st-year event).
 */
export const checkMember = async (req, res, next) => {
    try {
        const rawId = (req.params.acmId || req.query.acmId || "").trim();
        const rawEmail = (req.query.email || "").trim().toLowerCase();
        const cleanId = normalizeAcmId(rawId);

        if (!cleanId || cleanId.length < 4) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid ACM ID (e.g. 26ACMXXX).",
            });
        }

        if (!rawEmail) {
            return res.status(400).json({
                success: false,
                message: "Please enter the Gmail address registered with your ACM ID.",
            });
        }

        const cleanEmail = rawEmail.includes("@") ? rawEmail : `${rawEmail}@gmail.com`;

        const membersCol = await getAcmMembersCollection();
        const member = await membersCol.findOne({
            $or: [{ aceId: cleanId }, { acmId: cleanId }],
        });

        if (!member) {
            return res.json({
                success: true,
                isMember: false,
                message: "ACM ID or registered Gmail does not match our member directory.",
            });
        }

        const storedEmail = String(member.email || "").trim().toLowerCase();
        if (!storedEmail || storedEmail !== cleanEmail) {
            return res.json({
                success: true,
                isMember: false,
                message: "ACM ID or registered Gmail does not match our member directory.",
            });
        }

        if (String(member.mode || "").trim().toLowerCase() === "lateral") {
            return res.json({
                success: true,
                isMember: false,
                isLateral: true,
                message: "Lateral entry members are not eligible under the 1st-year ACM member list.",
            });
        }

        const cleanPhone = String(member.phone || "").replace(/\D/g, "").slice(-10);

        return res.json({
            success: true,
            isMember: true,
            member: {
                acmId: normalizeAcmId(member.aceId || member.acmId || cleanId),
                name: member.name || "",
                email: storedEmail,
                phone: cleanPhone,
                branch: normalizeAcmBranch(member.branch),
                year: member.year || "1st Year",
                gender: member.gender || "",
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Handle new participant registration (online or offline)
 */
export const register = async (req, res, next) => {
    try {
        const result = await registerUser(req.body);

        let message;
        if (result.paymentMode === "Offline") {
            message = "Offline registration verified! Attendance pass & confirmation email dispatched.";
        } else if (result.paymentMode === "Free" && result.emailStatus === "Sent") {
            message = "Registration successful (Free for ACM Member)! Confirmation email with your Attendance QR Code has been sent.";
        } else if (result.emailStatus === "Sent") {
            message = "Registration successful! Confirmation email with your Attendance QR Code has been sent.";
        } else {
            message = "Registration recorded successfully! Confirmation email will arrive shortly.";
        }

        res.status(201).json({
            success: true,
            message,
            registration: {
                id: result.id,
                name: result.name,
                email: result.email,
                registrationNumber: result.registrationNumber,
                branch: result.branch,
                section: result.section,
                isAcmMember: result.isAcmMember,
                acmId: result.acmId,
                paymentMode: result.paymentMode,
                qrToken: result.qrToken,
            },
            emailStatus: result.emailStatus,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Return dynamic payment configuration & manual registration closed status
 */
export const getPaymentConfig = async (req, res, next) => {
    try {
        const envClosed = String(process.env.REGISTRATIONS_OPEN || "true").trim().toLowerCase() === "false";
        const dbManualClosed = await getPortalManualClosedState();
        const totalRegistrations = await Registration.countDocuments();
        const registrationsClosed = envClosed || dbManualClosed === true;

        return res.json({
            success: true,
            qrAcmUrl: "",
            qrNonAcmUrl: (process.env.PAYMENT_QR_NON_ACM_30_URL || process.env.PAYMENT_QR_30_URL || "").trim(),
            upiId: (process.env.PAYMENT_UPI_ID || "srkr.acm@upi").trim(),
            payeeName: (process.env.PAYMENT_PAYEE_NAME || "SRKR ACM Student Chapter").trim(),
            acmFee: 0,
            nonAcmFee: 30,
            registrationsClosed,
            totalRegistrations,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Secret coordinator endpoint to manually close or reopen registrations globally.
 * Protected by PORTAL_CONTROL_PASSCODE (defaults to 010807).
 */
export const toggleRegistrationStatus = async (req, res, next) => {
    try {
        const { passcode, closed } = req.body || {};
        const expectedPasscode = (process.env.PORTAL_CONTROL_PASSCODE || "010807").trim();

        if (!passcode || String(passcode).trim() !== expectedPasscode) {
            return res.status(403).json({
                success: false,
                message: "Invalid passcode.",
            });
        }

        const updatedClosed = await setPortalManualClosedState(Boolean(closed));
        const totalRegistrations = await Registration.countDocuments();

        return res.json({
            success: true,
            registrationsClosed: updatedClosed,
            totalRegistrations,
            message: updatedClosed
                ? "Registrations are now CLOSED for everyone."
                : "Registrations are now OPEN for everyone.",
        });
    } catch (error) {
        next(error);
    }
};


