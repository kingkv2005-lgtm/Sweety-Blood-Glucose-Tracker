import { test, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { randomUUID } from "node:crypto";
import app from "../src/app.js";
import pool from "../src/config/db.js";

const email = `test-${randomUUID()}@example.com`;
const secondEmail = `test-${randomUUID()}@example.com`;
const password = "TestPassword@123";

const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
}).format(new Date());

const reading = {
    reading_date: today,
    time_slot: "Morning",
    glucose_value: 110
};

test("Sweety API integration tests", async (t) => {

    let token;
    let secondToken;
    let readingId;

    await t.test("Register new user", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email,
                password
            });

        assert.equal(res.status, 201);
    });

    await t.test("Reject duplicate email", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email,
                password
            });

        assert.equal(res.status, 409);
    });

    await t.test("Login with valid credentials", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({ email, password });

        assert.equal(res.status, 200);
        assert.ok(res.body.token);

        token = res.body.token;
    });

    await t.test("Reject incorrect password", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({
                email,
                password: "WrongPassword"
            });

        assert.equal(res.status, 401);
    });

    await t.test("Reject unauthenticated request", async () => {
        const res = await request(app)
            .get("/api/readings");

        assert.equal(res.status, 401);
    });

    await t.test("Create glucose reading", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send(reading);

        assert.equal(res.status, 201);
        readingId = res.body.reading.id;
    });

    await t.test("Reject duplicate time slot", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send(reading);

        assert.equal(res.status, 409);
    });

    await t.test("Reject invalid glucose value", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...reading,
                glucose_value: 700
            });

        assert.equal(res.status, 400);
    });

    await t.test("Reject future reading date", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...reading,
                reading_date: "9999-12-31"
            });

        assert.equal(res.status, 400);
    });

    await t.test("Fetch user readings", async () => {
        const res = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${token}`);

        assert.equal(res.status, 200);
        assert.equal(res.body.readings.length, 1);
    });

    await t.test("Fetch individual reading", async () => {
        const res = await request(app)
            .get(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${token}`);

        assert.equal(res.status, 200);
        assert.equal(res.body.reading.glucose_value, 110);
    });

    await t.test("Update glucose reading", async () => {
        const res = await request(app)
            .put(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...reading,
                glucose_value: 130
            });

        assert.equal(res.status, 200);
        assert.equal(res.body.reading.glucose_value, 130);
    });

    await t.test("Create second test user", async () => {
        const register = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Second Test User",
                email: secondEmail,
                password
            });

        assert.equal(register.status, 201);

        const login = await request(app)
            .post("/api/auth/login")
            .send({
                email: secondEmail,
                password
            });

        assert.equal(login.status, 200);
        secondToken = login.body.token;
        assert.ok(secondToken);
    });

    await t.test("Prevent cross-user reading access", async () => {
        const res = await request(app)
            .get(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${secondToken}`);

        assert.equal(res.status, 404);
    });

    await t.test("Prevent cross-user modification", async () => {
        const res = await request(app)
            .put(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${secondToken}`)
            .send(reading);

        assert.equal(res.status, 404);
    });

    await t.test("Prevent cross-user deletion", async () => {
        const res = await request(app)
            .delete(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${secondToken}`);

        assert.equal(res.status, 404);
    });

    await t.test("Generate daily report", async () => {
        const res = await request(app)
            .get(`/api/reports/daily?date=${today}`)
            .set("Authorization", `Bearer ${token}`);

        assert.equal(res.status, 200);
        assert.equal(res.body.summary.count, 1);
        assert.equal(res.body.summary.average, 130);
        assert.equal(res.body.summary.highest, 130);
        assert.equal(res.body.summary.lowest, 130);
    });

    await t.test("Generate MTD report", async () => {
        const res = await request(app)
            .get(`/api/reports/mtd?date=${today}`)
            .set("Authorization", `Bearer ${token}`);

        assert.equal(res.status, 200);
        assert.equal(res.body.summary.count, 1);
        assert.equal(res.body.summary.average, 130);
    });

    await t.test("Generate empty previous month report", async () => {
        const res = await request(app)
            .get(`/api/reports/monthly?date=${today}`)
            .set("Authorization", `Bearer ${token}`);

        assert.equal(res.status, 200);
        assert.equal(res.body.summary.count, 0);
        assert.equal(res.body.summary.average, null);
    });

    await t.test("Delete glucose reading", async () => {
        const res = await request(app)
            .delete(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${token}`);

        assert.equal(res.status, 200);
    });

    await t.test("Verify reading deletion", async () => {
        const res = await request(app)
            .get(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${token}`);

        assert.equal(res.status, 404);
    });
});

after(async () => {
    try {
        await pool.query(
            "DELETE FROM users WHERE email IN ($1, $2)",
            [email, secondEmail]
        );
    } finally {
        await pool.end();
    }
});