import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { sequelize } from "./models/index.js";
import { employee } from "./models/employee.js";
import { router } from "./routes/login.js";

console.log(process.env.PORT, "port");
// touch the database to make sure it's connected before we start listening for requests
sequelize;
// const router = express.Router();
//initilize express
const app = express();
app.use(cors());
// initialize  middleware for parse body json
app.use("/api", router);
app.use(bodyParser.json());
app.use(function (req, res, next) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  //   res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader(
    "Access-Control-Allow-Credentials",
    "Origin, X-Requested-With, Content-Type, Accept"
  );

  next();
});
//add /api in front of all routes so they are not accessible without it
app.get("/", async (req, res) => {
  const message = `API is running! Use /api/${req.path} to access the routes.`;
  // const users = await employee.create({
  //   FirstName: "Jane",
  //   LastName: "Doe",
  //   Designation: "lead",
  //   ReportTo: 2,
  // });
  // users.save();
  let details = await employee.findAll();
  // console.log(details);
  return res.status(200).send({ status: "success", details });
});

app.listen(3023, () => {
  console.log("server connected to localhost:3023");
});
