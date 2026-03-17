from fastapi import FastAPI, Form
from fastapi.responses import HTMLResponse
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from dotenv import load_dotenv
load_dotenv()
app = FastAPI()

# --- Hostinger Email Config ---
SMTP_HOST = "smtp.hostinger.com"
SMTP_PORT = 465
YOUR_EMAIL = "admin@brainhalf.com"
YOUR_PASSWORD = os.environ.get("EMAIL_PASSWORD", "your_email_password")
RECEIVER_EMAIL = "whyai4@gmail.com"


def send_email(name: str, email: str, message: str):
    msg = MIMEMultipart()
    msg["From"] = "admin@brainhalf.com"
    msg["To"] = "whyai4@gmail.com"
    msg["Subject"] = f"New Contact Message from {name}"

    body = f"Name: {name}\nEmail: {email}\n\nMessage:\n{message}"
    msg.attach(MIMEText(body, "plain"))

    with smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT) as server:
        server.login(YOUR_EMAIL, YOUR_PASSWORD)
        server.sendmail(YOUR_EMAIL, RECEIVER_EMAIL, msg.as_string())


@app.get("/", response_class=HTMLResponse)
async def contact_form():
    return """
    <!DOCTYPE html>
    <html>
    <body>
        <h2>Contact Us</h2>
        <form action="/send" method="post">
            <input type="text"  name="name"    placeholder="Your Name"    required><br><br>
            <input type="email" name="email"   placeholder="Your Email"   required><br><br>
            <textarea           name="message" placeholder="Your Message" required></textarea><br><br>
            <button type="submit">Send Message</button>
        </form>
    </body>
    </html>
    """


@app.post("/send", response_class=HTMLResponse)
async def send_message(
    name: str = Form(...),
    email: str = Form(...),
    message: str = Form(...)
):
    try:
        send_email(name, email, message)
        return "<h3>✅ Message sent successfully! <a href='/'>Go back</a></h3>"
    except Exception as e:
        return f"<h3>❌ Error: {str(e)} <a href='/'>Go back</a></h3>"