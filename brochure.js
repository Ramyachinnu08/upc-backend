// =============================================
// ROUTE: /api/brochure
// Sends product PDF brochure to user email
// =============================================

const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');

// ── EMAIL TRANSPORTER ─────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// ── PDF FILE MAP ──────────────────────────────
const PDF_MAP = {
  'Diesel Generator Sets':         'diesel-generator-sets.pdf',
  'Electrical Control Panels':     'electrical-control-panels.pdf',
  'Power Management Systems':      'power-management-systems.pdf',
  'Marine Generator Systems':      'marine-generator-systems.pdf',
  'Solar Power Systems':           'solar-power-systems.pdf',
  'Gas Generator':                 'gas-generator.pdf',
  'Hybrid Power Solutions':        'hybrid-power-solutions.pdf',
  'Generator Rental Solutions':    'generator-rental-solutions.pdf',
  'Acoustic Generator Enclosures': 'acoustic-generator-enclosures.pdf',
};

// ── POST /api/brochure ────────────────────────
router.post('/', async (req, res) => {
  const { email, productCategory, productName } = req.body;

  if (!email || !productCategory) {
    return res.status(400).json({ success: false, message: 'Email and product category are required.' });
  }

  const pdfFileName = PDF_MAP[productCategory];
  if (!pdfFileName) {
    return res.status(404).json({ success: false, message: 'Brochure not found for this product.' });
  }

  const pdfPath = path.join(__dirname, '..', 'pdfs', pdfFileName);

  if (!fs.existsSync(pdfPath)) {
    return res.status(404).json({ success: false, message: 'Brochure file not available yet.' });
  }

  try {
    // ── Send brochure to user ────────────────
    await transporter.sendMail({
      from: `"Unique Power Corp" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: `Your Requested Brochure — ${productCategory} | Unique Power Corp`,
      html: brochureEmailTemplate({ productCategory, productName }),
      attachments: [
        {
          filename: `UPC-${productCategory.replace(/ /g, '-')}-Brochure.pdf`,
          path: pdfPath,
          contentType: 'application/pdf',
        },
      ],
    });

    // ── Notify company of brochure request ───
    await transporter.sendMail({
      from: `"UPC Website" <${process.env.GMAIL_USER}>`,
      to: process.env.COMPANY_EMAIL,
      subject: `Brochure Download Request — ${productCategory}`,
      html: `
        <div style="font-family: Arial; padding: 24px; background: #f5f5f2;">
          <div style="max-width: 500px; margin: 0 auto; background: #fff; border-radius: 12px; padding: 32px; box-shadow: 0 4px 16px rgba(0,0,0,0.06);">
            <h2 style="color: #4a5fa3; margin-bottom: 16px;">Brochure Download Request</h2>
            <p style="color: #555; font-size: 14px;"><strong>Email:</strong> ${email}</p>
            <p style="color: #555; font-size: 14px;"><strong>Product:</strong> ${productCategory}</p>
            ${productName ? `<p style="color: #555; font-size: 14px;"><strong>Specific Product:</strong> ${productName}</p>` : ''}
            <p style="color: #888; font-size: 12px; margin-top: 20px;">This is a potential lead — consider following up!</p>
          </div>
        </div>`,
    });

    res.json({ success: true, message: `Brochure sent to ${email}!` });

  } catch (error) {
    console.error('Brochure send error:', error);
    res.status(500).json({ success: false, message: 'Failed to send brochure. Please try again.' });
  }
});

// ── BROCHURE EMAIL TEMPLATE ───────────────────
function brochureEmailTemplate({ productCategory, productName }) {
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
      <div style="padding: 44px 40px;">
        <h2 style="font-size: 20px; font-weight: 800; color: #4a5fa3; margin-bottom: 12px;">Your Brochure is Here!</h2>
        <p style="font-size: 15px; color: #555; line-height: 1.8; margin-bottom: 24px;">
          Please find attached the product brochure for <strong style="color: #4a5fa3;">${productCategory}</strong>${productName ? ` — <em>${productName}</em>` : ''}.
        </p>

        <div style="background: #f0f9e8; border-radius: 10px; padding: 20px 24px; border-left: 4px solid #6db33f; margin-bottom: 28px;">
          <p style="margin: 0; font-size: 14px; color: #555; line-height: 1.7;">
            📎 <strong>Attachment:</strong> UPC-${productCategory.replace(/ /g, '-')}-Brochure.pdf<br/>
            For any queries, contact us at <a href="mailto:info@uniquepowercorp.com" style="color: #4a5fa3;">info@uniquepowercorp.com</a> or call <strong>+91-9845281254</strong>.
          </p>
        </div>

        <div style="background: #f5f5f2; border-radius: 12px; padding: 24px; margin-bottom: 32px;">
          <h3 style="font-size: 14px; font-weight: 700; color: #4a5fa3; margin-bottom: 14px;">Why Choose UPC?</h3>
          <p style="margin: 0 0 8px; font-size: 13px; color: #555;">✅ 25+ Years of Experience</p>
          <p style="margin: 0 0 8px; font-size: 13px; color: #555;">✅ Kirloskar Authorized Dealer</p>
          <p style="margin: 0 0 8px; font-size: 13px; color: #555;">✅ 1000+ Happy Clients</p>
          <p style="margin: 0; font-size: 13px; color: #555;">✅ 24/7 Technical Support</p>
        </div>

        <div style="text-align: center;">
          <a href="https://www.uniquepowercorp.com" style="display: inline-block; background: #6db33f; color: #fff; text-decoration: none; padding: 13px 36px; border-radius: 30px; font-size: 15px; font-weight: 700; margin-right: 12px;">Visit Website</a>
          <a href="https://wa.me/919845281254" style="display: inline-block; background: #25d366; color: #fff; text-decoration: none; padding: 13px 36px; border-radius: 30px; font-size: 15px; font-weight: 700;">WhatsApp Us</a>
        </div>
      </div>

      <!-- Footer -->
      <div style="background: #4a5fa3; padding: 20px 40px; text-align: center;">
        <p style="margin: 0; font-size: 12px; color: rgba(255,255,255,0.7);">31/1, Church Road, Benson Town, Bengaluru - 560046 | +91-80-23634753</p>
        <p style="margin: 4px 0 0; font-size: 12px; color: rgba(255,255,255,0.7);">© 2025 Unique Power Corp. All Rights Reserved.</p>
      </div>
    </div>
  </body>
  </html>`;
}

module.exports = router;
