import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";

const UserRegister = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password, name, role: "customer" }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => navigate("/customer/login"), 2000);
      } else {
        setError(data.error || "Registration failed");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md p-8 glass rounded-3xl border-amber-400/20">
        <Link to="/" className="flex items-center text-slate-500 hover:text-amber-400 mb-8 transition-colors">
          <ArrowLeft size={16} className="mr-2" /> Back to Home
        </Link>
        <h2 className="text-3xl font-luxury font-bold gold-gradient mb-6">Create Account</h2>
        {error && <p className="text-red-400 text-sm mb-4 bg-red-400/10 p-3 rounded-lg border border-red-400/20">{error}</p>}
        {success && <p className="text-emerald-400 text-sm mb-4 bg-emerald-400/10 p-3 rounded-lg border border-emerald-400/20">Account created successfully! Redirecting to login...</p>}
        <form onSubmit={handleRegister} className="space-y-6">
          <div>
            <label className="block text-slate-400 text-sm mb-2">Full Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-amber-400 outline-none transition-all"
              placeholder="Enter your name..."
              required
            />
          </div>
          <div>
            <label className="block text-slate-400 text-sm mb-2">Email or Mobile Number</label>
            <input 
              type="text" 
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-amber-400 outline-none transition-all"
              placeholder="Enter email or mobile..."
              required
            />
          </div>
          <div>
            <label className="block text-slate-400 text-sm mb-2">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-amber-400 outline-none transition-all"
              placeholder="Create a password..."
              required
            />
          </div>
          <button className="w-full gold-bg text-slate-950 font-bold py-4 rounded-xl hover:opacity-90 transition-opacity">
            REGISTER
          </button>
        </form>
        <p className="mt-6 text-center text-slate-500 text-sm">
          Already have an account? <Link to="/customer/login" className="text-amber-400 hover:underline">Login here</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default UserRegister;
