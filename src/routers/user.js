const express = require('express');
const { User } = require('../models/user');
const auth = require('../middleware/auth');

const router = new express.Router();

// POST /users - إنشاء حساب جديد
router.post('/users', async (req, res) => {
    const user = new User(req.body);
    try {
    await user.save();
    const token = await user.generateToken();
    res.status(201).send({ user, token });
    } catch (e) {
    res.status(400).send({ error: e.message });
    }
});
//GET USERS BY ID 
router.get('/users/:id', auth, async (req, res) => {
    const _id = req.params.id;
    try {
    const user = await User.findById(_id);
    if (!user) {
        return res.status(404).send({ error: 'User not found' });
    }
    res.send(user);
    } catch (e) {
    if (e.name === 'CastError') {
        return res.status(400).send({ error: 'Invalid user ID format' });
    }
    res.status(500).send({ error: e.message });
    }
});

// POST /login - تسجيل الدخول
router.post('/login', async (req, res) => {
    try {
    const user = await User.findByCredentials(req.body.email, req.body.password);
    const token = await user.generateToken();
    res.send({ user, token });
    } catch (e) {
    res.status(400).send({ error: e.message });
    }
});

// GET /profile - عرض بيانات المستخدم الحالي
router.get('/profile', auth, async (req, res) => {
    res.send(req.user);
});


// PATCH /profile - تعديل الحقول المسموح بها فقط
router.patch('/profile', auth, async (req, res) => {
    const updates = Object.keys(req.body);
    const allowedUpdates = ['username', 'age', 'monthlyBudget', 'password'];
    const isValidOperation = updates.every((update) => allowedUpdates.includes(update));

    if (!isValidOperation) {
    return res.status(400).send({ error: 'Invalid updates!' });
    }

    try {
    updates.forEach((update) => {
        req.user[update] = req.body[update];
    });
    await req.user.save();
    res.send(req.user);
    } catch (e) {
    res.status(400).send({ error: e.message });
    }
});

// DELETE /profile - حذف حساب المستخدم الحالي
router.delete('/profile', auth, async (req, res) => {
    try {
    await req.user.deleteOne();
    res.send(req.user);
    } catch (e) {
    res.status(500).send({ error: e.message });
    }
});

// DELETE /logout - حذف التوكن الحالي فقط
router.delete('/logout', auth, async (req, res) => {
    try {
    req.user.tokens = req.user.tokens.filter((token) => token !== req.token);
    await req.user.save();
    res.send({ message: 'Logged out successfully' });
    } catch (e) {
    res.status(500).send({ error: e.message });
    }
});

// DELETE /logoutAll - حذف كل التوكنز لإنهاء جميع الجلسات
router.delete('/logoutAll', auth, async (req, res) => {
    try {
    req.user.tokens = [];
    await req.user.save();
    res.send({ message: 'Logged out from all devices successfully' });
    } catch (e) {
    res.status(500).send({ error: e.message });
    }
});

module.exports = router;