const express = require("express");
const device = require("express-device");
const { APP_URL } = require("./config");
const { handleGetIcon, handleRedirect } = require("./controllers/url");
const { renderMessage } = require("./lib/pages");

const app = express();
app.disable("x-powered-by");
app.use(device.capture());

app.get("/", (req, res) => res.redirect(APP_URL));
app.get("/favicon.ico", (req, res) => res.status(204).end());
app.get("/icons/:shortId", handleGetIcon);
app.get("/:shortId", handleRedirect);

app.use((req, res) => {
  res.status(404).send(renderMessage("notFound", APP_URL));
});

module.exports = app;
