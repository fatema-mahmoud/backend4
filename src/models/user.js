const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'expense_tracker_secret_key';

const userSchema = new mongoose.Schema({
    username: {
    type: String,
    required: true,
    trim: true,
    },
    password: {
    type: String,
    required: true,
    trim: true,
    minlength: 8,
    validate(val) {
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/
        if (!passwordRegex.test(val)) {
        throw new Error('password must include uppercase , lowercase , numbers , speacial characters')
        }
    },
    },
    email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    validate(val) {
        if (!validator.isEmail(val)) {
        throw new Error('Invalid Email')
        }
    },
    },
    age: {
    type: Number,
    default: 18,
    validate(val) {
        if (val <= 0) {
        throw new Error('age must be a positive number');
        }
    },
    },
    monthlyBudget: {
    type: Number,
    default: 0,
    validate(val) {
        if (val < 0) {
        throw new Error('Monthly Budget cannot be negative');
        }
    },
    },
    tokens: [
    {
        type: String,
        required: true,
    },
    ],
});

// hash password
userSchema.pre('save', async function () {
    const user = this;
    if (user.isModified('password')) {
    user.password = await bcrypt.hash(user.password, 8);
    }
});

// verify the email and password during login
userSchema.statics.findByCredentials = async (email, password) => {
    const user = await User.findOne({ email });
    if (!user) {
    throw new Error('Unable to login');
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
    throw new Error('Unable to login');
    }
    return user;
};

// Create a JWT and add it to the tokens array
userSchema.methods.generateToken = async function () {
    const user = this;
    const token = jwt.sign({ _id: user._id.toString() }, JWT_SECRET);
    user.tokens = user.tokens.concat(token);
    await user.save();
    return token;
};

// hide sensitive data when converting to json
userSchema.methods.toJSON = function () {
    const user = this;
    const userObject = user.toObject();
    delete userObject.password;
    delete userObject.tokens;
    return userObject;
};

const User = mongoose.model('User', userSchema);

module.exports = { User, JWT_SECRET };