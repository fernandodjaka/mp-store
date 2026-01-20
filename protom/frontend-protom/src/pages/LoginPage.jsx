import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setIsSubmitting(true);

        try {
            const user = await login(email, password);

            // ✅ REDIRECT FINAL (ADMIN & STAFF SATU DASHBOARD)
            if (user.role === "owner") {
                navigate("/owner-dashboard", { replace: true });
            } else {
                // admin & staff
                navigate("/dashboard", { replace: true });
            }

        } catch (err) {
            console.error("Login error:", err);
            setError(
                err.response?.data?.message ||
                "Email atau password salah"
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 px-4">
            <div className="w-full max-w-md bg-white/10 backdrop-blur-lg shadow-2xl rounded-3xl p-8 border border-white/20">

                <h2 className="text-4xl font-extrabold text-center text-white">
                    Login
                </h2>
                <p className="text-center text-indigo-200 mt-2">
                    Silakan masuk untuk melanjutkan
                </p>

                {error && (
                    <p className="mt-4 text-center text-red-300 font-semibold">
                        {error}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    <div>
                        <label className="text-white text-sm font-medium">
                            Email
                        </label>
                        <input
                            type="email"
                            className="mt-1 w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 border border-white/30 focus:ring-2 focus:ring-indigo-300 focus:outline-none"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className="text-white text-sm font-medium">
                            Password
                        </label>
                        <input
                            type="password"
                            className="mt-1 w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 border border-white/30 focus:ring-2 focus:ring-indigo-300 focus:outline-none"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`w-full py-3 rounded-xl text-white font-semibold text-lg transition
                            ${
                                isSubmitting
                                    ? "bg-indigo-400 cursor-not-allowed"
                                    : "bg-indigo-500 hover:bg-indigo-600"
                            }`}
                    >
                        {isSubmitting ? "Memproses..." : "Masuk"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;
