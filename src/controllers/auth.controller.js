'use strict';
const { Admin, Session, LoginRecord } = require('../models');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  getTokenExpiry,
} = require('../utils/jwt');
const {
  REFRESH_COOKIE,
  ACCESS_COOKIE,
  refreshCookieOptions,
  accessCookieOptions,
  clearRefreshCookie,
  clearAccessCookie,
} = require('../utils/cookies');

const clientInfo = (req) => ({
  ipAddress: req.ip,
  userAgent: req.headers['user-agent'] || null,
});

const issueTokens = (res, admin, session) => {
  const accessToken = signAccessToken({ sub: admin.id, sid: session.id });
  const refreshToken = signRefreshToken({ sub: admin.id, sid: session.id });

  res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions(getTokenExpiry(refreshToken)));
  res.cookie(ACCESS_COOKIE, accessToken, accessCookieOptions(getTokenExpiry(accessToken)));

  return { accessToken, refreshToken };
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const { ipAddress, userAgent } = clientInfo(req);

    const admin = await Admin.scope('withPassword').findOne({ where: { email } });

    const recordFailure = (reason) =>
      LoginRecord.create({
        adminId: admin ? admin.id : null,
        email,
        ipAddress,
        userAgent,
        status: 'failed',
        reason,
      });

    if (!admin) {
      await recordFailure('invalid_email');
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    if (!admin.isActive) {
      await recordFailure('inactive_account');
      return res.status(401).json({ success: false, message: 'Account is inactive' });
    }

    const ok = await admin.comparePassword(password);
    if (!ok) {
      await recordFailure('invalid_password');
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const session = await Session.create({
      adminId: admin.id,
      ipAddress,
      userAgent,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    const { accessToken, refreshToken } = issueTokens(res, admin, session);
    session.refreshTokenHash = hashToken(refreshToken);
    session.expiresAt = getTokenExpiry(refreshToken);
    await session.save();

    await LoginRecord.create({ adminId: admin.id, email, ipAddress, userAgent, status: 'success' });

    const data = admin.toJSON();
    delete data.password;

    return res.json({ success: true, accessToken, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.refresh = async (req, res) => {
  try {
    const refreshToken = req.cookies ? req.cookies[REFRESH_COOKIE] : null;
    if (!refreshToken) {
      return res.status(401).json({ success: false, message: 'No refresh token' });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
    }

    const session = await Session.scope('withToken').findOne({
      where: { id: decoded.sid, adminId: decoded.sub, revokedAt: null },
    });

    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({ success: false, message: 'Session expired or revoked' });
    }

    if (session.refreshTokenHash !== hashToken(refreshToken)) {
      session.revokedAt = new Date();
      await session.save();
      return res.status(401).json({ success: false, message: 'Refresh token reuse detected' });
    }

    const admin = await Admin.findByPk(decoded.sub);
    if (!admin || !admin.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid or inactive account' });
    }

    const { accessToken, refreshToken: rotated } = issueTokens(res, admin, session);
    session.refreshTokenHash = hashToken(rotated);
    session.expiresAt = getTokenExpiry(rotated);
    await session.save();

    return res.json({ success: true, accessToken });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.logout = async (req, res) => {
  try {
    req.adminSession.revokedAt = new Date();
    await req.adminSession.save();
    clearRefreshCookie(res);
    clearAccessCookie(res);
    return res.json({ success: true, message: 'Logged out' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.me = async (req, res) => res.json({ success: true, data: req.admin });

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const admin = await Admin.scope('withPassword').findByPk(req.admin.id);

    const ok = await admin.comparePassword(currentPassword);
    if (!ok) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    admin.password = newPassword;
    await admin.save();
    return res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const exists = await Admin.findOne({ where: { email } });
    if (exists) {
      return res.status(409).json({ success: false, message: 'Email already in use' });
    }
    const admin = await Admin.create({ name, email, password });
    return res.status(201).json({ success: true, data: admin });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
