import { useEffect } from "react";
import "../app.css";
import IITLogo from "../assets/IITLogo.png";
import BackgroundForLogin from "../assets/Background-Login.png";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginCard() {
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    /* global google */
    const initializeGoogleSignIn = () => {
      google.accounts.id.initialize({
        client_id:
          "214639366781-i9ts53g8h2ka3oiit5qjpc2iuljq0tg1.apps.googleusercontent.com", // ✅ Safe to expose (frontend)
        callback: handleCredentialResponse,
      });

      google.accounts.id.renderButton(
        document.getElementById("googleSignInDiv"),
        {
          theme: "outline",
          size: "large",
          text: "continue_with", // shows "Continue with Google"
          shape: "pill",
        }
      );
    };

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogleSignIn;
    document.body.appendChild(script);
  }, []);

  // Handle Google login response
  const handleCredentialResponse = async (response) => {
    try {
      const res = await fetch("http://127.0.0.1:5000/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: response.credential }),
      });

      const data = await res.json();
      if (data.user) {
        login(data.user); // ← Store globally
      }

      console.log(data);

      if (res.ok) {
        console.log("✅ Login successful:", data);
        localStorage.setItem("user", JSON.stringify(data.user)); // optional
        navigate("/dashboard");
      } else {
        alert(data.error || "Login failed. Only MSU-IIT accounts are allowed.");
      }
    } catch (error) {
      console.error("❌ Error during login:", error);
      alert("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="login-page-body">
      <div className="login-container">
        <div className="login-card">
          <div className="login-left">
            <div className="app-name">
              MY.IIT CLASS RECORD SYSTEM
            </div>
            <div className="welcome-header">
              <div className="logo-placeholder">
                <img src={IITLogo} alt="IIT Logo" />
              </div>
              <div className="welcome-text">
                <h1 className="welcome-title">Welcome!</h1>
                <p className="welcome-subtitle">
                  Sign in using your MSU-IIT account
                </p>
              </div>
            </div>

            {/* 🔐 Google Sign-In Button renders here */}
            <div id="googleSignInDiv" className="mt-4"></div>
          </div>

          <div className="login-right">
            <div className="image-placeholder">
              <img src={BackgroundForLogin} alt="Background-for-login" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
