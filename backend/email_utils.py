import os
import smtplib
import asyncio
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pydantic import EmailStr
from dotenv import load_dotenv

load_dotenv()

# --- SMTP Server Config ---
SMTP_HOST = os.getenv("MAIL_SERVER", "smtp.hostinger.com")
SMTP_PORT = int(os.getenv("MAIL_PORT", 465))
ADMIN_EMAIL = os.getenv("MAIL_USERNAME", "admin@brainhalf.com")
ADMIN_PASSWORD = os.getenv("MAIL_PASSWORD", "")
SUPPORT_EMAIL = os.getenv("MAIL_SUPPORT", "support@brainhalf.com")

def _send_sync_email(target_email: str, subject: str, content: str, is_html: bool = False, reply_to: str = None):
    msg = MIMEMultipart()
    msg["From"] = f"Brain Half <{ADMIN_EMAIL}>"
    msg["To"] = target_email
    msg["Subject"] = subject
    if reply_to:
        msg["Reply-To"] = reply_to

    subtype = "html" if is_html else "plain"
    msg.attach(MIMEText(content, subtype))

    # Using SMTP_SSL for port 465 as preferred by Hostinger
    with smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT) as server:
        server.login(ADMIN_EMAIL, ADMIN_PASSWORD)
        server.sendmail(ADMIN_EMAIL, target_email, msg.as_string())

async def send_contact_email(name: str, email: str, subject: str, message_body: str):
    """
    Sends the contact form message TO the Admin/Support team.
    """
    full_subject = f"New Contact: {subject} (from {name})"
    
    # Send message to the Support Email, with Reply-To set to the user's email
    await asyncio.to_thread(
        _send_sync_email, 
        SUPPORT_EMAIL, 
        full_subject, 
        message_body, 
        is_html=False, 
        reply_to=email
    )

async def send_password_reset_email(email: EmailStr, token: str):
    """
    Sends the password reset link TO the User.
    """
    frontend_url = os.getenv("VITE_API_URL", "https://brainhalf.com")
    reset_link = f"{frontend_url}/reset-password?token={token}"
    
    subject = "Brain Half - Password Reset Request"
    html = f"""
    <html>
    <body style="font-family: sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #10b981;">Brain Half</h2>
            <p>Hello,</p>
            <p>You requested a password reset for your Brain Half account.</p>
            <p>Please click the button below to set a new password:</p>
            <div style="margin: 30px 0;">
                <a href="{reset_link}" style="background-color: #10b981; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">Reset Password</a>
            </div>
            <p style="font-size: 12px; color: #64748b;">If the button doesn't work, copy and paste this link: {reset_link}</p>
            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="font-size: 12px; color: #64748b;">If you did not request this, please ignore this email.</p>
        </div>
    </body>
    </html>
    """
    
    await asyncio.to_thread(_send_sync_email, email, subject, html, is_html=True)
