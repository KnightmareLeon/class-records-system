import resend
from flask import current_app
from typing import List, Dict, Any, Optional, Union
from config import RESEND_API_KEY, RESEND_FROM_EMAIL
import logging

logger = logging.getLogger(__name__)

class EmailError(Exception):
    pass


class EmailService:
    def __init__(self, app=None):
        # Initialize with default values first
        self.default_from_email = RESEND_FROM_EMAIL
        self.resend_api_key = RESEND_API_KEY
        
        # Set the API key immediately
        resend.api_key = RESEND_API_KEY
        
        if app:
            self.init_app(app)

    def init_app(self, app):
        """Optional: Override defaults from Flask app config"""
        if RESEND_FROM_EMAIL:
            self.default_from_email = RESEND_FROM_EMAIL

        
        # Re-set API key from app config if provided
        api_key = RESEND_API_KEY
        resend.api_key = api_key
        
        if not resend.api_key:
            logger.warning("RESEND_API_KEY not configured.")

    def _get_default_from_email(self) -> str:
        """Get default from email - works even without app"""
        return self.default_from_email

    def send_email(
        self,
        to: Union[str, List[str]],
        subject: str,
        html_content: Optional[str] = None,
        text_content: Optional[str] = None,
        from_email: Optional[str] = None,
        reply_to: Optional[str] = None,
        cc: Optional[List[str]] = None,
        bcc: Optional[List[str]] = None,
        tags: Optional[List[Dict[str, str]]] = None,
        attachments: Optional[List[Dict]] = None,
        headers: Optional[Dict[str, str]] = None,
        **kwargs
    ) -> Dict[str, Any]:

        if not resend.api_key:
            raise EmailError("Resend API key is not configured.")

        if isinstance(to, str):
            to = [to]

        params = {
            "from": self._get_default_from_email(),
            "to": to,
            "subject": subject,
            **kwargs
        }

        if html_content: params["html"] = html_content
        if text_content: params["text"] = text_content
        if reply_to: params["reply_to"] = reply_to
        if cc: params["cc"] = cc
        if bcc: params["bcc"] = bcc
        if tags: params["tags"] = tags
        if attachments: params["attachments"] = attachments
        if headers: params["headers"] = headers

        if not html_content and not text_content:
            raise EmailError("Either html_content or text_content must be provided")

        try:
            resp = resend.Emails.send(params)
            logger.info(f"Email sent to {to}: {resp}")
            return resp
        except Exception as e:
            logger.error(f"Failed to send email to {to}: {e}")
            raise EmailError(f"Failed to send email: {str(e)}")

    def send_emails_batch(
        self,
        emails_data: List[Dict[str, Any]],
        batch_limit: int = 50
    ):
        if len(emails_data) > batch_limit:
            raise EmailError(f"Batch exceeds limit of {batch_limit} emails.")
        
        prepared_emails = []
        for email in emails_data:
            to = email.get("to")
            if not to:
                raise EmailError("Each email must have a 'to' field with at least one recipient")
            if isinstance(to, str):
                to = [to]

            html = email.get("html")
            text = email.get("text")
            if not html and not text:
                raise EmailError("Each email must have either 'html' or 'text' content")

            prepared_email = {
                "from": email.get("from", self._get_default_from_email()),
                "to": to,
                "subject": email.get("subject", "No Subject"),
                "html": html,
                "text": text,
            }

            optional_fields = ["cc", "bcc", "reply_to", "tags", "attachments", "headers"]
            for field in optional_fields:
                if email.get(field):
                    prepared_email[field] = email[field]

            prepared_emails.append(prepared_email)

        try:
            resp = resend.Batch.send(prepared_emails)
            return {
                "total_sent": len(emails_data),
                "total_failed": 0,
                "response": resp
            }
        except Exception as e:
            logger.error(f"Batch send failed: {e}")
            return {
                "total_sent": 0,
                "total_failed": len(prepared_emails),
                "error": str(e)
            }