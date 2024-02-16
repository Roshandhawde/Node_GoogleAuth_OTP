import express from "express";
import bodyParser from "body-parser";
import { customer, employee } from "../models/employee.js";
import bcrypt from "bcrypt";
import Jwt from "jsonwebtoken";
import { generateOtp } from "../baseusecase/generateotp.js";
// import { client, accountSid, authToken } from "twilio";
import Twilio from "twilio";
import { GoogleOAuth } from "../baseusecase/GoogleoAuth.js";

const smsAuth = "aef5bf33568a01b9f09c44fdf2fa1134";
const smsSid = "ACe499dd8a5dccc5020f000883a1ce75f5";
const number = "+14243528964";
const client = Twilio(smsSid, smsAuth);
// google auth();
const googleClintId =
  "801196913508-dq8ovo03oq8foe6ofvla2eqhd09i8u2g.apps.googleusercontent.com";
const googlesecretkey = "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";

const router = express.Router();

router.post("/register", bodyParser.json(), async (req, res) => {
  if (
    !req.body.firstName ||
    !req.body.phoneNumber ||
    !req.body.password ||
    !req.body.lastName
  ) {
    return res.status(400).json({ message: "Missing fields" });
  } else if (req.body.password !== req.body.confirm_password) {
    return res.status(400).json({ message: "Passwords do not match" });
  } else {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    let user = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      password: hashedPassword,
      phoneNumber: req.body.phoneNumber,
    };
    // Check to see if the user already exists in the database
    await customer
      .findOne({ where: { phoneNumber: req.body.phoneNumber } })
      .then((userInDB) => {
        if (userInDB) {
          return res.status(409).json({ message: "User already exists." });
        } else {
          // Create and save the new user
          const customers = customer.build(user);
          customers
            .save()
            .then(() => {
              // Respond to request with successful user creation
              res.status(200).send(customers);
            })
            .catch((error) => {
              console.log("Error Creating User");
              res.status(500).send(error);
            });
        }
      });
  }
});

router.post("/login", bodyParser.json(), async (req, res) => {
  // Validate that all required fields are present
  try {
    if (!req.body.phoneNumber || !req.body.password) {
      return res.status(400).json({ message: "Missing fields" });
    } else {
      const { phoneNumber, password } = req.body;

      // Find the user by their phone number
      const users = await customer
        .findOne({ where: { phoneNumber: phoneNumber } })
        .then(async (user) => {
          // const isPasswordValid = await bcrypt.compare(password, user.password);
          if (!user) {
            return res
              .status(401)
              .json({ message: "User Does not exist Pleasse Register" });
          } else if (!(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
              message: "Authentication failed. Invalid username or password",
            });
          } else if (await bcrypt.compare(password, user.password)) {
            // Return a token upon successful login

            const token = Jwt.sign(
              {
                userName: user?.customer?.dataValues?.firstName,
                phoneNumber: phoneNumber,
                userid: user?.customer?.dataValues?.customerId,
              },
              "design_cafe_secret_accessToken"
            );

            const customers = await customer
              .update(
                { loginToken: token },
                { where: { phoneNumber: phoneNumber } }
              )
              .then((result) => {
                res.status(200).send({ message: "success", data: user });
              });
          }
        });
    }
  } catch (err) {
    console.log(err);
    res.status(500).send("Server Error");
  }
});

router.post("/otp", bodyParser.json(), async (req, res) => {
  try {
    if (!req?.body?.phoneNumber) {
      return res
        .status(400)
        .send({ message: "Please  provide the phone number" });
    } else {
      const cust = await customer.findOne({
        where: { phoneNumber: req.body.phoneNumber },
      });
      if (cust) {
        const otp = generateOtp();
        client.messages
          .create({
            body: otp,
            to: `+91${req?.body?.phoneNumber}`, // Text your number
            from: number, // From a valid Twilio number
          })
          .then(async (message) => {
            const customers = await customer
              .update(
                { otp: otp },
                { where: { phoneNumber: req?.body?.phoneNumber } }
              )
              .then((result) => {
                res.status(200).send({ message: "otp sent succesfuly" });
              })
              .catch((e) => {
                console.log(e);
              });
          });
      } else {
        res.status(404).send({ message: "User not found." });
      }
    }
  } catch (err) {
    console.log(err);
    res.status(500).send("Internal Server Error");
  }
});

router.post("/verifyotp", bodyParser.json(), async (req, res) => {
  console.log(req.body);
  try {
    const user = await customer.findOne({
      where: { otp: req.body.otp, phoneNumber: req.body.phoneNumber },
    });
    if (!user) {
      return res.status(403).send("Invalid OTP Or Phone Number");
    } else {
      let token = Jwt.sign(
        { id: user.dataValues.customerId },
        "design_cafe_secret_accessToken",
        { expiresIn: "1h" }
      );
      res
        .header("auth-token", token)
        .status(200)
        .send({ message: "OTP verified successfully", token: token });
    }
  } catch (err) {
    console.log(err);
    res.status(500).send("Server error");
  }
});

router.get("/googleauthurl", bodyParser.json(), async (req, res) => {
  console.log();
  try {
    const client = GoogleOAuth({
      clientId: googleClintId,
      clientSecret: googlesecretkey,
      redirectionUrl: "http://localhost:3000/admin",
    });

    const url = client.getAuthorizeUrl([
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/userinfo.profile",
    ]);

    return res.status(200).send({ code: 200, message: "success", url: url });
  } catch (error) {
    console.error(error);
    throw error;
  }
});

router.post("/googlecallback", bodyParser.json(), async (req, res) => {
  try {
    const client = GoogleOAuth({
      clientId: googleClintId,
      clientSecret: googlesecretkey,
      redirectionUrl: "http://localhost:3000/admin",
    });
    const code = decodeURIComponent(req.body.code);
    const token = await client.getAccessToken(code);

    const decoded = Jwt.decode(token?.id_token);
    console.log(decoded);
    if (!decoded || !token) {
      return res.status(401).send({ message: "Invalid request" });
    } else {
      const emailId = decoded?.email;

      const customerdetails = await customer
        .findOne({ where: { emailId: emailId } })
        .then(async (user) => {
          console.log(user, "usr");
          const siginToken = Jwt.sign(
            {
              user,
            },
            "design_cafe_secret_accessToken"
          );
          // console.log(siginToken, "tkn");
          res.status(200).send({
            authData: user,
            access_token: siginToken,
          });
        });
    }
  } catch (e) {
    res
      .status(500)
      .send({ message: "Some thing went wrong try to login again" });
  }
});

export { router };
