import nodemailer from 'nodemailer';
import type { ContactSubmission } from '@shared/schema';

// Email configuration - using environment variables for security
const createTransporter = () => {
  // For development, we'll use a simple SMTP configuration
  // In production, you would use a service like SendGrid, Mailgun, etc.
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export async function sendContactNotification(submission: ContactSubmission) {
  const transporter = createTransporter();

  // Email to business owner
  const ownerEmailOptions = {
    from: process.env.FROM_EMAIL || 'noreply@bumptoborn.com',
    to: process.env.BUSINESS_EMAIL || 'hello@bumptoborn.com',
    subject: `New Photography Inquiry - ${submission.sessionType}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #6B4F3B;">New Photography Inquiry</h2>
        
        <div style="background: #F5E8D3; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #6B4F3B; margin-top: 0;">Contact Information</h3>
          <p><strong>Name:</strong> ${submission.name}</p>
          <p><strong>Email:</strong> ${submission.email}</p>
          <p><strong>Phone:</strong> ${submission.phone}</p>
          <p><strong>Session Type:</strong> ${submission.sessionType}</p>
        </div>
        
        <div style="background: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
          <h3 style="color: #6B4F3B; margin-top: 0;">Message</h3>
          <p style="line-height: 1.6;">${submission.message}</p>
        </div>
        
        <div style="margin-top: 20px; padding: 15px; background: #f9f9f9; border-radius: 8px;">
          <p style="margin: 0; font-size: 14px; color: #666;">
            <strong>Received:</strong> ${submission.createdAt.toLocaleString()}
          </p>
        </div>
      </div>
    `,
  };

  // Confirmation email to client
  const clientEmailOptions = {
    from: process.env.FROM_EMAIL || 'noreply@bumptoborn.com',
    to: submission.email,
    subject: 'Thank you for your photography inquiry - Bumptoborn Photography',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #6B4F3B;">Thank You for Your Inquiry!</h2>
        
        <p>Hi ${submission.name},</p>
        
        <p>Thank you for reaching out to Bumptoborn Photography! We're excited to learn about your ${submission.sessionType.toLowerCase()} session.</p>
        
        <div style="background: #F5E8D3; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #6B4F3B; margin-top: 0;">What's Next?</h3>
          <p>We'll review your inquiry and get back to you within 24 hours with:</p>
          <ul style="line-height: 1.8;">
            <li>Available session dates and times</li>
            <li>Detailed package information and pricing</li>
            <li>Answers to any questions you may have</li>
          </ul>
        </div>
        
        <div style="background: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
          <h3 style="color: #6B4F3B; margin-top: 0;">Your Inquiry Details</h3>
          <p><strong>Session Type:</strong> ${submission.sessionType}</p>
          <p><strong>Message:</strong> ${submission.message}</p>
        </div>
        
        <p style="margin-top: 25px;">In the meantime, feel free to check out our portfolio or reach out with any urgent questions.</p>
        
        <p>Looking forward to capturing your precious memories!</p>
        
        <p style="color: #6B4F3B;"><strong>The Bumptoborn Photography Team</strong></p>
        
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        
        <div style="font-size: 14px; color: #666;">
          <p><strong>Bumptoborn Photography</strong></p>
          <p>Email: hello@bumptoborn.com</p>
          <p>Phone: (555) 123-4567</p>
          <p>Website: www.bumptoborn.com</p>
        </div>
      </div>
    `,
  };

  try {
    // Send both emails
    await Promise.all([
      transporter.sendMail(ownerEmailOptions),
      transporter.sendMail(clientEmailOptions),
    ]);

    console.log('Contact notification emails sent successfully');
  } catch (error) {
    console.error('Error sending contact notification emails:', error);
    throw error;
  }
}

// Test email configuration
export async function testEmailConfiguration(): Promise<boolean> {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    return true;
  } catch (error) {
    console.error('Email configuration test failed:', error);
    return false;
  }
}