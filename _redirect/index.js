const { MONGODB_URI, PORT } = require("./config");
const { connectToMongoDB } = require("./connect");
const app = require("./app");

connectToMongoDB(MONGODB_URI)
  .then(() => console.log("mongodb connected"))
  .catch((error) => console.error("mongodb connection failed:", error.message));

app.listen(PORT, () => console.log(`Server is running at ${PORT}`));
