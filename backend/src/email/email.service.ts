// src/email/email.service.ts
import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST', 'smtp.gmail.com'),
      port: this.configService.get('SMTP_PORT', 587),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get('SMTP_USER'), // Your email
        pass: this.configService.get('SMTP_PASS'), // Your app password
      },
    });
  }

  async sendBookingConfirmation(
    userEmail: string,
    userName: string,
    booking: any,
    event: any
  ): Promise<boolean> {
    try {
      const mailOptions = {
        from: `"EventBooking" <${this.configService.get('SMTP_USER')}>`,
        to: userEmail,
        subject: `Booking Confirmation - ${event.title}`,
        html: this.getBookingConfirmationTemplate(userName, booking, event),
      };

      const result = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent successfully to ${userEmail}: ${result.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${userEmail}:`, error);
      return false;
    }
  }

  private getBookingConfirmationTemplate(userName: string, booking: any, event: any): string {
    const eventDate = new Date(event.date).toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .detail-row { display: flex; justify-content: space-between; margin: 10px 0; padding: 8px 0; border-bottom: 1px solid #eee; }
          .detail-label { font-weight: bold; color: #555; }
          .detail-value { color: #333; }
          .total-amount { background: #e8f5e8; padding: 15px; border-radius: 5px; text-align: center; font-size: 18px; font-weight: bold; color: #2d5016; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .qr-placeholder { background: #f0f0f0; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Booking Confirmed!</h1>
            <p>Your tickets have been successfully booked</p>
          </div>
          
          <div class="content">
            <h2>Hello ${userName}!</h2>
            <p>Thank you for booking with us. Your booking has been confirmed for the following event:</p>
            
            <div class="booking-details">
              <h3 style="color: #667eea; margin-top: 0;">📅 Event Details</h3>
              
              <div class="detail-row">
                <span class="detail-label">Event:</span>
                <span class="detail-value">${event.title}</span>
              </div>
              
              <div class="detail-row">
                <span class="detail-label">Date & Time:</span>
                <span class="detail-value">${eventDate}</span>
              </div>
              
              <div class="detail-row">
                <span class="detail-label">Location:</span>
                <span class="detail-value">${event.location}</span>
              </div>
              
              <div class="detail-row">
                <span class="detail-label">Booking ID:</span>
                <span class="detail-value">#${booking.id}</span>
              </div>
              
              <div class="detail-row">
                <span class="detail-label">Number of Tickets:</span>
                <span class="detail-value">${booking.ticketQuantity}</span>
              </div>
              
              <div class="detail-row">
                <span class="detail-label">Price per Ticket:</span>
                <span class="detail-value">₹${event.ticketPrice}</span>
              </div>
              
              <div class="total-amount">
                Total Amount: ₹${booking.totalAmount}
              </div>
            </div>
            
            <div class="qr-placeholder">
              <h4>🎫 Your Digital Ticket</h4>
              <p>Booking Reference: <strong>#${booking.id}</strong></p>
              <p>Please present this email or the booking ID at the venue entrance.</p>
            </div>
            
            <h3 style="color: #667eea;">📋 Important Instructions:</h3>
            <ul>
              <li>Please arrive at the venue at least 30 minutes before the event starts</li>
              <li>Carry a valid photo ID for verification</li>
              <li>Keep this confirmation email handy for entry</li>
              <li>Contact us if you need to make any changes to your booking</li>
            </ul>
            
            <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
            
            <p>We're excited to see you at the event!</p>
            
            <p><strong>Best regards,</strong><br>
            The EventBooking Team</p>
          </div>
          
          <div class="footer">
            <p>This is an automated email. Please do not reply to this message.</p>
            <p>© 2025 EventBooking. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  async sendBookingCancellation(
    userEmail: string,
    userName: string,
    booking: any,
    event: any
  ): Promise<boolean> {
    try {
      const mailOptions = {
        from: `"EventBooking" <${this.configService.get('SMTP_USER')}>`,
        to: userEmail,
        subject: `Booking Cancelled - ${event.title}`,
        html: this.getBookingCancellationTemplate(userName, booking, event),
      };

      const result = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Cancellation email sent successfully to ${userEmail}: ${result.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send cancellation email to ${userEmail}:`, error);
      return false;
    }
  }

  private getBookingCancellationTemplate(userName: string, booking: any, event: any): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc3545; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>❌ Booking Cancelled</h1>
            <p>Your booking has been successfully cancelled</p>
          </div>
          
          <div class="content">
            <h2>Hello ${userName},</h2>
            <p>Your booking for <strong>${event.title}</strong> has been cancelled as requested.</p>
            
            <div class="booking-details">
              <p><strong>Booking ID:</strong> #${booking.id}</p>
              <p><strong>Event:</strong> ${event.title}</p>
              <p><strong>Amount:</strong> ₹${booking.totalAmount}</p>
              <p><strong>Cancellation Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
            </div>
            
            <p>If applicable, any refund will be processed within 5-7 business days.</p>
            
            <p>Thank you for using EventBooking!</p>
          </div>
          
          <div class="footer">
            <p>© 2025 EventBooking. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}