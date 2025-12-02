import smtplib
from email.mime.text import MIMEText
import time
import threading
from config import (
    MAILTRAP_HOST,
    MAILTRAP_PORT,
    MAILTRAP_USERNAME,
    MAILTRAP_PASSWORD
)

# Global connection manager with lock
_smtp_lock = threading.Lock()
_last_connection_time = 0
_min_connection_interval = 2  # Minimum seconds between connections

def get_smtp_connection():
    """Get or create SMTP connection with rate limiting"""
    global _last_connection_time
    
    with _smtp_lock:
        # Rate limiting: ensure minimum time between connections
        current_time = time.time()
        elapsed = current_time - _last_connection_time
        if elapsed < _min_connection_interval:
            time.sleep(_min_connection_interval - elapsed)
        
        try:
            server = smtplib.SMTP(MAILTRAP_HOST, MAILTRAP_PORT, timeout=10)
            server.starttls()
            server.login(MAILTRAP_USERNAME, MAILTRAP_PASSWORD)
            _last_connection_time = time.time()
            return server
        except Exception as e:
            print(f"Failed to create SMTP connection: {e}")
            raise

def send_emails_batch(email_list, max_retries=2):
    """
    Sends multiple emails using a single SMTP connection to Mailtrap.
    email_list: List[Dict] with keys: 'to', 'subject', 'html'
    Returns a list of results for each email.
    """
    results = []
    server = None
    
    for attempt in range(max_retries + 1):
        try:
            # Get a fresh connection for each attempt
            server = get_smtp_connection()
            
            for email_data in email_list:
                try:
                    msg = MIMEText(email_data["html"], "html")
                    msg["Subject"] = email_data["subject"]
                    msg["From"] = "no-reply@class-records.test"
                    msg["To"] = email_data["to"]

                    server.sendmail(msg["From"], [email_data["to"]], msg.as_string())
                    results.append({
                        "to": email_data["to"],
                        "success": True,
                        "message": "Sent to Mailtrap inbox (sandbox mode)"
                    })
                    
                    # Small delay between emails in the same batch
                    time.sleep(0.15)
                    
                except Exception as e:
                    results.append({
                        "to": email_data["to"],
                        "success": False,
                        "error": str(e)
                    })
            
            # If we get here, all emails were processed
            break
            
        except Exception as e:
            # Connection or login failed
            if attempt < max_retries:
                print(f"Attempt {attempt + 1} failed: {e}. Retrying...")
                time.sleep(1)  # Wait before retry
                continue
            else:
                # All retries failed, mark all emails as failed
                print(f"All {max_retries + 1} attempts failed: {e}")
                for email_data in email_list:
                    results.append({
                        "to": email_data["to"],
                        "success": False,
                        "error": f"Failed to connect to SMTP server after {max_retries + 1} attempts: {str(e)}"
                    })
    
    # Clean up
    if server:
        try:
            server.quit()
        except:
            pass
    
    return results

# Alternative: Simple single email function with rate limiting
def send_email_single(to, subject, html, max_retries=2):
    """Send a single email with proper rate limiting and retry logic"""
    return send_emails_batch([{
        "to": to,
        "subject": subject,
        "html": html
    }], max_retries=max_retries)