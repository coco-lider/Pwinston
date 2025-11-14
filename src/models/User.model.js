const { Schema, model } = require('mongoose');

const userSchema = new Schema({
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: [true, "Username is expaired"],
        trim: true,
        toLowerCase: true
    },

    first_name: {
        type: String,
        required: [true, 'first name is required'],
        trim: true
    },

    last_name: {
        type: String,
        required: [true, 'last name is required'],
        trim: true
    },

    role: {
        type: String,
        required: [true, 'role is required'],
        trim: true,
        enum: {
            values: ['user', 'admin'],
            message: '{VALUE} is invalid'
        },
        default: 'user',
        toLowerCase: true
    },

    email: {
        type: String,
        required: [true, 'email is required'],
        trim: true,
        toLowerCase: true,
        unique: [true, 'email is unique']
    },

    password: {
        type: String,
        require: [true, 'password is required'],
        trim: true
    },

    otp: {
        type: String,
    },

    isVerified: {
        type: Boolean,
        default: false
    },

    otpTime: {
        type: Number,
        required: [true, 'OTP is required !']
    },

    refreshTokens: [
        {
            token: { type: String, required: true, trim: true },
            role: {
                type: String,
                required: [true, 'role is required'],
                enum: {
                    values: ['user', 'admin'],
                    message: '{VALUE} is invalid'
                },
                default: 'user'
            },
            userAgent: { type: String },
            createdAt: { type: Date, }
        }
    ]
}, {
    versionKey: false,
    timestamps: true
});

module.exports = model('users', userSchema);