require("dotenv").config()
const nodeMailer = require('nodemailer');
const mailgunTransport = require("nodemailer-mailgun-transport");
const nodemailerConfig = require('./nodemailerConfig');


const sendEmail = async({to, subject, html}) =>{
    const transporter = nodeMailer.createTransport(mailgunTransport(nodemailerConfig));
    return transporter.sendMail({
        from: {
            name: process.env.EMAIL_SENDER_NAME,
            address: process.env.EMAIL_SENDER_ADDRESS,
        },
        to,
        subject,
        html
    });
};

module.exports = sendEmail;