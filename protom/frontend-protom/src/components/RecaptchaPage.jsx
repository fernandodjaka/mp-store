import React, { useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const RecaptchaPage = () => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

  const handleChange = (value) => {
    setToken(value);
    setError("");
  };

  const handleSubmit = async () => {
    if (!token) {
      setError("Silakan centang kotak 'Saya bukan robot' terlebih dahulu.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/verify-recaptcha", { token });

      if (res.data.success) {
        navigate("/login");
      } else {
        setError("Verifikasi gagal, silakan coba lagi.");
      }
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan saat verifikasi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      textAlign: "center",
      marginTop: "100px",
      backgroundColor: "#f9f9f9",
      padding: "40px",
      borderRadius: "12px",
      width: "400px",
      margin: "100px auto",
      boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
    }}>
      <h2>Verifikasi CAPTCHA</h2>
      <p>Silakan centang kotak di bawah ini untuk melanjutkan ke halaman login.</p>

      <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
        <ReCAPTCHA
          sitekey={siteKey}
          onChange={handleChange}
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        style={{
          backgroundColor: "#007bff",
          color: "white",
          padding: "10px 20px",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          width: "100%",
        }}
      >
        {loading ? "Memverifikasi..." : "Lanjut ke Login"}
      </button>

      {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}
    </div>
  );
};

export default RecaptchaPage;
