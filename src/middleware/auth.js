const jwt = require('jsonwebtoken');
const { User, JWT_SECRET } = require('../models/user');

const auth = async (req, res, next) => {
    try {
    const authHeader = req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new Error();
    }

    const token = authHeader.replace('Bearer ', '').trim();
    const decoded = jwt.verify(token, JWT_SECRET);
    const userId = decoded.id || decoded._id;

    const user = await User.findOne({ _id: userId, tokens: token });
    if (!user) {
        throw new Error();
    }

    req.token = token;
    req.user = user;
    next();
    } catch (e) {
    res.status(401).send({ error: 'Please authenticate' });
    }
};

module.exports = auth;