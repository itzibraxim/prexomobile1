import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ShieldCheck, MessageCircle, Instagram, Facebook, ChevronRight } from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-950 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />

      <div className="absolute top-6 left-6 z-50">
        <Link to="/management" className="flex items-center space-x-2 px-4 py-2 rounded-xl border border-white/5 text-slate-600 hover:text-white hover:border-white/20 transition-all text-[10px] font-bold uppercase tracking-widest">
          <ShieldCheck size={14} />
          <span>Admin Access</span>
        </Link>
      </div>

      <div className="absolute top-6 right-6 flex items-center space-x-6 z-50">
        <div className="flex items-center space-x-4 pr-6 border-r border-white/10">
          <a href="#" className="text-slate-500 hover:text-green-500 transition-colors" title="WhatsApp">
            <MessageCircle size={18} />
          </a>
          <a href="#" className="text-slate-500 hover:text-pink-500 transition-colors" title="Instagram">
            <Instagram size={18} />
          </a>
          <a href="#" className="text-slate-500 hover:text-blue-600 transition-colors" title="Facebook">
            <Facebook size={18} />
          </a>
        </div>
        <div className="flex space-x-4">
          <Link to="/customer/login" className="px-6 py-2 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:border-white/30 transition-all text-sm font-bold">
            LOGIN
          </Link>
          <Link to="/register" className="px-6 py-2 rounded-xl gold-bg text-slate-950 hover:opacity-90 transition-all text-sm font-bold">
            SIGN UP
          </Link>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="text-center mb-16"
      >
        <h1 className="font-luxury text-5xl md:text-7xl font-bold gold-gradient tracking-[0.3em] mb-4">
          A-ONE CELL
        </h1>
        <p className="text-slate-500 uppercase tracking-[0.5em] text-xs md:text-sm">
          Prexo Mobile Solutions | Est. 2017
        </p>
      </motion.div>

      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8">
        <motion.div
          onClick={() => navigate("/dealer/login")}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          whileHover={{ y: -8 }}
          className="flex flex-col items-center justify-center p-12 glass rounded-[3rem] border-amber-400/10 group hover:border-amber-400/40 transition-all cursor-pointer relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <ChevronRight className="text-amber-400" />
          </div>
          <div className="w-24 h-24 gold-bg rounded-3xl flex items-center justify-center text-slate-950 mb-8 shadow-xl shadow-amber-500/20 group-hover:rotate-6 transition-transform">
            <ShieldCheck size={48} />
          </div>
          <h2 className="text-3xl font-luxury font-bold gold-gradient mb-3 tracking-widest">DEALER</h2>
          <p className="text-slate-400 text-center text-sm leading-relaxed max-w-[250px]">Wholesale pricing and bulk inventory management for registered dealers.</p>
          <div className="mt-10 px-10 py-4 border border-amber-400/30 text-amber-400 font-black rounded-2xl group-hover:bg-amber-400 group-hover:text-slate-950 transition-all">DEALER LOGIN</div>
        </motion.div>

        <motion.div
          onClick={() => navigate("/customer/login")}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          whileHover={{ y: -8 }}
          className="flex flex-col items-center justify-center p-12 glass rounded-[3rem] border-blue-500/10 group hover:border-blue-500/40 transition-all cursor-pointer relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <ChevronRight className="text-blue-400" />
          </div>
          <div className="w-24 h-24 bg-blue-500 rounded-3xl flex items-center justify-center text-white mb-8 shadow-xl shadow-blue-500/20 group-hover:-rotate-6 transition-transform">
            <Instagram size={48} />
          </div>
          <h2 className="text-3xl font-luxury font-bold text-blue-400 mb-3 tracking-widest">CUSTOMER</h2>
          <p className="text-slate-400 text-center text-sm leading-relaxed max-w-[250px]">Browse our latest collection of premium mobile devices and accessories.</p>
          <div className="mt-10 px-10 py-4 border border-blue-500/30 text-blue-400 font-black rounded-2xl group-hover:bg-blue-500 group-hover:text-white transition-all">SHOP NOW</div>
        </motion.div>
      </div>
    </div>
  );
};

export default LandingPage;
