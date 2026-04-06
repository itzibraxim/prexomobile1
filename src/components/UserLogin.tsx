import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ShieldCheck, ArrowLeft } from "lucide-react";

interface UserLoginProps {
  onLogin: (user: any) => void;
  type: 'customer' | 'dealer';
  isRoot?: boolean;
}

const UserLogin = ({ onLogin, type, isRoot = false }: UserLoginProps) => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (res.ok) {
        if (type === 'dealer' && data.user.role !== 'dealer' && data.user.role !== 'admin') {
          setError("This account is not authorized for dealer access.");
          return;
        }
        if (type === 'customer' && data.user.role === 'dealer') {
          setError("Dealers should use the Dealer Portal.");
          return;
        }
        onLogin(data.user);
        navigate(type === 'dealer' ? "/dealer/shop" : "/customer/shop");
      } else {
        setError(data.error || "Login failed");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    }
  };

  const themeColor = type === 'dealer' ? 'amber-400' : 'blue-400';
  const themeBg = type === 'dealer' ? 'gold-bg' : 'bg-blue-500';

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative">
      <Link 
        to="/management" 
        className="absolute top-6 right-6 w-10 h-10 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full flex items-center justify-center text-slate-500 hover:text-white transition-all group"
        title="Admin Login"
      >
        <ShieldCheck size={20} />
        <span className="absolute right-12 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none uppercase tracking-widest border border-white/10">
          Admin Access
        </span>
      </Link>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`w-full max-w-md p-8 glass rounded-3xl border-${themeColor}/20`}>
        {isRoot ? (
          <div className="text-center mb-10">
            <h1 className="font-luxury text-4xl font-bold gold-gradient tracking-[0.2em] mb-2">A-ONE CELL</h1>
            <p className="text-slate-500 text-[10px] uppercase tracking-[0.4em]">Premium Mobile Solutions</p>
          </div>
        ) : (
          <Link to="/" className={`flex items-center text-slate-500 hover:text-${themeColor} mb-8 transition-colors`}>
            <ArrowLeft size={16} className="mr-2" /> Back to Home
          </Link>
        )}
        <h2 className={`text-3xl font-luxury font-bold text-${themeColor} mb-6 capitalize`}>{type} Login</h2>
        {error && <p className="text-red-400 text-sm mb-4 bg-red-400/10 p-3 rounded-lg border border-red-400/20">{error}</p>}
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-slate-400 text-sm mb-2">{type === 'dealer' ? 'Shop Name' : 'Email / Mobile'}</label>
            <input 
              type="text" 
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className={`w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-${themeColor} outline-none transition-all`}
              placeholder={`Enter ${type === 'dealer' ? 'shop name' : 'identifier'}...`}
              required
            />
          </div>
          <div>
            <label className="block text-slate-400 text-sm mb-2">{type === 'dealer' ? 'Mobile Number' : 'Password'}</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-${themeColor} outline-none transition-all`}
              placeholder={`Enter ${type === 'dealer' ? 'mobile' : 'password'}...`}
              required
            />
          </div>
          <button className={`w-full ${themeBg} ${type === 'dealer' ? 'text-slate-950' : 'text-white'} font-bold py-4 rounded-xl hover:opacity-90 transition-all shadow-xl`}>
            LOGIN
          </button>
        </form>
        <div className="mt-8 pt-6 border-t border-white/5 flex flex-col items-center space-y-4">
          <Link 
            to={type === 'customer' ? "/dealer/login" : "/customer/login"} 
            className={`text-xs font-bold uppercase tracking-widest text-${themeColor} hover:opacity-80 transition-opacity`}
          >
            {type === 'customer' ? "Switch to Dealer Login" : "Switch to Customer Login"}
          </Link>
          {type === 'customer' && (
            <p className="text-slate-500 text-xs">
              Don't have an account? <Link to="/register" className="text-blue-400 hover:underline">Sign up here</Link>
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default UserLogin;
