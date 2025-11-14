const nodemailer = require('nodemailer');

const emailServices = async (otp, email) => {
    const transports = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    await transports.sendMail({
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Library email verify',
        text: `OTP: ${otp}, ushbu password faqat 2 daqiqa amal qiladi`
    });
};

module.exports = emailServices;