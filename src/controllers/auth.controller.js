const { globalError, ClientError } = require("shokhijakhon-error-handler")
const loger = require("../lib/winston");
const UserModel = require("../models/User.model");
const generateOTP = require("../utils/generateOTP");
const emailServices = require("../lib/mail.service");
const bcrypt = require("../lib/bcrypt");
const jwt = require("../lib/jwt");
const { json } = require("express");


module.exports = {
    async REGISTER(req, res) {
        try {
            loger.debug(`REGISTER attempt with data: ${JSON.stringify(req.body.email)}`);
            let data = req.body;
            let { otp, otpTime } = generateOTP();
            const hashPassword = await bcrypt.hashPassword(data.password);
            await emailServices(otp, data.email);
            loger.info(`cond send email: ${data.email}`)
            data = { ...data, password: hashPassword, otp, otpTime };
            await UserModel.create(data);
            return res.status(201).json({ message: 'User register successfully', status: 201 });
        } catch (error) {
            loger.info(`VERIFY failed: ${error.message}`)
            return globalError(error, res)
        }
    },

    async VERIFY(req, res) {
        try {
            loger.debug(`VERIFY request: ${JSON.stringify(req.body)}`)
            let data = req.body;
            let findUser = await UserModel.findOne({ email: data.email });
            if (!findUser) {
                loger.info(`VEIRFY failed: user notfound ${data.email}`);
                throw new ClientError('user not found', 404);
            };
            if (findUser.otp !== data.otp) {
                loger.info(`VERIFY failed: invalid OTP for ${data.email}`);
                throw new ClientError('invalid OTP', 400);
            };
            const currentTime = Date.now();
            if (findUser.otpTime < currentTime) {
                loger.info(`VERIFY failed: OTP time expired ${data.email}`);
                await UserModel.findOneAndUpdate({ email: data.email }, { otp: null });
                throw new ClientError('OTP expired', 400);
            };
            await UserModel.findOneAndUpdate({ email: data.email }, { otp: null, isVerified: true })
            loger.info(`VERIFY success: ${data.email}`);
            return res.json({ message: 'User successfully verify', status: 200 })

        } catch (error) {
            loger.info(`VERIFY failed: ${error.message}`)
            return globalError(error, res)
        }
    },

    async RESEND_OTP(req, res) {
        try {
            loger.debug(`RESNED_OTP request: ${req.body}`);
            let { email } = req.body;
            let findUser = await UserModel.findOne({ email: email });
            if (!findUser) {
                loger.info(`RESEND_OTP filed: user not found ${email}`);
                throw new ClientError('User not found', 404)
            };
            const { otp, otpTime } = generateOTP();
            await emailServices(otp, email)
            loger.info(`RESENTD_OTP: resnd ${email} message ${otp} `);
            await UserModel.findOneAndUpdate({ email: email }, { otp, otpTime });
            return res.json({ message: 'Resend otp successfully', status: 200 });
        } catch (error) {
            loger.info(`RESEND VERIFY failed: ${error.message}`)
            return globalError(error, res)
        }
    },

    async FORGET_PASSWORD(req, res) {
        try {
            loger.debug(`FORGERT_PASSWORD request: ${req.body}`);
            let data = req.body;
            let findUser = await UserModel.findOne({ email: data.email });
            if (!findUser) {
                loger.info(`FORGET_PASSWORD failed: user notfound ${data.email}`);
                throw new ClientError('user not found', 404)
            };
            let { otp, otpTime } = generateOTP();
            await emailServices(otp, data.email);
            loger.info(`FORGET_PASSWORD SUCCESS: user ${data.email} otp ${otp}`);
            await UserModel.findOneAndUpdate({ email: data.email }, { otp, isVerified: false, otpTime });
            return res.json({ message: 'forget password successfully', status: 200 });
        } catch (error) {
            loger.info(`FORGET_PASSWORD failed: ${error.message}`)
            return globalError(error, res)
        }
    },

    async RESEND_PASSWORD(req, res) {
        try {
            loger.debug(`RESEND_PASSWORD REQUEST: ${JSON.stringify(req.body)}`);
            let data = req.body;
            let findUser = await UserModel.findOne({ email: data.email });
            if (!findUser) {
                loger.info(`RESEND_PASSWORD failed: user notfound ${data.email}`);
                throw new ClientError('User not found', 404);
            };
            if (findUser.otp !== data.otp) {
                loger.info(`VERIFY failed: invalid OTP for ${data.email}`);
                throw new ClientError('invalid OTP', 400);
            };
            const currentTime = Date.now();
            if (findUser.otpTime < currentTime) {
                loger.info(`RESEND_PASSWORD failed: OTP time expired ${data.email}`);
                await UserModel.findOneAndUpdate({ email: data.email }, { otp: null });
                throw new ClientError('OTP expired', 400);
            };
            let password = await bcrypt.hashPassword(data.newPassword);

            await UserModel.findOneAndUpdate({ email: data.email }, { isVerified: true, password, otp: null });
            loger.info(`RESEND_PASSWORD SUCCESS: ${data.email}`);
            return res.json({ message: 'Resend password successfully', status: 200 });

        } catch (error) {
            loger.info(`RESEND_PASSWORD failed: ${error.message}`);
            return globalError(error, res)
        }
    },

    async LOGIN(req, res) {
        try {
            loger.debug(`LOGIN REQUEST: ${JSON.stringify(req.body)}`);
            let data = req.body;
            let findUser = await UserModel.findOne({ email: data.email });
            if (!findUser) {
                loger.info(`LOGIN failed: user not found ${data.email}`);
                throw new ClientError('user not found', 404);
            };

            let matchPassword = await bcrypt.comparePassword(data.password, findUser.password);
            if (!matchPassword) {
                loger.info(`LOGIN failed: user password invalid ${data.password}`);
                throw new ClientError('user not found', 404);
            };
            const accessToken = jwt.createAccessToken({ userId: findUser.id, userAgent: req.headers['user-agent'], role: findUser.role });
            const refreshToken = jwt.createRefreshToken({ userId: findUser.id, userAgent: req.headers['user-agent'], role: findUser.role });
            findUser.refreshTokens.push({
                token: refreshToken,
                role: findUser.role,
                userAgent: req.headers['user-agent']
            });

            await findUser.save();

            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                maxAge: 30 * 24 * 60 * 60 * 1000
            });

            loger.info(`LOGIN: login successfully ${req.body.email}`)
            return res.json({ message: 'User successfully login', accessToken, status: 200 });
        } catch (error) {
            loger.info(`LOGIN failed: ${error.message}`);
            return globalError(error, res)
        }
    },

    async REFRESH(req, res) {
        try {
            loger.debug(`REFRESH REQUEST: ${req.cookies.refreshToken}`);
            let refreshToken = req.cookies.refreshToken;
            if (!refreshToken) {
                loger.debug(`REFRESH: refreshToken expired`);
                throw new ClientError('expired token', 401)
            };
            let parseRefreshToken = jwt.parseRefreshToken(refreshToken);
            let findUser = await UserModel.findById(parseRefreshToken.userId);
            const tokenExists = findUser.refreshTokens.some(t => t.token === refreshToken);
            if (!tokenExists) throw new ClientError('invalid token', 401);
            if (!findUser) {
                loger.debug(`REFRESH: invalid refresh token user not found`);
                throw new ClientError('invalid token', 401)
            };
            if (req.headers['user-agent'] !== parseRefreshToken.userAgent) {
                loger.debug(`REFRESH: invalid refresh token user not found`);
                throw new ClientError('invalid token', 401)
            }
            let payload = { userId: findUser._id, userAgent: req.headers['user-agent'], role: findUser.role };
            let accessToken = jwt.createAccessToken(payload);
            loger.info(`REFRESH: create refresh token successfully ${accessToken}`);
            return res.json({ message: 'AccessToken successfully generated', accessToken, status: 200 })
        } catch (error) {
            loger.info(`REFRESH failed: ${error.message}`);
            return globalError(error, res)
        }
    }
}