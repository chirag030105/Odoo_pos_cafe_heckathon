import express from 'express';
import nodemailer from 'nodemailer';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Create transporter with error handling
let transporter;
try {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
  
  // Verify connection on startup (optional, non-blocking)
  transporter.verify((error, success) => {
    if (error) {
      console.log('⚠️  Email service not configured properly:', error.message);
      console.log('📧 Orders will still work, but email receipts will be disabled');
    } else {
      console.log('✅ Email service ready');
    }
  });
} catch (error) {
  console.log('⚠️  Email transporter creation failed:', error.message);
}

router.post('/send-receipt', protect, async (req, res) => {
  try {
    if (!transporter) {
      return res.status(503).json({ message: 'Email service not available' });
    }

    const { to, orderNumber, items, total, currency } = req.body;

    const itemsList = items.map(item => 
      `${item.name} x${item.quantity} - ${currency} ${(item.price * item.quantity).toFixed(2)}`
    ).join('\n');

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: to,
      subject: `Order Receipt - ${orderNumber}`,
      html: `
        <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #7c3aed;">Odoo POS Cafe</h2>
          <h3>Order Receipt</h3>
          <p><strong>Order Number:</strong> ${orderNumber}</p>
          <hr>
          <h4>Items:</h4>
          <pre style="background: #f5f5f5; padding: 15px; border-radius: 8px;">${itemsList}</pre>
          <hr>
          <p style="font-size: 18px;"><strong>Total: ${currency} ${total.toFixed(2)}</strong></p>
          <p style="color: #666; margin-top: 30px;">Thank you for your order!</p>
          <p style="color: #666;">Contact: odooposcafe@gmail.com | +91 9313568334</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: 'Email sent successfully' });
  } catch (error) {
    console.error('Email error:', error);
    res.status(500).json({ message: 'Failed to send email', error: error.message });
  }
});

export default router;
