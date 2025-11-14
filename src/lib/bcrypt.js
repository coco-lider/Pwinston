const bcrypt = require('bcrypt');
const loger = require('./winston');

module.exports = {
    async hashPassword(password) {
        return await bcrypt.hash(password, 10)
    },

    async comparePassword(password, hashPassword) {
        try {
            return await bcrypt.compare(password, hashPassword)
        } catch (error) {
            return loger.info(`compairePassoword error: ${error.message}`);
        }
    }
}