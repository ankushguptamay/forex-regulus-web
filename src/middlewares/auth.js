'use strict';
const { verifyAccessToken } = require('../utils/jwt');
const { ACCESS_COOKIE } = require('../utils/cookies');
const { Admin, Session } = require('../models');

module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    let token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token && req.cookies) token = req.cookies[ACCESS_COOKIE] || null;

    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const decoded = verifyAccessToken(token); // { sub, sid }

    const session = await Session.findByPk(decoded.sid);
    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      return res.status(401).json({ success: false, message: 'Session expired or revoked' });
    }

    const admin = await Admin.findByPk(decoded.sub);
    if (!admin || !admin.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid or inactive account' });
    }

    req.admin = admin;
    req.adminSession = session;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};
