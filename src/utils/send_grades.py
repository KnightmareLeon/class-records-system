import smtplib
from email.mime.text import MIMEText
import time
from config import (
    MAILTRAP_HOST,
    MAILTRAP_PORT,
    MAILTRAP_USERNAME,
    MAILTRAP_PASSWORD
)

def send_emails_batch(email_list):
    """
    Sends multiple emails using a single SMTP connection to Mailtrap.
    email_list: List[Dict] with keys: 'to', 'subject', 'html'
    Returns a list of results for each email.
    """
    results = []

    try:
        with smtplib.SMTP(MAILTRAP_HOST, MAILTRAP_PORT) as server:
            server.login(MAILTRAP_USERNAME, MAILTRAP_PASSWORD)

            for email_data in email_list:
                msg = MIMEText(email_data["html"], "html")
                msg["Subject"] = email_data["subject"]
                msg["From"] = "no-reply@class-records.test"
                msg["To"] = email_data["to"]

                try:
                    server.sendmail(msg["From"], [email_data["to"]], msg.as_string())
                    results.append({
                        "to": email_data["to"],
                        "success": True,
                        "message": "Sent to Mailtrap inbox (sandbox mode)"
                    })
                except Exception as e:
                    results.append({
                        "to": email_data["to"],
                        "success": False,
                        "error": str(e)
                    })

    except Exception as e:
        # If connection/login fails, mark all emails as failed
        for email_data in email_list:
            try:
                server.sendmail(msg["From"], [email_data["to"]], msg.as_string())
                results.append({"to": email_data["to"], "success": True})
            except Exception as e:
                results.append({"to": email_data["to"], "success": False, "error": str(e)})
            
            time.sleep(0.15)  # <--- small pause between emails



    return results