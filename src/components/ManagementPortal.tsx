import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShieldCheck, 
  LogOut, 
  Package, 
  TrendingUp, 
  Users, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Truck, 
  Phone,
  ArrowLeft,
  X
} from "lucide-react";
import { StockItem, Order, Dealer } from "../types";

interface ManagementPortalProps {
  stock: StockItem[];
  setStock: React.Dispatch<React.SetStateAction<StockItem[]>>;
  orders: Order[];
  dealers: Dealer[];
  setDealers: React.Dispatch<React.SetStateAction<Dealer[]>>;
  currentUser: any;
  setCurrentUser: React.Dispatch<React.SetStateAction<any>>;
}

const ManagementPortal = ({ stock, setStock, orders, dealers, setDealers, currentUser, setCurrentUser }: ManagementPortalProps) => {
  const [isLoggedIn, setIsLoggedIn] = useState(currentUser?.role === 'dealer' || currentUser?.role === 'admin');
  const [activeTab, setActiveTab] = useState<'inventory' | 'orders' | 'dealers'>('inventory');
  const [password, setPassword] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDealerModalOpen, setIsDealerModalOpen] = useState(false);
  const [newDealer, setNewDealer] = useState<Partial<Dealer>>({
    shopName: "",
    mobileNumber: ""
  });
  const [newItem, setNewItem] = useState<Partial<StockItem>>({
    brand: "",
    model: "",
    condition: "New",
    price: 0,
    wholesalePrice: 0,
    quantity: 0,
    specs: "",
    image: ""
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "admin123") setIsLoggedIn(true);
    else alert("Invalid Credentials");
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        setNewItem({ ...newItem, image: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddStock = async (e: React.FormEvent) => {
    e.preventDefault();
    const itemToAdd: StockItem = {
      ...newItem as StockItem,
      id: Date.now().toString(),
      status: 'Available',
      image: newItem.image || `https://picsum.photos/seed/${Date.now()}/400/400`
    };
    
    try {
      const res = await fetch('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemToAdd)
      });
      const data = await res.json();
      if (res.ok) {
        setStock([itemToAdd, ...stock]);
        setIsModalOpen(false);
        setNewItem({ brand: "", model: "", condition: "New", price: 0, wholesalePrice: 0, quantity: 0, specs: "", image: "" });
        setImagePreview(null);
      } else {
        alert("Error adding stock: " + (data.error || "Unknown error"));
      }
    } catch (error) {
      console.error("Error adding stock:", error);
      alert("Failed to connect to server. Please try again.");
    }
  };

  const handleAddDealer = async (e: React.FormEvent) => {
    e.preventDefault();
    const dealerToAdd: Dealer = {
      id: Date.now().toString(),
      shopName: newDealer.shopName || "",
      mobileNumber: newDealer.mobileNumber || "",
      joinedDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    };
    
    try {
      const res = await fetch('/api/dealers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dealerToAdd)
      });
      if (res.ok) {
        setDealers([dealerToAdd, ...dealers]);
        setIsDealerModalOpen(false);
        setNewDealer({ shopName: "", mobileNumber: "" });
      }
    } catch (error) {
      console.error("Error adding dealer:", error);
    }
  };

  const deleteDealer = async (id: string) => {
    if(confirm("Are you sure you want to remove this dealer?")) {
      try {
        const res = await fetch(`/api/dealers/${id}`, { method: 'DELETE' });
        if (res.ok) {
          setDealers(dealers.filter(d => d.id !== id));
        }
      } catch (error) {
        console.error("Error deleting dealer:", error);
      }
    }
  };

  const deleteItem = async (id: string) => {
    try {
      const res = await fetch(`/api/stock/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setStock(stock.filter(item => item.id !== id));
      }
    } catch (error) {
      console.error("Error deleting stock:", error);
    }
  };

  if (currentUser && currentUser.role !== 'dealer' && currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mb-6">
          <ShieldCheck size={40} />
        </div>
        <h2 className="text-3xl font-luxury font-bold text-white mb-4">Access Denied</h2>
        <p className="text-slate-400 max-w-md mb-8">This portal is reserved for authorized dealers and administrators only.</p>
        <Link to="/" className="px-8 py-4 gold-bg text-slate-950 font-bold rounded-2xl hover:opacity-90 transition-all">
          RETURN TO HOME
        </Link>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md p-8 glass rounded-3xl border-amber-400/20">
          <Link to="/" className="flex items-center text-slate-500 hover:text-amber-400 mb-8 transition-colors">
            <ArrowLeft size={16} className="mr-2" /> Back to Home
          </Link>
          <h2 className="text-3xl font-luxury font-bold gold-gradient mb-6">Admin Access</h2>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-slate-400 text-sm mb-2">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-amber-400 outline-none transition-all"
                placeholder="Enter access key..."
              />
            </div>
            <button className="w-full gold-bg text-slate-950 font-bold py-4 rounded-xl hover:opacity-90 transition-opacity">
              AUTHENTICATE
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <nav className="border-b border-white/5 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 gold-bg rounded-lg flex items-center justify-center text-slate-950">
              <ShieldCheck size={24} />
            </div>
            <h1 className="font-luxury font-bold text-xl tracking-wider">ADMIN PANEL</h1>
          </div>
          <button onClick={() => {
            setIsLoggedIn(false);
            setCurrentUser(null);
          }} className="flex items-center text-slate-400 hover:text-red-400 transition-colors">
            <LogOut size={20} className="mr-2" /> Logout
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <div className="flex gap-4 mb-8">
          <button 
            onClick={() => setActiveTab('inventory')}
            className={`px-8 py-4 rounded-2xl font-bold transition-all ${activeTab === 'inventory' ? 'gold-bg text-slate-950' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
          >
            INVENTORY
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`px-8 py-4 rounded-2xl font-bold transition-all ${activeTab === 'orders' ? 'gold-bg text-slate-950' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
          >
            ORDERS & SALES
          </button>
          <button 
            onClick={() => setActiveTab('dealers')}
            className={`px-8 py-4 rounded-2xl font-bold transition-all ${activeTab === 'dealers' ? 'gold-bg text-slate-950' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
          >
            DEALERS
          </button>
        </div>

        {activeTab === 'inventory' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div className="glass p-6 rounded-2xl border-amber-400/10">
                <div className="flex items-center justify-between mb-4">
                  <Package className="text-amber-400" />
                  <span className="text-xs text-slate-500 uppercase">Total Items</span>
                </div>
                <p className="text-4xl font-bold">{stock.length}</p>
              </div>
              <div className="glass p-6 rounded-2xl border-blue-400/10">
                <div className="flex items-center justify-between mb-4">
                  <TrendingUp className="text-blue-400" />
                  <span className="text-xs text-slate-500 uppercase">Stock Value</span>
                </div>
                <p className="text-4xl font-bold">₹{stock.reduce((acc, item) => acc + (item.price * item.quantity), 0).toLocaleString()}</p>
              </div>
              <div className="glass p-6 rounded-2xl border-emerald-400/10">
                <div className="flex items-center justify-between mb-4">
                  <Users className="text-emerald-400" />
                  <span className="text-xs text-slate-500 uppercase">Active Dealers</span>
                </div>
                <p className="text-4xl font-bold">{dealers.length}</p>
              </div>
            </div>

            <div className="glass rounded-3xl overflow-hidden border-white/5">
              <div className="p-6 border-b border-white/5 flex justify-between items-center">
                <h3 className="text-xl font-bold">Inventory Management</h3>
                <div className="flex gap-4">
                  {stock.length > 0 && (
                    <button 
                      onClick={async () => {
                        if(confirm("Are you sure you want to clear ALL stock?")) {
                          try {
                            const res = await fetch('/api/stock', { method: 'DELETE' });
                            if (res.ok) setStock([]);
                          } catch (error) {
                            console.error("Error clearing stock:", error);
                          }
                        }
                      }}
                      className="px-4 py-2 rounded-lg font-bold flex items-center text-sm border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 size={18} className="mr-2" /> CLEAR ALL
                    </button>
                  )}
                  <button 
                    onClick={() => setIsModalOpen(true)}
                    className="gold-bg text-slate-950 px-4 py-2 rounded-lg font-bold flex items-center text-sm"
                  >
                    <Plus size={18} className="mr-2" /> ADD NEW STOCK
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-white/5 text-slate-400 text-xs uppercase tracking-widest">
                      <th className="px-6 py-4">Model</th>
                      <th className="px-6 py-4">Brand</th>
                      <th className="px-6 py-4">Condition</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Qty</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {stock.map(item => (
                      <tr key={item.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-medium">{item.model}</td>
                        <td className="px-6 py-4">{item.brand}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                            item.condition === 'New' ? 'bg-emerald-500/20 text-emerald-400' : 
                            item.condition === 'Pre-owned' ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'
                          }`}>
                            {item.condition}
                          </span>
                        </td>
                        <td className="px-6 py-4">₹{item.price.toLocaleString()}</td>
                        <td className="px-6 py-4">{item.quantity}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                            item.status === 'Available' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => deleteItem(item.id)}
                            className="text-slate-500 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : activeTab === 'orders' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass p-6 rounded-2xl border-emerald-400/10">
                <div className="flex items-center justify-between mb-4">
                  <CheckCircle2 className="text-emerald-400" />
                  <span className="text-xs text-slate-500 uppercase">Total Sales</span>
                </div>
                <p className="text-4xl font-bold">{orders.length}</p>
              </div>
              <div className="glass p-6 rounded-2xl border-blue-400/10">
                <div className="flex items-center justify-between mb-4">
                  <TrendingUp className="text-blue-400" />
                  <span className="text-xs text-slate-500 uppercase">Revenue</span>
                </div>
                <p className="text-4xl font-bold">₹{orders.reduce((acc, o) => acc + o.totalAmount, 0).toLocaleString()}</p>
              </div>
              <div className="glass p-6 rounded-2xl border-amber-400/10">
                <div className="flex items-center justify-between mb-4">
                  <Truck className="text-amber-400" />
                  <span className="text-xs text-slate-500 uppercase">Pending Deliveries</span>
                </div>
                <p className="text-4xl font-bold">{orders.length}</p>
              </div>
            </div>

            <div className="glass rounded-3xl overflow-hidden border-white/5">
              <div className="p-6 border-b border-white/5">
                <h3 className="text-xl font-bold">Recent Sales</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-white/5 text-slate-400 text-xs uppercase tracking-widest">
                      <th className="px-6 py-4">Tracking ID</th>
                      <th className="px-6 py-4">Items</th>
                      <th className="px-6 py-4">Amount</th>
                      <th className="px-6 py-4">Payment</th>
                      <th className="px-6 py-4">Delivery Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {orders.map(order => (
                      <tr key={order.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-mono text-blue-400">{order.trackingId}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            {order.items.map(i => (
                              <span key={i.id} className="text-sm">{i.model} (x{i.cartQuantity})</span>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-bold">₹{order.totalAmount.toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 rounded-md bg-white/5 text-[10px] font-bold uppercase">
                            {order.paymentMethod}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-400">{order.deliveryDate}</td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500">No sales recorded yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="glass rounded-3xl overflow-hidden border-white/5">
              <div className="p-6 border-b border-white/5 flex justify-between items-center">
                <h3 className="text-xl font-bold">Dealer Management</h3>
                <button 
                  onClick={() => setIsDealerModalOpen(true)}
                  className="gold-bg text-slate-950 px-4 py-2 rounded-lg font-bold flex items-center text-sm"
                >
                  <Plus size={18} className="mr-2" /> ADD NEW DEALER
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-white/5 text-slate-400 text-xs uppercase tracking-widest">
                      <th className="px-6 py-4">Shop Name</th>
                      <th className="px-6 py-4">Mobile Number</th>
                      <th className="px-6 py-4">Joined Date</th>
                      <th className="px-6 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {dealers.map(dealer => (
                      <tr key={dealer.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-bold text-amber-400">{dealer.shopName}</td>
                        <td className="px-6 py-4 flex items-center gap-2">
                          <Phone size={14} className="text-slate-500" />
                          {dealer.mobileNumber}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-400">{dealer.joinedDate}</td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => deleteDealer(dealer.id)}
                            className="text-slate-500 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {dealers.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-slate-500">No dealers registered yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Add Dealer Modal */}
        <AnimatePresence>
          {isDealerModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsDealerModalOpen(false)}
                className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-md glass rounded-[2.5rem] p-8 border-amber-400/20"
              >
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-3xl font-luxury font-bold gold-gradient">Add New Dealer</h3>
                  <button onClick={() => setIsDealerModalOpen(false)} className="text-slate-500 hover:text-white">
                    <X size={24} />
                  </button>
                </div>
                <form onSubmit={handleAddDealer} className="space-y-6">
                  <div>
                    <label className="block text-slate-400 text-xs uppercase tracking-widest mb-2">Shop Name</label>
                    <input 
                      required
                      type="text" 
                      value={newDealer.shopName}
                      onChange={(e) => setNewDealer({ ...newDealer, shopName: e.target.value })}
                      className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-amber-400 outline-none transition-all"
                      placeholder="e.g. Mobile World"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-xs uppercase tracking-widest mb-2">Mobile Number</label>
                    <input 
                      required
                      type="tel" 
                      value={newDealer.mobileNumber}
                      onChange={(e) => setNewDealer({ ...newDealer, mobileNumber: e.target.value })}
                      className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-amber-400 outline-none transition-all"
                      placeholder="e.g. +91 98765 43210"
                    />
                  </div>
                  <div className="flex gap-4 mt-8">
                    <button 
                      type="button"
                      onClick={() => setIsDealerModalOpen(false)}
                      className="flex-1 py-4 rounded-xl border border-white/10 font-bold hover:bg-white/5 transition-all"
                    >
                      CANCEL
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 gold-bg text-slate-950 font-bold py-4 rounded-xl hover:opacity-90 transition-opacity"
                    >
                      SAVE DEALER
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Add Stock Modal */}
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsModalOpen(false)}
                className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-2xl glass rounded-[2.5rem] p-8 border-amber-400/20 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-3xl font-luxury font-bold gold-gradient">Add New Stock</h3>
                  <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white">
                    <X size={24} />
                  </button>
                </div>
                <form onSubmit={handleAddStock} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-slate-400 text-xs uppercase tracking-widest mb-2">Brand</label>
                      <input 
                        required
                        type="text" 
                        value={newItem.brand}
                        onChange={(e) => setNewItem({ ...newItem, brand: e.target.value })}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-amber-400 outline-none transition-all"
                        placeholder="e.g. Apple"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 text-xs uppercase tracking-widest mb-2">Model</label>
                      <input 
                        required
                        type="text" 
                        value={newItem.model}
                        onChange={(e) => setNewItem({ ...newItem, model: e.target.value })}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-amber-400 outline-none transition-all"
                        placeholder="e.g. iPhone 15 Pro"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 text-xs uppercase tracking-widest mb-2">Condition</label>
                      <select 
                        value={newItem.condition}
                        onChange={(e) => setNewItem({ ...newItem, condition: e.target.value as any })}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-amber-400 outline-none transition-all appearance-none"
                      >
                        <option value="New">New</option>
                        <option value="Pre-owned">Pre-owned</option>
                        <option value="Refurbished">Refurbished</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-slate-400 text-xs uppercase tracking-widest mb-2">Retail Price (₹)</label>
                        <input 
                          required
                          type="number" 
                          value={newItem.price || ""}
                          onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-amber-400 outline-none transition-all"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 text-xs uppercase tracking-widest mb-2">Wholesale (₹)</label>
                        <input 
                          required
                          type="number" 
                          value={newItem.wholesalePrice || ""}
                          onChange={(e) => setNewItem({ ...newItem, wholesalePrice: Number(e.target.value) })}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-amber-400 outline-none transition-all"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 text-xs uppercase tracking-widest mb-2">Quantity</label>
                        <input 
                          required
                          type="number" 
                          value={newItem.quantity || ""}
                          onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-amber-400 outline-none transition-all"
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-slate-400 text-xs uppercase tracking-widest mb-2">Specifications</label>
                      <textarea 
                        required
                        value={newItem.specs}
                        onChange={(e) => setNewItem({ ...newItem, specs: e.target.value })}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-amber-400 outline-none transition-all h-24 resize-none"
                        placeholder="e.g. 256GB, Space Black..."
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-slate-400 text-xs uppercase tracking-widest mb-2">Media Upload</label>
                    <div className="flex items-center gap-6">
                      <div className="flex-1">
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/10 rounded-2xl cursor-pointer hover:border-amber-400/50 transition-all bg-slate-900/50">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Plus className="text-slate-500 mb-2" />
                            <p className="text-xs text-slate-500">Click to upload image</p>
                          </div>
                          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                        </label>
                      </div>
                      {imagePreview && (
                        <div className="w-32 h-32 rounded-2xl overflow-hidden border border-white/10 shrink-0">
                          <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="md:col-span-2 flex gap-4 mt-4">
                    <button 
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-4 rounded-xl border border-white/10 font-bold hover:bg-white/5 transition-all"
                    >
                      CANCEL
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 gold-bg text-slate-950 font-bold py-4 rounded-xl hover:opacity-90 transition-opacity"
                    >
                      SAVE STOCK
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default ManagementPortal;
