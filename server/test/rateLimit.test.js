import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { loginLimiter } from "../src/middlewares/rateLimit.js";

test("failed logins are limited per account, not for everyone on the same IP", async (t) => {
  const app = express();
  app.use(express.json());
  app.post("/login", loginLimiter, (req, res) =>
    res.sendStatus(req.body.password === "right" ? 200 : 400)
  );
  const server = app.listen(0);
  t.after(() => server.close());

  const login = async (email, password) => {
    const response = await fetch(`http://localhost:${server.address().port}/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    await response.text();
    return response.status;
  };

  for (let i = 0; i < 25; i++) assert.equal(await login("busy@x.test", "right"), 200);
  for (let i = 0; i < 20; i++) assert.equal(await login("a@x.test", "wrong"), 400);
  assert.equal(await login(" A@x.test ", "wrong"), 429);
  assert.equal(await login("b@x.test", "right"), 200);
});
