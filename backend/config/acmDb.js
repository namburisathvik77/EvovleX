import mongoose from "mongoose";

let acmConn = null;
let connectingPromise = null;

/**
 * Returns a cached Mongoose connection to the ACM member directory database (ACE_REG).
 * Strictly used for read-only lookups by ACM ID (aceId / acmId).
 */
export const getAcmDbConnection = async () => {
    const uri = (process.env.ACM_DB_URI || "").trim();
    if (!uri) {
        throw new Error("ACM_DB_URI is not configured in environment variables.");
    }

    if (acmConn && acmConn.readyState === 1) {
        return acmConn;
    }

    if (!connectingPromise) {
        connectingPromise = mongoose
            .createConnection(uri, {
                serverSelectionTimeoutMS: 10000,
            })
            .asPromise()
            .then((conn) => {
                acmConn = conn;
                console.log(`✅ Connected to ACM member directory DB (${conn.db.databaseName}).`);
                return conn;
            })
            .catch((err) => {
                connectingPromise = null;
                throw err;
            });
    }

    return connectingPromise;
};

export const getAcmMembersCollection = async () => {
    const conn = await getAcmDbConnection();
    const colName = (process.env.ACM_DB_COLLECTION || "registrations").trim();
    return conn.db.collection(colName);
};

export const normalizeAcmBranch = (branch) => {
    if (!branch) return "";
    const upper = String(branch).trim().toUpperCase();
    if (upper === "MECH") return "Mechanical";
    if (upper === "CIVIL") return "Civil";
    return String(branch).trim();
};

export const normalizeAcmId = (rawId) =>
    String(rawId || "").trim().toUpperCase().replace(/\s+/g, "");
