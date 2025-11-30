import nodemailer from 'nodemailer'
import { getTenantBySlug } from '@/lib/tenant'

/**
 * Send email using store's Gmail credentials
 */
export async function sendEmail(
  storeSlug: string,
  to: string,
  subject: string,
  html: string,
  text?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('[Email] Starting email send process:', { storeSlug, to, subject })
    
    // Get tenant/store info
    const tenant = await getTenantBySlug(storeSlug)
    if (!tenant) {
      console.error('[Email] Store not found:', storeSlug)
      return { success: false, error: 'Store not found' }
    }

    // Check if email credentials are configured
    if (!tenant.storeEmail || !tenant.storeEmailAppPassword) {
      console.error('[Email] Email not configured for store:', {
        storeSlug,
        hasEmail: !!tenant.storeEmail,
        hasPassword: !!tenant.storeEmailAppPassword
      })
      return { success: false, error: 'Email not configured for this store' }
    }

    console.log('[Email] Email credentials found, creating transporter...')

    // Create transporter with better error handling
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: tenant.storeEmail,
        pass: tenant.storeEmailAppPassword,
      },
      // Add timeout and connection options
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 10000,
    })

    // Verify connection before sending
    try {
      await transporter.verify()
      console.log('[Email] SMTP connection verified successfully')
    } catch (verifyError: any) {
      console.error('[Email] SMTP verification failed:', verifyError)
      return { 
        success: false, 
        error: `SMTP connection failed: ${verifyError.message || 'Unknown error'}` 
      }
    }

    // Send email
    const mailOptions = {
      from: `"${tenant.businessName || tenant.storeName}" <${tenant.storeEmail}>`,
      to,
      subject,
      text: text || html.replace(/<[^>]*>/g, ''), // Plain text version
      html,
    }
    
    console.log('[Email] Sending email:', {
      from: mailOptions.from,
      to: mailOptions.to,
      subject: mailOptions.subject,
      storeSlug
    })
    
    const info = await transporter.sendMail(mailOptions)
    
    console.log('[Email] Email sent successfully:', {
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
      response: info.response
    })

    if (info.rejected && info.rejected.length > 0) {
      console.error('[Email] Some recipients were rejected:', info.rejected)
      return { 
        success: false, 
        error: `Email rejected for: ${info.rejected.join(', ')}` 
      }
    }

    return { success: true }
  } catch (error: any) {
    console.error('[Email] Error sending email:', {
      error: error.message,
      code: error.code,
      command: error.command,
      response: error.response,
      responseCode: error.responseCode,
      stack: error.stack
    })
    return { 
      success: false, 
      error: error.message || 'Failed to send email' 
    }
  }
}

