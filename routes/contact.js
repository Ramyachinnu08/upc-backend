// =============================================
// ROUTE: /api/contact
// Handles contact form submissions
// =============================================

const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

// ── EMAIL TRANSPORTER ─────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// ── POST /api/contact ─────────────────────────
router.post('/', async (req, res) => {
  const { firstName, lastName, email, phone, message } = req.body;

  // Basic validation
  if (!firstName || !email || !phone) {
    return res.status(400).json({ success: false, message: 'Name, email and phone are required.' });
  }

  const fullName = `${firstName} ${lastName || ''}`.trim();

  try {
    // ── 1. Email to Company ──────────────────
    await transporter.sendMail({
      from: `"UPC Website" <${process.env.GMAIL_USER}>`,
      to: process.env.COMPANY_EMAIL,
      subject: `New Enquiry from ${fullName} — UPC Website`,
      html: companyEmailTemplate({ fullName, email, phone, message }),
    });

    // ── 2. Confirmation Email to User ────────
    await transporter.sendMail({
      from: `"Unique Power Corp" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: 'Thank You for Contacting Unique Power Corp!',
      html: userConfirmationTemplate({ fullName }),
    });

    res.json({ success: true, message: 'Your enquiry has been sent successfully!' });

  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ success: false, message: 'Failed to send email. Please try again.' });
  }
});

// ── EMAIL TEMPLATES ───────────────────────────

function companyEmailTemplate({ fullName, email, phone, message }) {
  return `
  <!DOCTYPE html>
  <html>
  <head><meta charset="UTF-8"></head>
  <body style="font-family: Arial, sans-serif; background: #f5f5f2; margin: 0; padding: 20px;">
    <div style="max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
      
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #4a5fa3 0%, #2d3d6b 100%); padding: 32px 40px;">
        <h1 style="color: #fff; margin: 0; font-size: 22px; font-weight: 800;">New Website Enquiry</h1>
        <p style="color: rgba(255,255,255,0.7); margin: 6px 0 0; font-size: 14px;">Unique Power Corp — Contact Form Submission</p>
      </div>

      <!-- Body -->
      <div style="padding: 36px 40px;">
        <p style="font-size: 15px; color: #555; margin-bottom: 28px;">You have received a new enquiry from your website. Details below:</p>
        
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 14px 16px; background: #f5f5f2; font-weight: 700; color: #4a5fa3; font-size: 13px; width: 140px; border-radius: 6px 0 0 6px;">Full Name</td>
            <td style="padding: 14px 16px; background: #f5f5f2; color: #333; font-size: 14px;">${fullName}</td>
          </tr>
          <tr><td colspan="2" style="height: 6px;"></td></tr>
          <tr>
            <td style="padding: 14px 16px; background: #f5f5f2; font-weight: 700; color: #4a5fa3; font-size: 13px; border-radius: 6px 0 0 6px;">Email</td>
            <td style="padding: 14px 16px; background: #f5f5f2; color: #333; font-size: 14px;"><a href="mailto:${email}" style="color: #4a5fa3;">${email}</a></td>
          </tr>
          <tr><td colspan="2" style="height: 6px;"></td></tr>
          <tr>
            <td style="padding: 14px 16px; background: #f5f5f2; font-weight: 700; color: #4a5fa3; font-size: 13px; border-radius: 6px 0 0 6px;">Phone</td>
            <td style="padding: 14px 16px; background: #f5f5f2; color: #333; font-size: 14px;"><a href="tel:${phone}" style="color: #4a5fa3;">${phone}</a></td>
          </tr>
          ${message ? `
          <tr><td colspan="2" style="height: 6px;"></td></tr>
          <tr>
            <td style="padding: 14px 16px; background: #f5f5f2; font-weight: 700; color: #4a5fa3; font-size: 13px; border-radius: 6px 0 0 6px; vertical-align: top;">Message</td>
            <td style="padding: 14px 16px; background: #f5f5f2; color: #333; font-size: 14px; line-height: 1.7;">${message}</td>
          </tr>` : ''}
        </table>

        <div style="margin-top: 32px; padding: 20px; background: #f0f9e8; border-radius: 8px; border-left: 4px solid #6db33f;">
          <p style="margin: 0; font-size: 13px; color: #555;">Please respond to this enquiry within <strong style="color: #6db33f;">24 hours</strong>. Reply directly to <a href="mailto:${email}" style="color: #4a5fa3;">${email}</a> or call <a href="tel:${phone}" style="color: #4a5fa3;">${phone}</a>.</p>
        </div>
      </div>

      <!-- Footer -->
      <div style="background: #f5f5f2; padding: 20px 40px; text-align: center; border-top: 1px solid #eee;">
        <p style="margin: 0; font-size: 12px; color: #999;">Unique Power Corp | 31/1, Church Road, Benson Town, Bengaluru - 560046</p>
        <p style="margin: 4px 0 0; font-size: 12px; color: #999;">www.uniquepowercorp.com | +91-80-23634753</p>
      </div>
    </div>
  </body>
  </html>`;
}

function userConfirmationTemplate({ fullName }) {
  return `
  <!DOCTYPE html>
  <html>
  <head><meta charset="UTF-8"></head>
  <body style="font-family: Arial, sans-serif; background: #f5f5f2; margin: 0; padding: 20px;">
    <div style="max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
      
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #4a5fa3 0%, #2d3d6b 100%); padding: 40px; text-align: center;">
        <h1 style="color: #fff; margin: 0; font-size: 26px; font-weight: 800;">Unique Power Corp.</h1>
        <p style="color: rgba(255,255,255,0.7); margin: 6px 0 0; font-size: 13px; font-style: italic;">when execution matters...®</p>
      </div>

      <!-- Body -->
      <div style="padding: 44px 40px; text-align: center;">
        <div style="width: 64px; height: 64px; background: #f0f9e8; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px;">
          <span style="font-size: 32px;">✅</span>
        </div>
        <h2 style="font-size: 22px; font-weight: 800; color: #4a5fa3; margin-bottom: 12px;">Thank You, ${fullName}!</h2>
        <p style="font-size: 15px; color: #555; line-height: 1.8; margin-bottom: 28px;">We have received your enquiry and our team will get back to you within <strong style="color: #6db33f;">24 hours</strong>.</p>

        <div style="background: #f5f5f2; border-radius: 12px; padding: 28px; text-align: left; margin-bottom: 32px;">
          <h3 style="font-size: 15px; font-weight: 700; color: #4a5fa3; margin-bottom: 16px;">Our Contact Details</h3>
          <p style="margin: 0 0 8px; font-size: 14px; color: #555;">📍 31/1, Church Road, Benson Town, Bengaluru - 560046</p>
          <p style="margin: 0 0 8px; font-size: 14px; color: #555;">📞 +91-80-23634753 / 23542254</p>
          <p style="margin: 0 0 8px; font-size: 14px; color: #555;">📱 +91-9845281254</p>
          <p style="margin: 0; font-size: 14px; color: #555;">🌐 www.uniquepowercorp.com</p>
        </div>

        <a href="https://www.uniquepowercorp.com" style="display: inline-block; background: #6db33f; color: #fff; text-decoration: none; padding: 13px 36px; border-radius: 30px; font-size: 15px; font-weight: 700;">Visit Our Website</a>
      </div>

      <!-- Footer -->
      <div style="background: #4a5fa3; padding: 20px 40px; text-align: center;">
        <p style="margin: 0; font-size: 12px; color: rgba(255,255,255,0.7);">© 2025 Unique Power Corp. All Rights Reserved.</p>
      </div>
    </div>
  </body>
  </html>`;
}

module.exports = router;
