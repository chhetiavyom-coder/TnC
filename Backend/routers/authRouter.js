const router = require("express").Router();

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

const db = require("../mysql");
const Policy =
require("../models/policyModel");

/* MAIL */

const transporter = nodemailer.createTransport({

    host: "smtp.gmail.com",
    port: 465,
    secure: true,

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }

});

/* =========================
   SIGNUP
========================= */

router.post("/signup", async (req, res) => {

    const {
        username,
        email,
        password
    } = req.body;

    const checkUser =
    "SELECT * FROM users WHERE email=?";

    db.query(

        checkUser,
        [email],

        async (err, result) => {

            if (err) {

                return res.json({
                    message: "Database Error"
                });

            }

            if (result.length > 0) {

                return res.json({
                    message: "User already exists"
                });

            }

            const hashedPassword =
            await bcrypt.hash(password, 10);

            const sql =
            "INSERT INTO users(username,email,password) VALUES(?,?,?)";

            db.query(

                sql,
                [
                    username,
                    email,
                    hashedPassword
                ],

                (err, result) => {

                    if (err) {
                        console.log(err)
                        return res.json({
                            message: "Signup Failed"
                        });

                    }

                    res.json({
                        message: "Signup Successful"
                    });

                }

            );

        }

    );

});

/* =========================
   LOGIN
========================= */

router.post("/login", (req, res) => {

    const { email, password } = req.body;

    const sql =
    "SELECT * FROM users WHERE email=?";

    db.query(

        sql,
        [email],

        async (err, result) => {

            if (err) {

                return res.json({
                    message: "Database Error"
                });

            }

            if (result.length === 0) {

                return res.json({
                    message: "User not found"
                });

            }

            const user = result[0];

            const match =
            await bcrypt.compare(
                password,
                user.password
            );

            if (match) {

                const token = jwt.sign(

                    {
                        id: user.id,
                        email: user.email
                    },

                    process.env.JWT_SECRET,

                    {
                        expiresIn: "7d"
                    }

                );
                const lastLogin =user.last_login;
                const now =new Date();
                const companies =
                await Policy.find({
                    $or: [
                        {user: "All"},
                        {user:email.toLowerCase()}]
                    }).select("company");
                    const updateSql ="UPDATE users SET last_login=? WHERE email=?";
                    db.query(
                        updateSql,[now, email]);

                res.json({

                    message: "Login Successful",
                    token,
                    user: {
        id: user.id,
        username: user.username,
        email: user.email,
    },
    lastLogin,
        currentLogin:now,
        companies
                });

            } else {

                res.json({
                    message: "Wrong Password"
                });

            }

        }

    );

});

module.exports = router;