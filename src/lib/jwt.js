const jwt = require('jsonwebtoken');

module.exports = {
    createAccessToken(payload) {
        return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET_KEY, {
            expiresIn: '15m'
        });
    },

    createRefreshToken(payload) {
        return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET_KEY, {
            expiresIn: '7d'
        });
    },

    parseAccessToken(token) {
        return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET_KEY);
    },

    parseRefreshToken(token) {
        return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET_KEY);
    }
}