const express = require('express');
const router = express.Router();

router.post('/', async (req, res) => {
  const { firstName, lastName, email, phone, message } = req.body;

  if (!firstName || !email || !phone) {
    return res.status(400).json({ success: false, message: 'Name, email and phone are required.' });
  }

  const fullName = `${firstName} ${lastName || ''}`.trim();

  try {
    // Email to Company
    const companyRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'UPC Website <onboarding@resend.dev>',
        to: process.env.COMPANY_EMAIL,
        subject: `New Enquiry from ${fullName} — UPC Website`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #4a5fa3, #2d3d6b); padding: 32px; border-radius: 12px 12px 0 0;">
              <h1 style="color: #fff; margin: 0; font-size: 22px;">New Website Enquiry</h1>
              <p style="color: rgba(255,255,255,0.7); margin: 6px 0 0;">Unique Power Corp</p>
            </div>
            <div style="background: #fff; padding: 32px; border: 1px solid #eee; border-radius: 0 0 12px 12px;">
              <p style="color: #555;"><strong style="color: #4a5fa3;">Name:</strong> ${fullName}</p>
              <p style="color: #555;"><strong style="color: #4a5fa3;">Email:</strong> ${email}</p>
              <p style="color: #555;"><strong style="color: #4a5fa3;">Phone:</strong> ${phone}</p>
              ${message ? `<p style="color: #555;"><strong style="color: #4a5fa3;">Message:</strong> ${message}</p>` : ''}
              <div style="margin-top: 24px; padding: 16px; background: #f0f9e8; border-radius: 8px; border-left: 4px solid #6db33f;">
                <p style="margin: 0; font-size: 13px; color: #555;">Please respond within <strong style="color: #6db33f;">24 hours</strong>.</p>
              </div>
            </div>
          </div>`,
      }),
    });

    const companyData = await companyRes.json();
    console.log('Company email result:', companyData);

    // Confirmation to User
    const userRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Unique Power Corp <onboarding@resend.dev>',
        to: email,
        subject: 'Thank You for Contacting Unique Power Corp!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #4a5fa3, #2d3d6b); padding: 40px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: #fff; margin: 0; font-size: 26px;">Unique Power Corp.</h1>
              <p style="color: rgba(255,255,255,0.7); font-style: italic;">when execution matters...®</p>
            </div>
            <div style="background: #fff; padding: 40px; text-align: center; border: 1px solid #eee;">
              <h2 style="color: #4a5fa3;">Thank You, ${fullName}!</h2>
              <p style="color: #555;">We received your enquiry and will get back to you within <strong style="color: #6db33f;">24 hours</strong>.</p>
              <div style="background: #f5f5f2; border-radius: 12px; padding: 24px; text-align: left; margin: 24px 0;">
                <p style="margin: 0 0 8px; color: #555;">📍 31/1, Church Road, Benson Town, Bengaluru - 560046</p>
                <p style="margin: 0 0 8px; color: #555;">📞 +91-80-23634753 / 23542254</p>
                <p style="margin: 0 0 8px; color: #555;">📱 +91-9845281254</p>
                <p style="margin: 0; color: #555;">🌐 www.uniquepowercorp.in</p>
              </div>
              <a href="https://www.uniquepowercorp.in" style="background: #6db33f; color: #fff; padding: 13px 36px; border-radius: 30px; text-decoration: none; font-weight: 700; display: inline-block;">Visit Our Website</a>
            </div>
            <div style="background: #4a5fa3; padding: 20px; text-align: center; border-radius: 0 0 12px 12px;">
              <p style="color: rgba(255,255,255,0.7); margin: 0; font-size: 12px;">© 2025 Unique Power Corp. All Rights Reserved.</p>
            </div>
          </div>`,
      }),
    });

    const userData = await userRes.json();
    console.log('User email result:', userData);

    res.json({ success: true, message: 'Your enquiry has been sent successfully!' });

  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ success: false, message: 'Failed to send email. Please try again.' });
  }
});

module.exports = router;
