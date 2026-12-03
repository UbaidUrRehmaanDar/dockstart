import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../app.js";
import db, { sequelize } from "../models/index.js";

const { MicroPost } = db;
const databaseUrl = process.env.DATABASE_URL || "";

// Safety net: these tests truncate tables, so never run them against a
// database whose name does not look like a test database.
if (!/test/i.test(databaseUrl)) {
  throw new Error(
    "Refusing to run destructive tests: DATABASE_URL must point to a test database."
  );
}

before(async () => {
  await sequelize.authenticate();
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await MicroPost.destroy({
    where: {},
    truncate: true,
    restartIdentity: true,
    cascade: true,
  });
});

after(async () => {
  await sequelize.drop();
  await sequelize.close();
});

describe("GET /api/health", () => {
  it("reports the database as connected", async () => {
    const res = await request(app).get("/api/health");

    assert.equal(res.status, 200);
    assert.equal(res.body.status, "ok");
    assert.equal(res.body.database, "connected");
  });
});

describe("micro posts API", () => {
  it("creates and lists micro posts", async () => {
    const created = await request(app)
      .post("/api/micro_posts")
      .send({ content: "Hello from Dockstart" });

    assert.equal(created.status, 201);
    assert.equal(created.body.content, "Hello from Dockstart");

    const list = await request(app).get("/api/micro_posts");

    assert.equal(list.status, 200);
    assert.equal(list.body.length, 1);
    assert.equal(list.body[0].content, "Hello from Dockstart");
  });

  it("rejects content shorter than 3 characters", async () => {
    const res = await request(app)
      .post("/api/micro_posts")
      .send({ content: "x" });

    assert.equal(res.status, 400);
  });

  it("returns 404 for a missing post", async () => {
    const res = await request(app).get("/api/micro_posts/999999");

    assert.equal(res.status, 404);
  });

  it("returns 404 for unknown API routes", async () => {
    const res = await request(app).get("/api/not-a-route");

    assert.equal(res.status, 404);
  });
});
