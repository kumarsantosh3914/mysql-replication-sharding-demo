import mysql from "mysql2/promise";

const {
    MASTER_DB_HOST = "127.0.0.1",
    MASTER_DB_PORT = "3307",
    MASTER_DB_USER = "root",
    MASTER_DB_PASSWORD = "password",
    MASTER_DB_NAME = "demo",

    REPLICA_DB_HOST = "127.0.0.1",
    REPLICA_DB_PORT = "3308", // common pattern: map replica to a different local port
    REPLICA_DB_USER = "root",
    REPLICA_DB_PASSWORD = "password",
    REPLICA_DB_NAME = "demo",

    SHARD_AM_DB_NAME = "demo_shard_am",
    SHARD_NZ_DB_NAME = "demo_shard_nz",
} = process.env as Record<string, string>;

// Master/Replica for replication demo
export const masterDB = mysql.createPool({
    host: MASTER_DB_HOST,
    port: Number(MASTER_DB_PORT),
    user: MASTER_DB_USER,
    password: MASTER_DB_PASSWORD,
    database: MASTER_DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    connectTimeout: 5_000,
});

export const replicaDB = mysql.createPool({
    host: REPLICA_DB_HOST,
    port: Number(REPLICA_DB_PORT),
    user: REPLICA_DB_USER,
    password: REPLICA_DB_PASSWORD,
    database: REPLICA_DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    connectTimeout: 5_000,
});

// Shards
export const shardAM = mysql.createPool({
    host: MASTER_DB_HOST,
    port: Number(MASTER_DB_PORT),
    user: MASTER_DB_USER,
    password: MASTER_DB_PASSWORD,
    database: SHARD_AM_DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    connectTimeout: 5_000,
});

export const shardNZ = mysql.createPool({
    host: MASTER_DB_HOST,
    port: Number(MASTER_DB_PORT),
    user: MASTER_DB_USER,
    password: MASTER_DB_PASSWORD,
    database: SHARD_NZ_DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    connectTimeout: 5_000,
});

export function getShardPool(key: string) {
    if(!key?.length) return shardAM;
    const ch = key[0].toLowerCase();
    return ch >= "a" && ch <= "m" ? shardAM : shardNZ;
}