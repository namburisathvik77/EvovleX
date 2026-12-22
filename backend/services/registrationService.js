import crypto from "crypto";
import mongoose from "mongoose";
import Registration from "../models/Registration.js";
import CheckIn from "../models/CheckIn.js";
import { sendRegistrationEmailWithRetry } from "./emailService.js";
import { uploadPaymentScreenshotToCloudinary } from "./cloudinaryService.js";
import { getAcmMembersCollection, normalizeAcmBranch, normalizeAcmId } from "../config/acmDb.js";

const formatTitleCase = (str) => {
    if (!str) return "";
    return String(str)
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
};

export const getPortalManualClosedState = async () => {
    try {
        const db = mongoose.connection.db;
        if (!db) return null;
        const doc = await db.collection("portal_settings").findOne({ _id: "registration_status" });
        return typeof doc?.manuallyClosed === "boolean" ? doc.manuallyClosed : null;
    } catch {
        return null;
    }
};

export const setPortalManualClosedState = async (closed) => {
    const db = mongoose.connection.db;
    if (!db) {
        const error = new Error("Database not connected.");
        error.statusCode = 500;
        throw error;
    }
    await db.collection("portal_settings").updateOne(
        { _id: "registration_status" },
        {
            $set: {
                manuallyClosed: Boolean(closed),
                updatedAt: new Date(),
            },
        },
        { upsert: true }
    );
    return Boolean(closed);
};

export const registerUser = async (data) => {
    const {
        name: rawName,
        email: rawEmail,
        registrationNumber: rawRegNo,
        branch,
        section,
        whatsappNumber: rawPhone,
        isAcmMember = false,
        acmId: rawAcmId = null,
        verifiedEmail: rawVerifiedEmail = null,
        paymentMode = "Online",
        paymentScreenshot = null,
        utrId: rawUtrId = null,
        declarationConfirmed = true,
    } = data;

    const name = formatTitleCase(rawName);
    const email = String(rawEmail).trim().toLowerCase();
    const registrationNumber = String(rawRegNo).trim().toUpperCase();
    let whatsappNumber = String(rawPhone || "").replace(/\D/g, "").slice(-10);
    let acmId = rawAcmId ? normalizeAcmId(rawAcmId) : null;
    let resolvedBranch = branch;

    // 0. Enforce manual close switch (MongoDB portal_settings / REGISTRATIONS_OPEN=false)
    const effectivePaymentMode = paymentMode === "Offline" ? "Offline" : (isAcmMember ? "Free" : "Online");
    if (effectivePaymentMode !== "Offline") {
        const envClosed = String(process.env.REGISTRATIONS_OPEN || "true").trim().toLowerCase() === "false";
        const dbManualClosed = await getPortalManualClosedState();
        if (envClosed || dbManualClosed === true) {
            const error = new Error("Registrations for EvolveX are currently closed.");
            error.statusCode = 403;
            throw error;
        }
    }

    // 0b. Server-side ACM ID verification against ACE_REG.registrations (prevents bypassing the ₹30 Non-ACM fee)
    if (isAcmMember && effectivePaymentMode !== "Offline") {
        if (!acmId) {
            const error = new Error("ACM ID is required for free ACM Member registration.");
            error.statusCode = 400;
            throw error;
        }

        const membersCol = await getAcmMembersCollection();
        const memberDoc = await membersCol.findOne({
            $or: [{ aceId: acmId }, { acmId }],
        });

        if (!memberDoc) {
            const error = new Error("This ACM ID was not found in the verified ACM Member database. Please register as a Regular Participant (₹30).");
            error.statusCode = 403;
            throw error;
        }

        const storedEmail = String(memberDoc.email || "").trim().toLowerCase();
        const emailToCheck = String(rawVerifiedEmail || email).trim().toLowerCase();
        const normalizedEmailToCheck = emailToCheck.includes("@") ? emailToCheck : `${emailToCheck}@gmail.com`;
        if (!storedEmail || storedEmail !== normalizedEmailToCheck) {
            const error = new Error("ACM ID and registered Gmail do not match our verified ACM Member database.");
            error.statusCode = 403;
            throw error;
        }

        if (String(memberDoc.mode || "").trim().toLowerCase() === "lateral") {
            const error = new Error("Lateral entry members are not eligible for 1st-year free ACM registration.");
            error.statusCode = 403;
            throw error;
        }

        acmId = normalizeAcmId(memberDoc.aceId || memberDoc.acmId || acmId);
        if (!whatsappNumber && memberDoc.phone) {
            whatsappNumber = String(memberDoc.phone).replace(/\D/g, "").slice(-10);
        }
        if (memberDoc.branch && String(memberDoc.branch).trim()) {
            resolvedBranch = normalizeAcmBranch(memberDoc.branch);
        }
    }

    const utrId = effectivePaymentMode === "Online" && rawUtrId
        ? String(rawUtrId).replace(/\D/g, "").slice(0, 12)
        : (effectivePaymentMode === "Offline" ? `OFFLINE-CASH-${crypto.randomBytes(3).toString("hex").toUpperCase()}` : null);

    // 1. Check duplicate email in actual registrations
    const existingEmail = await Registration.findOne({ email });
    if (existingEmail) {
        const error = new Error("This email is already registered for EvolveX.");
        error.statusCode = 409;
        throw error;
    }

    // 2. Check duplicate college registration number
    const existingReg = await Registration.findOne({ registrationNumber });
    if (existingReg) {
        const error = new Error(`College Registration Number ${registrationNumber} is already registered.`);
        error.statusCode = 409;
        throw error;
    }

    // 3. Check duplicate ACM ID / WhatsApp number in actual registrations
    if (acmId) {
        const existingAcmId = await Registration.findOne({ acmId });
        if (existingAcmId) {
            const error = new Error(`ACM ID ${acmId} has already been registered for EvolveX.`);
            error.statusCode = 409;
            throw error;
        }
    }
    if (whatsappNumber) {
        const existingPhone = await Registration.findOne({ whatsappNumber });
        if (existingPhone) {
            const error = new Error(`Phone number ${whatsappNumber} has already been registered for EvolveX.`);
            error.statusCode = 409;
            throw error;
        }
    }

    // 4. Check valid format and duplicate UTR ID for online registrations (Non-ACM ₹30, strictly 12 numeric digits)
    if (effectivePaymentMode === "Online") {
        if (!utrId || !/^[0-9]{12}$/.test(utrId)) {
            const error = new Error("UPI UTR must be exactly 12 digits, purely numeric.");
            error.statusCode = 400;
            throw error;
        }
        const existingUtr = await Registration.findOne({ utrId });
        if (existingUtr) {
            const error = new Error(`UTR / Transaction Reference ${utrId} has already been submitted.`);
            error.statusCode = 409;
            throw error;
        }
    }

    // 5. Upload payment screenshot to Cloudinary for Online registrations (falls back to base64 if secret not configured)
    let storedPaymentScreenshot = null;
    if (effectivePaymentMode === "Online" && paymentScreenshot) {
        const uploadedUrl = await uploadPaymentScreenshotToCloudinary(paymentScreenshot, {
            registrationNumber,
            utrId,
        });
        storedPaymentScreenshot = uploadedUrl || paymentScreenshot;
    }

    // 5b. Generate unique attendance QR token for all attendees (universal pass)
    // Style: EVOVLEX-<REGNO>-<CRYPTO-HEX>
    const qrToken = `EVOVLEX-${registrationNumber}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    // 6. Create registration record in evovlex_real_registrations
    const registration = await Registration.create({
        name,
        email,
        registrationNumber,
        branch: resolvedBranch,
        section,
        whatsappNumber,
        isAcmMember: Boolean(isAcmMember),
        acmId,
        paymentMode: effectivePaymentMode,
        paymentScreenshot: storedPaymentScreenshot,
        utrId,
        declarationConfirmed: Boolean(declarationConfirmed),
        qrToken,
    });

    // 6b. Automatically sync attendee into 'checkins' collection for QR Scanner App
    try {
        const db = mongoose.connection.db;
        if (db) {
            // Find the active event from events collection
            const activeEvent = await db.collection("events").findOne({
                $or: [
                    { "checkIn.enabled": true },
                    { eventName: { $regex: /evovlex/i } },
                    { title: { $regex: /evovlex/i } },
                ],
            }) || await db.collection("events").findOne({});

            if (activeEvent) {
                const eventSessions = (activeEvent.checkIn?.sessions && activeEvent.checkIn.sessions.length > 0)
                    ? activeEvent.checkIn.sessions
                    : [
                        { sessionId: "evolvex-morning", date: "2026-12-23", name: "Morning - AI-Powered Educational Tools & Smart Study Demos" },
                        { sessionId: "evolvex-afternoon", date: "2026-12-23", name: "Afternoon - K1–K6 Exam Strategy, Prompt Engineering & AI Agent" },
                    ];

                const sessions = eventSessions.map((s) => ({
                    sessionId: s.sessionId,
                    date: s.date,
                    sessionName: s.name || s.sessionName || "General Session",
                    checkedIn: false,
                    checkedInAt: null,
                    method: "qr",
                }));

                const checkInParticipantId = isAcmMember && acmId ? acmId : email;
                const checkInAceId = isAcmMember && acmId ? acmId : null;
                const checkInMemberType = isAcmMember ? "ace" : "non-ace";

                await CheckIn.updateOne(
                    {
                        eventId: activeEvent._id,
                        participantId: checkInParticipantId,
                    },
                    {
                        $setOnInsert: {
                            eventId: activeEvent._id,
                            participantId: checkInParticipantId,
                            aceId: checkInAceId,
                            memberType: checkInMemberType,
                            name,
                            email,
                            qrToken,
                            sessions,
                            totalSessions: sessions.length,
                            attendedSessions: 0,
                            attendancePercentage: 0,
                            eligible: false,
                        },
                        $set: {
                            updatedAt: new Date(),
                        },
                    },
                    { upsert: true }
                );
            }
        }
    } catch (syncError) {
        console.warn("⚠️ Attendance check-in sync skipped:", syncError.message);
    }

    // 7. Send confirmation email via Brevo with QR attendance pass (ACE_REG member directory is kept strictly read-only)
    try {
        const sent = await sendRegistrationEmailWithRetry({
            name,
            email,
            isAcmMember,
            qrToken,
            registrationNumber,
            branch: resolvedBranch,
            paymentMode: effectivePaymentMode,
        });
        registration.emailStatus = sent ? "Sent" : "Failed";
    } catch (emailError) {
        console.error(`Email dispatch failed for ${email}:`, emailError.message);
        registration.emailStatus = "Failed";
    }

    await registration.save();

    return {
        id: registration._id,
        name: registration.name,
        email: registration.email,
        registrationNumber: registration.registrationNumber,
        branch: registration.branch,
        section: registration.section,
        isAcmMember: registration.isAcmMember,
        acmId: registration.acmId,
        paymentMode: registration.paymentMode,
        qrToken: registration.qrToken,
        emailStatus: registration.emailStatus,
    };
};
