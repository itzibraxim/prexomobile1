/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { CartItem, StockItem, Order, Dealer } from "./types";

// --- Components ---
import UserLogin from "./components/UserLogin";
import UserRegister from "./components/UserRegister";
import LandingPage from "./components/LandingPage";
import ManagementPortal from "./components/ManagementPortal";
import ShowroomPortal from "./components/ShowroomPortal";

export default function App() {
  const [stock, setStock] = useState<StockItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [stockRes, ordersRes, dealersRes] = await Promise.all([
          fetch('/api/stock'),
          fetch('/api/orders'),
          fetch('/api/dealers')
        ]);
        
        const stockData = await stockRes.json();
        const ordersData = await ordersRes.json();
        const dealersData = await dealersRes.json();

        setStock(stockData);
        setOrders(ordersData);
        setDealers(dealersData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  return (
    <Routes>
      <Route path="/" element={<UserLogin onLogin={setCurrentUser} type="customer" isRoot={true} />} />
      <Route path="/portal" element={<LandingPage />} />
      <Route path="/customer/login" element={<UserLogin onLogin={setCurrentUser} type="customer" />} />
      <Route path="/dealer/login" element={<UserLogin onLogin={setCurrentUser} type="dealer" />} />
      <Route path="/register" element={<UserRegister />} />
      <Route path="/management" element={<ManagementPortal stock={stock} setStock={setStock} orders={orders} dealers={dealers} setDealers={setDealers} currentUser={currentUser} setCurrentUser={setCurrentUser} />} />
      <Route path="/customer/shop" element={<ShowroomPortal stock={stock} setStock={setStock} cart={cart} setCart={setCart} orders={orders} setOrders={setOrders} currentUser={currentUser} setCurrentUser={setCurrentUser} type="customer" />} />
      <Route path="/dealer/shop" element={<ShowroomPortal stock={stock} setStock={setStock} cart={cart} setCart={setCart} orders={orders} setOrders={setOrders} currentUser={currentUser} setCurrentUser={setCurrentUser} type="dealer" />} />
    </Routes>
  );
}
