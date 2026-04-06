import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShieldCheck, 
  ShoppingBag, 
  Search, 
  Plus, 
  Trash2, 
  X, 
  CheckCircle2, 
  Truck, 
  Banknote, 
  QrCode, 
  CreditCard, 
  Smartphone, 
  MessageCircle, 
  Instagram, 
  Facebook, 
  LogOut,
  TrendingUp,
  Mail,
  MapPin,
  Phone
} from "lucide-react";
import { StockItem, CartItem, Order } from "../types";

interface ShowroomPortalProps {
  stock: StockItem[];
  setStock: React.Dispatch<React.SetStateAction<StockItem[]>>;
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  currentUser: any;
  setCurrentUser: React.Dispatch<React.SetStateAction<any>>;
  type: 'customer' | 'dealer';
}

const ShowroomPortal = ({ stock, setStock, cart, setCart, orders, setOrders, currentUser, setCurrentUser, type }: ShowroomPortalProps) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showContactModal, setShowContactModal] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'payment' | 'success'>('cart');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'UPI' | 'Bank' | 'Card'>('COD');
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [isWholesaleMode, setIsWholesaleMode] = useState(type === 'dealer');
  const [showNewArrivalsOnly, setShowNewArrivalsOnly] = useState(type === 'customer');

  const filteredStock = useMemo(() => {
    let result = stock.filter(item => {
      const matchesSearch = item.model.toLowerCase().includes(search.toLowerCase()) || 
                           item.brand.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === "All" || item.condition === filter;
      
      // Customer only sees New Arrivals
      const matchesType = type === 'customer' ? item.condition === 'New' : true;
      
      return matchesSearch && matchesFilter && matchesType;
    });

    return result;
  }, [search, filter, stock, type]);

  const addToCart = (item: StockItem) => {
    if (item.status === 'Sold' || item.quantity === 0) return;
    
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      if (existing.cartQuantity >= item.quantity) {
        alert("Cannot add more than available stock");
        return;
      }
      setCart(cart.map(c => c.id === item.id ? { ...c, cartQuantity: c.cartQuantity + 1 } : c));
    } else {
      setCart([...cart, { ...item, cartQuantity: 1 }]);
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(c => c.id !== id));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    const trackingId = "A1-" + Math.random().toString(36).substring(2, 9).toUpperCase();
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 5); // 5 days from now

    const newOrder: Order = {
      id: Date.now().toString(),
      items: [...cart],
      totalAmount: cartTotal,
      paymentMethod,
      trackingId,
      deliveryDate: deliveryDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
      timestamp: Date.now()
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      });

      if (res.ok) {
        // Update local stock: reduce quantity and mark as sold if quantity becomes 0
        const updatedStock = stock.map(s => {
          const cartItem = cart.find(c => c.id === s.id);
          if (cartItem) {
            const newQty = s.quantity - cartItem.cartQuantity;
            return {
              ...s,
              quantity: newQty,
              status: newQty === 0 ? 'Sold' : s.status
            } as StockItem;
          }
          return s;
        });

        setStock(updatedStock);
        setOrders([newOrder, ...orders]);
        setLastOrder(newOrder);
        setCart([]);
        setCheckoutStep('success');
      }
    } catch (error) {
      console.error("Error during checkout:", error);
    }
  };

  const cartTotal = cart.reduce((acc, item) => {
    const price = isWholesaleMode ? (item.wholesalePrice || Math.round(item.price * 0.85)) : item.price;
    return acc + (price * item.cartQuantity);
  }, 0);

  const themeColor = type === 'dealer' ? 'amber-400' : 'blue-400';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <nav className={`border-b border-${themeColor}/10 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-4">
            <div className={`w-10 h-10 ${type === 'dealer' ? 'gold-bg text-slate-950' : 'bg-blue-500 text-white'} rounded-lg flex items-center justify-center`}>
              {type === 'dealer' ? <ShieldCheck size={24} /> : <ShoppingBag size={24} />}
            </div>
            <h1 className={`font-luxury font-bold text-xl tracking-wider ${type === 'dealer' ? 'gold-gradient' : 'text-blue-400'}`}>
              {type === 'dealer' ? 'DEALER PORTAL' : 'CUSTOMER SHOP'}
            </h1>
          </Link>
          <div className="hidden md:flex items-center space-x-6 text-sm text-slate-400">
            {type === 'dealer' ? (
              <span className="text-amber-400 font-bold uppercase tracking-widest text-xs">Wholesale Access</span>
            ) : (
              <span className="text-blue-400 font-bold uppercase tracking-widest text-xs">New Arrivals Only</span>
            )}
            <button 
              onClick={() => setShowContactModal(true)}
              className={`hover:text-${themeColor} transition-colors`}
            >
              Contact Support
            </button>

            <div className="flex items-center space-x-4 px-4 border-l border-white/10">
              <a href="#" className="text-slate-400 hover:text-green-500 transition-colors" title="WhatsApp">
                <MessageCircle size={18} />
              </a>
              <a href="#" className="text-slate-400 hover:text-pink-500 transition-colors" title="Instagram">
                <Instagram size={18} />
              </a>
              <a href="#" className="text-slate-400 hover:text-blue-600 transition-colors" title="Facebook">
                <Facebook size={18} />
              </a>
            </div>

            <button 
              onClick={() => setShowCartModal(true)}
              className={`relative w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-${themeColor} hover:text-slate-950 transition-all`}
            >
              <ShoppingBag size={20} />
              {cart.length > 0 && (
                <span className={`absolute -top-1 -right-1 w-5 h-5 ${type === 'dealer' ? 'gold-bg text-slate-950' : 'bg-blue-500 text-white'} text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-slate-950`}>
                  {cart.reduce((acc, item) => acc + item.cartQuantity, 0)}
                </span>
              )}
            </button>

            {currentUser ? (
              <div className="flex items-center space-x-4 pl-4 border-l border-white/10">
                <div className="text-right hidden lg:block">
                  <p className="text-white font-bold text-xs">{currentUser.name}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest">{currentUser.role}</p>
                </div>
                <button 
                  onClick={() => {
                    setCurrentUser(null);
                    navigate('/');
                  }}
                  className="w-10 h-10 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <Link to={type === 'dealer' ? "/dealer/login" : "/customer/login"} className={`px-4 py-2 ${type === 'dealer' ? 'gold-bg text-slate-950' : 'bg-blue-500 text-white'} rounded-xl text-xs font-bold hover:opacity-90 transition-all`}>
                LOGIN
              </Link>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        {isWholesaleMode && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 bg-amber-500/10 border border-amber-400/20 rounded-2xl flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <TrendingUp className="text-amber-400" />
              <p className="text-sm text-amber-200">Wholesale Mode Active: Showing exclusive dealer rates.</p>
            </div>
            <button onClick={() => setIsWholesaleMode(false)} className="text-amber-400 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </motion.div>
        )}

        {showNewArrivalsOnly && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <Smartphone className="text-blue-400" />
              <p className="text-sm text-blue-200">Showing New Arrivals: Fresh stock from the last 24 hours</p>
            </div>
            <button onClick={() => setShowNewArrivalsOnly(false)} className="text-blue-400 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </motion.div>
        )}
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
            <input 
              type="text" 
              placeholder="Search models, brands..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-2xl pl-12 pr-4 py-4 focus:border-blue-500 outline-none transition-all"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
            {["All", "New", "Pre-owned", "Refurbished"].map(f => (
              <button 
                key={f}
                onClick={() => setFilter(f)}
                className={`px-6 py-4 rounded-2xl border transition-all whitespace-nowrap ${
                  filter === f ? 'bg-blue-500 border-blue-500 text-white font-bold' : 'bg-slate-900 border-white/10 text-slate-400 hover:border-blue-500/50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredStock.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="glass rounded-[2.5rem] overflow-hidden border-white/5 group hover:border-blue-500/30 transition-all"
              >
                <div className="aspect-square relative overflow-hidden">
                  <img src={item.image} alt={item.model} className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ${item.status === 'Sold' ? 'grayscale opacity-50' : ''}`} referrerPolicy="no-referrer" />
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      item.condition === 'New' ? 'bg-emerald-500 text-slate-950' : 
                      item.condition === 'Pre-owned' ? 'bg-amber-500 text-slate-950' : 'bg-blue-500 text-white'
                    }`}>
                      {item.condition}
                    </span>
                    {item.status === 'Sold' && (
                      <span className="px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-red-500 text-white">
                        SOLD OUT
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-8">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-blue-400 text-xs font-bold uppercase tracking-widest mb-1">{item.brand}</p>
                      <h3 className="text-2xl font-bold">{item.model}</h3>
                    </div>
                    <p className="text-2xl font-black">
                      ₹{isWholesaleMode 
                        ? (item.wholesalePrice || Math.round(item.price * 0.85)).toLocaleString('en-IN') 
                        : item.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <p className="text-slate-500 text-sm mb-6 line-clamp-2 h-10">{item.specs}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-600 uppercase tracking-widest">
                      {item.status === 'Sold' ? 'Out of Stock' : `Stock: ${item.quantity} units`}
                    </span>
                    <button 
                      disabled={item.status === 'Sold'}
                      onClick={() => addToCart(item)}
                      className={`p-3 rounded-xl transition-all ${
                        item.status === 'Sold' 
                          ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                          : 'bg-white/5 hover:bg-blue-500 hover:text-white'
                      }`}
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Cart Modal */}
        <AnimatePresence>
          {showCartModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowCartModal(false)}
                className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-2xl glass rounded-[2.5rem] p-8 border-blue-400/20 max-h-[90vh] flex flex-col"
              >
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-3xl font-luxury font-bold text-blue-400">
                    {checkoutStep === 'cart' ? 'Your Cart' : 
                     checkoutStep === 'payment' ? 'Payment Method' : 'Order Confirmed'}
                  </h3>
                  <button onClick={() => {
                    setShowCartModal(false);
                    setTimeout(() => setCheckoutStep('cart'), 300);
                  }} className="text-slate-500 hover:text-white">
                    <X size={24} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                  {checkoutStep === 'cart' && (
                    <>
                      {cart.length === 0 ? (
                        <div className="text-center py-12">
                          <ShoppingBag size={48} className="mx-auto text-slate-800 mb-4" />
                          <p className="text-slate-500">Your cart is empty</p>
                        </div>
                      ) : (
                        cart.map(item => (
                          <div key={item.id} className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
                            <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                              <img src={item.image} alt={item.model} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-bold">{item.model}</h4>
                              <p className="text-xs text-slate-500 uppercase tracking-widest">{item.brand}</p>
                              <div className="flex items-center gap-4 mt-2">
                                <p className="text-blue-400 font-bold">
                                  ₹{(isWholesaleMode ? Math.round(item.price * 0.85) : item.price).toLocaleString()}
                                </p>
                                <span className="text-xs text-slate-600">Qty: {item.cartQuantity}</span>
                              </div>
                            </div>
                            <button 
                              onClick={() => removeFromCart(item.id)}
                              className="text-slate-500 hover:text-red-400 p-2 transition-colors"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                        ))
                      )}
                    </>
                  )}

                  {checkoutStep === 'payment' && (
                    <div className="space-y-4">
                      <p className="text-slate-400 text-sm mb-6">Select how you'd like to pay for your order:</p>
                      
                      <button 
                        onClick={() => setPaymentMethod('COD')}
                        className={`w-full p-6 rounded-2xl border flex items-center gap-4 transition-all ${paymentMethod === 'COD' ? 'bg-blue-500/20 border-blue-500' : 'bg-white/5 border-white/5 hover:border-white/20'}`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${paymentMethod === 'COD' ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                          <Banknote size={24} />
                        </div>
                        <div className="text-left">
                          <p className="font-bold">Cash on Delivery</p>
                          <p className="text-xs text-slate-500">Pay when your device arrives</p>
                        </div>
                      </button>

                      <button 
                        onClick={() => setPaymentMethod('UPI')}
                        className={`w-full p-6 rounded-2xl border flex items-center gap-4 transition-all ${paymentMethod === 'UPI' ? 'bg-blue-500/20 border-blue-500' : 'bg-white/5 border-white/5 hover:border-white/20'}`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${paymentMethod === 'UPI' ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                          <QrCode size={24} />
                        </div>
                        <div className="text-left">
                          <p className="font-bold">UPI Payment</p>
                          <p className="text-xs text-slate-500">Google Pay, PhonePe, Paytm</p>
                        </div>
                      </button>

                      <button 
                        onClick={() => setPaymentMethod('Card')}
                        className={`w-full p-6 rounded-2xl border flex items-center gap-4 transition-all ${paymentMethod === 'Card' ? 'bg-blue-500/20 border-blue-500' : 'bg-white/5 border-white/5 hover:border-white/20'}`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${paymentMethod === 'Card' ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                          <CreditCard size={24} />
                        </div>
                        <div className="text-left">
                          <p className="font-bold">Credit / Debit Card</p>
                          <p className="text-xs text-slate-500">Visa, Mastercard, RuPay</p>
                        </div>
                      </button>

                      <button 
                        onClick={() => setPaymentMethod('Bank')}
                        className={`w-full p-6 rounded-2xl border flex items-center gap-4 transition-all ${paymentMethod === 'Bank' ? 'bg-blue-500/20 border-blue-500' : 'bg-white/5 border-white/5 hover:border-white/20'}`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${paymentMethod === 'Bank' ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                          <Smartphone size={24} />
                        </div>
                        <div className="text-left">
                          <p className="font-bold">Net Banking</p>
                          <p className="text-xs text-slate-500">Direct transfer from your bank</p>
                        </div>
                      </button>
                    </div>
                  )}

                  {checkoutStep === 'success' && lastOrder && (
                    <div className="text-center py-6">
                      <div className="w-20 h-20 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 size={48} />
                      </div>
                      <h4 className="text-2xl font-bold mb-2">Thank You for Your Order!</h4>
                      <p className="text-slate-400 mb-8">Your purchase was successful and is being processed.</p>
                      
                      <div className="bg-white/5 border border-white/5 rounded-3xl p-6 space-y-4 text-left">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 text-xs uppercase tracking-widest">Tracking ID</span>
                          <span className="font-mono text-blue-400 font-bold">{lastOrder.trackingId}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 text-xs uppercase tracking-widest">Delivery Date</span>
                          <span className="font-bold flex items-center text-emerald-400">
                            <Truck size={14} className="mr-2" /> {lastOrder.deliveryDate}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 text-xs uppercase tracking-widest">Payment Method</span>
                          <span className="font-bold uppercase">{lastOrder.paymentMethod}</span>
                        </div>
                        <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                          <span className="text-slate-500 text-xs uppercase tracking-widest">Total Paid</span>
                          <span className="text-xl font-black">₹{lastOrder.totalAmount.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-8 pt-8 border-t border-white/5">
                  {checkoutStep === 'cart' && cart.length > 0 && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 uppercase tracking-[0.2em] text-sm">Total Amount</span>
                        <span className="text-3xl font-black text-white">₹{cartTotal.toLocaleString()}</span>
                      </div>
                      {currentUser ? (
                        <button 
                          onClick={() => setCheckoutStep('payment')}
                          className="w-full bg-blue-500 text-white font-bold py-5 rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-blue-500/20"
                        >
                          PROCEED TO PAYMENT
                        </button>
                      ) : (
                        <div className="space-y-4">
                          <p className="text-amber-400 text-sm font-bold text-center bg-amber-400/10 py-3 rounded-xl border border-amber-400/20">
                            Please login as a Customer or Dealer to purchase
                          </p>
                          <button 
                            onClick={() => navigate('/login')}
                            className="w-full bg-white text-slate-950 font-bold py-5 rounded-2xl hover:bg-slate-200 transition-all"
                          >
                            LOGIN TO CHECKOUT
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {checkoutStep === 'payment' && (
                    <div className="flex gap-4">
                      <button 
                        onClick={() => setCheckoutStep('cart')}
                        className="flex-1 py-5 rounded-2xl border border-white/10 font-bold hover:bg-white/5 transition-all"
                      >
                        BACK
                      </button>
                      <button 
                        onClick={handleCheckout}
                        className="flex-[2] bg-blue-500 text-white font-bold py-5 rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-blue-500/20"
                      >
                        CONFIRM & PAY ₹{cartTotal.toLocaleString()}
                      </button>
                    </div>
                  )}

                  {checkoutStep === 'success' && (
                    <button 
                      onClick={() => {
                        setShowCartModal(false);
                        setTimeout(() => setCheckoutStep('cart'), 300);
                      }}
                      className="w-full bg-slate-800 text-white font-bold py-5 rounded-2xl hover:bg-slate-700 transition-all"
                    >
                      CONTINUE SHOPPING
                    </button>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {showContactModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowContactModal(false)}
                className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-lg glass rounded-[2.5rem] p-10 border-blue-400/20"
              >
                <div className="flex justify-between items-start mb-8">
                  <h3 className="text-3xl font-luxury font-bold text-blue-400">Contact Us</h3>
                  <button onClick={() => setShowContactModal(false)} className="text-slate-500 hover:text-white">
                    <X size={24} />
                  </button>
                </div>
                
                <div className="space-y-8">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-400 shrink-0">
                      <Phone size={24} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-widest mb-1">Phone</p>
                      <p className="text-lg font-bold">+91 98765 43210</p>
                      <p className="text-sm text-slate-400">Mohammed Khaja Moideen</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-400 shrink-0">
                      <Mail size={24} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-widest mb-1">Email</p>
                      <p className="text-lg font-bold">contact@aonecell.com</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-400 shrink-0">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-widest mb-1">Location</p>
                      <p className="text-lg font-bold">A-ONE CELL, Prexo Mobile Solutions</p>
                      <p className="text-sm text-slate-400">Main Market, Hyderabad, India</p>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setShowContactModal(false)}
                  className="w-full mt-10 bg-blue-500 text-white font-bold py-4 rounded-xl hover:bg-blue-600 transition-all"
                >
                  CLOSE
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {filteredStock.length === 0 && (
          <div className="text-center py-20">
            <Smartphone size={64} className="mx-auto text-slate-800 mb-6" />
            <h3 className="text-2xl font-bold text-slate-600">No matching devices found</h3>
            <p className="text-slate-700 mt-2">Try adjusting your search or filters</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default ShowroomPortal;
