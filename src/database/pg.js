﻿// Developed by LivingYuji

const { Pool } = require('pg');
const db = require('./connection');

const pool = new Pool({
    connectionString: db.url(),
    ssl: db.ssl(),
    max: Math.max(2, Math.ceil(db.poolMax() / 2)),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 25000
});

pool.on('error', (err) => {
    console.error('[PostgreSQL] Unexpected error on idle client:', err.message);
});

const TRANSIENT_RE = /timeout|ETIMEDOUT|ECONNRESET|ECONNREFUSED|terminat|57P01/i;

let closing = false;
let closePromise = null;

async function withRetry(fn, retries = 3, baseDelayMs = 1500) {
    let lastErr;
    for (let attempt = 0; attempt <= retries; attempt++) {
        if (closing) throw new Error('PostgreSQL pool is closing');
        try {
            return await fn();
        } catch (err) {
            lastErr = err;
            if (closing || attempt === retries || !TRANSIENT_RE.test(err?.message || '')) throw err;
            await new Promise((r) => setTimeout(r, baseDelayMs * Math.pow(2, attempt)));
        }
    }
    throw lastErr;
}

const query = (text, params) => {
    if (closing) return Promise.reject(new Error('PostgreSQL pool is closing'));
    return withRetry(() => pool.query(text, params));
};
const getOne = async (text, params) => (await query(text, params)).rows[0] || null;
const getAll = async (text, params) => (await query(text, params)).rows;
const run = async (text, params) => ({ changes: (await query(text, params)).rowCount });

async function closePool() {
    if (closePromise) return closePromise;
    closing = true;
    closePromise = pool.end();
    return closePromise;
}

module.exports = { pool, query, getOne, getAll, run, withRetry, closePool };
