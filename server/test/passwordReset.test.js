import test from "node:test";
import assert from "node:assert/strict";
import axios from "axios";

Object.assign(process.env, {
  MONGODB_URI: "mongodb://unused",
  JWT_SECRET: "test",
  BASE_URL: "http://localhost:8000",
  CORS_ORIGIN: "https://app.test",
  EMAILJS_PUBLIC_KEY: "key",
  EMAILJS_SERVICE_ID: "service",
  EMAILJS_TEMPLATE_ID: "verify",
  EMAILJS_RESET_TEMPLATE_ID: "reset",
});
const { User } = await import("../src/models/user.model.js");
const { forgotPassword, resetPassword } = await import(
  "../src/controllers/auth.controller.js"
);

const call = async (handler, body) => {
  const result = { status: 200 };
  const res = {
    status: (code) => ((result.status = code), res),
    json: (json) => ((result.body = json), res),
  };
  await handler({ body }, res);
  return result;
};

test("a reset link works once and sets the new password", async (t) => {
  const user = new User({ name: "Rahim", email: "rahim@x.test", password: "old-hash" });
  t.mock.method(User.prototype, "save", async () => user);
  t.mock.method(User, "findOne", async (query) => {
    if (query.email) return query.email === user.email ? user : null;
    const isMatch =
      user.resetPasswordToken === query.resetPasswordToken &&
      user.resetPasswordExpires > query.resetPasswordExpires.$gt;
    return isMatch ? user : null;
  });
  const post = t.mock.method(axios, "post", async () => ({}));

  const known = await call(forgotPassword, { email: "Rahim@x.test " });
  const unknown = await call(forgotPassword, { email: "nobody@x.test" });
  assert.deepEqual(known, unknown, "the answer must not reveal who has an account");
  assert.equal(post.mock.callCount(), 1);

  const { reset_link } = post.mock.calls[0].arguments[1].template_params;
  const token = new URL(reset_link).searchParams.get("token");
  assert.ok(reset_link.startsWith("https://app.test/reset-password?token="));
  assert.notEqual(user.resetPasswordToken, token, "only a hash is stored");

  assert.equal((await call(resetPassword, { token, password: "short" })).status, 400);
  assert.equal((await call(resetPassword, { token: "guess", password: "new-secret" })).status, 400);
  assert.equal((await call(resetPassword, { password: "new-secret" })).status, 400);

  assert.equal((await call(resetPassword, { token, password: "new-secret" })).status, 200);
  assert.equal(user.password, "new-secret");
  assert.equal(user.isEmailVerified, true);
  assert.equal((await call(resetPassword, { token, password: "another-one" })).status, 400);
});

test("an expired reset link is refused", async (t) => {
  t.mock.method(User, "findOne", async (query) => {
    assert.ok(query.resetPasswordExpires.$gt instanceof Date);
    return null;
  });
  const { status, body } = await call(resetPassword, { token: "old", password: "new-secret" });
  assert.equal(status, 400);
  assert.match(body.message, /expired/);
});
