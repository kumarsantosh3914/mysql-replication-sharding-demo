import { getShardPool, masterDB, replicaDB } from "../config/db";

export async function createUser(username: string) {
    // write -> masater
    const sql = "INSERT INTO users (username) VALUES (?)";
    const [result] = await masterDB.execute(sql, [username]);
    return result;
}

export async function getUserByUsername(username: string) {
    // read -> replica
    const sql = "SELECT id, username FROM users WHERE username = ? LIMIT 1";
    const [result] = await replicaDB.execute(sql, [username]);
    return Array.isArray(result) ? result[0] : null;
}

// Sharded writes/reads
export async function createUserSharded(username: string) {
    const pool = getShardPool(username);
    const sql = "INSERT INTO users (username) VALUES (?)";
    const [result] = await pool.execute(sql, [username]);
    return result;
}

export async function getUserByUsernameSharded(username: string) {
    const pool = getShardPool(username);
    const sql = "SELECT id, username FROM users WHERE username = ? LIMIT 1";
    const [rows] = await pool.execute(sql, [username]);
    return Array.isArray(rows) ? rows[0] : null;
}