const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const authRouter = Router();

authRouter.post('/register', authController.REGISTER);
authRouter.post('/login', authController.LOGIN);
authRouter.post('/verify/otp', authController.VERIFY);
authRouter.post('/resend/otp', authController.RESEND_OTP);
authRouter.post('/forget/password', authController.FORGET_PASSWORD);
authRouter.post('/resend/password', authController.RESEND_PASSWORD);
authRouter.post('/refresh', authController.REFRESH);

module.exports = authRouter;