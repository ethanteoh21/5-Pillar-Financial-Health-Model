/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ShieldCheck, Lock, UserPlus, LogIn, Sparkles, Database, FileSpreadsheet, Fingerprint, RefreshCcw } from "lucide-react";

interface UserAccount {
  email: string;
  name: string;
  agency: string;
  password?: string;
}

interface AuthLandingPageProps {
  onLoginSuccess: (user: UserAccount) => void;
}

export function AuthLandingPage({ onLoginSuccess }: AuthLandingPageProps) {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  
  // Login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  // Signup fields
  const [signupName, setSignupName] = useState("");
  const [signupAgency, setSignupAgency] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [signupError, setSignupError] = useState<string | null>(null);
  const [signupSuccess, setSignupSuccess] = useState<string | null>(null);

  // Preloaded demo users
  const DEMO_USER: UserAccount = {
    email: "lead.auditor@fcam.gov.my",
    name: "Dato' Sri Dr. Ridzuan Bin Ahmad",
    agency: "State Audit Department (Selangor Division)",
    password: "audit-secret-2026",
  };

  useEffect(() => {
    // Save demo user to local storage if not already there so logins match
    const existing = localStorage.getItem("fcam_registered_users");
    if (!existing) {
      localStorage.setItem("fcam_registered_users", JSON.stringify([DEMO_USER]));
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!loginEmail || !loginPassword) {
      setLoginError("Please enter both email and password.");
      return;
    }

    const rawUsers = localStorage.getItem("fcam_registered_users");
    const users: UserAccount[] = rawUsers ? JSON.parse(rawUsers) : [DEMO_USER];

    const matchedUser = users.find(
      (u) => u.email.toLowerCase() === loginEmail.toLowerCase() && u.password === loginPassword
    );

    if (matchedUser) {
      onLoginSuccess({
        email: matchedUser.email,
        name: matchedUser.name,
        agency: matchedUser.agency,
      });
    } else {
      setLoginError("Invalid email or password. You can use the Demo Account link below to bypass.");
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(null);
    setSignupSuccess(null);

    if (!signupName || !signupAgency || !signupEmail || !signupPassword || !signupConfirmPassword) {
      setSignupError("All fields are mandatory to commission an auditor ledger account.");
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      setSignupError("Auditor Passwords do not match.");
      return;
    }

    if (signupPassword.length < 6) {
      setSignupError("For compliance/ISMS guidelines, passwords must exceed 6 characters.");
      return;
    }

    const rawUsers = localStorage.getItem("fcam_registered_users");
    const users: UserAccount[] = rawUsers ? JSON.parse(rawUsers) : [DEMO_USER];

    const exists = users.some((u) => u.email.toLowerCase() === signupEmail.toLowerCase());
    if (exists) {
      setSignupError("This official email is already registered.");
      return;
    }

    const newUser: UserAccount = {
      name: signupName,
      agency: signupAgency,
      email: signupEmail,
      password: signupPassword,
    };

    users.push(newUser);
    localStorage.setItem("fcam_registered_users", JSON.stringify(users));

    setSignupSuccess("Auditor account registered successfully! You may now log in.");
    // Clear signup form
    setSignupName("");
    setSignupAgency("");
    setSignupEmail("");
    setSignupPassword("");
    setSignupConfirmPassword("");
    
    // Switch to login tab after success delay
    setTimeout(() => {
      setActiveTab("login");
      setLoginEmail(newUser.email);
    }, 1500);
  };

  const handleUseDemo = () => {
    setLoginEmail(DEMO_USER.email);
    setLoginPassword(DEMO_USER.password || "audit-secret-2026");
    setLoginError(null);
  };

  const handleInstantBypass = () => {
    onLoginSuccess({
      email: DEMO_USER.email,
      name: DEMO_USER.name,
      agency: DEMO_USER.agency,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between selection:bg-emerald-200">
      {/* Visual Identity Header Bar */}
      <header className="border-b border-gray-100 bg-white/70 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="bg-emerald-950 text-lime-300 w-9 h-9 rounded-xl flex items-center justify-center shadow-md border border-emerald-800">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-gray-900 tracking-tight flex items-center gap-1.5 font-sans uppercase">
                FCAM FORENSICS
                <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded font-mono">v1.2</span>
              </div>
              <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Municipal Auditor</p>
            </div>
          </div>
          
          <button
            onClick={handleInstantBypass}
            className="text-[11px] font-mono font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 hover:border-emerald-200 px-4 py-2 rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Instant Guest Entrance
          </button>
        </div>
      </header>

      {/* Hero Showcase + Authentication Grid Wrapper */}
      <main className="max-w-7xl mx-auto w-full px-6 py-10 md:py-16 my-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Extensive Forensic Product Showcase (Swiss Modern Vibe) */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-700 bg-emerald-100/50 border border-emerald-100 px-3 py-1.5 rounded-full inline-block">
              State Audit Council Compliance Suite
            </span>
            <h1 className="text-3xl md:text-5xl font-sans font-black text-gray-900 tracking-tight leading-[1.1] text-balance">
              Forensic Corporate <br/>
              <span className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-950 bg-clip-text text-transparent">
                Autopsy & Math Engine
              </span>
            </h1>
            <p className="text-sm md:text-base text-gray-600 leading-relaxed max-w-xl text-justify">
              FCAM delivers state-of-the-art statistical outlier detection, mathematical ratio correlation checks, and deterministic z-score analyses. Built for auditors to dissect local government funding structures, uncover balanced-budget illusions, and enforce state financial rules.
            </p>
          </div>

          {/* Core App Mechanics Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 bg-white rounded-2xl border border-gray-100 hover:border-emerald-100 hover:shadow-md transition-all group">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-900 flex items-center justify-center font-bold mb-3.5 border border-emerald-100 group-hover:bg-emerald-950 group-hover:text-lime-300 transition-colors">
                <Database className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-black uppercase text-gray-950 tracking-wider">Pillar 1-5 Scorecard</h3>
              <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
                Evaluates strict liquidity, personnel rigidity, grant dependencies, and CAPEX replenishment against standard state boundaries.
              </p>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-gray-100 hover:border-emerald-100 hover:shadow-md transition-all group">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-900 flex items-center justify-center font-bold mb-3.5 border border-emerald-100 group-hover:bg-emerald-950 group-hover:text-lime-300 transition-colors">
                <Fingerprint className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-black uppercase text-gray-950 tracking-wider">Z-Score Anomalies</h3>
              <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
                Applies standard deviation checks and Interquartile Range outlier computations to detect anomalous financial reporting periods.
              </p>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-gray-100 hover:border-emerald-100 hover:shadow-md transition-all group">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-900 flex items-center justify-center font-bold mb-3.5 border border-emerald-100 group-hover:bg-emerald-950 group-hover:text-lime-300 transition-colors">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-black uppercase text-gray-950 tracking-wider">Active Autopsy</h3>
              <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
                Automated autopsy engine highlights critical warnings such as 'Phantom Wealth', 'Capital Starvation', and regulatory compliance traps.
              </p>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-gray-100 hover:border-emerald-100 hover:shadow-md transition-all group">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-900 flex items-center justify-center font-bold mb-3.5 border border-emerald-100 group-hover:bg-emerald-950 group-hover:text-lime-300 transition-colors">
                <RefreshCcw className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-black uppercase text-gray-950 tracking-wider">What-If Simulations</h3>
              <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
                Run live simulation loops directly. Tweak tax rate thresholds and operational decreases to visualize immediate solvency pivots.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: High-Integrity Auth Panel */}
        <div className="lg:col-span-5 bg-white rounded-[24px] border border-gray-100 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.08)] p-6 md:p-8 animate-fade-in relative overflow-hidden">
          {/* Accent lime green bar at top of card */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-800 via-emerald-600 to-lime-400" />
          
          {/* Tabs header */}
          <div className="flex border-b border-gray-100 pb-4 mb-6">
            <button
              onClick={() => {
                setActiveTab("login");
                setLoginError(null);
              }}
              className={`flex-1 py-1 px-3 text-xs font-mono font-bold uppercase tracking-wider text-center border-r border-gray-100 transition-all ${
                activeTab === "login" ? "text-emerald-800 font-extrabold" : "text-gray-400 hover:text-gray-700"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setActiveTab("signup");
                setSignupError(null);
                setSignupSuccess(null);
              }}
              className={`flex-1 py-1 px-3 text-xs font-mono font-bold uppercase tracking-wider text-center transition-all ${
                activeTab === "signup" ? "text-emerald-800 font-extrabold" : "text-gray-400 hover:text-gray-700"
              }`}
            >
              Register Auditor
            </button>
          </div>

          {activeTab === "login" ? (
            /* Login Form */
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-black uppercase tracking-wider text-gray-500">Official Email</label>
                <div className="relative">
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="e.g. lead.auditor@fcam.gov.my"
                    className="w-full text-xs bg-gray-50/50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 rounded-xl p-3 pl-10 transition-all focus:outline-none"
                  />
                  <div className="absolute left-3.5 top-3.5 text-gray-400 font-mono text-xs">@</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono font-black uppercase tracking-wider text-gray-500">Security Password</label>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full text-xs bg-gray-50/50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 rounded-xl p-3 pl-10 transition-all focus:outline-none"
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              {loginError && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-[11px] text-justify text-rose-700 rounded-xl font-medium leading-relaxed">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-lime-300 font-mono font-bold text-xs uppercase tracking-widest py-3.5 px-4 rounded-xl shadow-md cursor-pointer transition-all hover:scale-[1.01] active:translate-y-0.5 flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                Establish Ledger Session
              </button>

              {/* Demo Section */}
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <div className="text-center">
                  <span className="text-[9px] font-mono text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-1 rounded">Local Host Hosting Mode</span>
                </div>
                <p className="text-[10px] text-gray-400 text-center leading-normal">
                  No accounts are transmitted to external servers. Accounts reside securely in your browser's persistent client sandbox.
                </p>
                <button
                  type="button"
                  onClick={handleUseDemo}
                  className="w-full text-[10.5px] font-mono text-emerald-800 hover:text-emerald-950 hover:underline text-center cursor-pointer focus:outline-none font-bold"
                >
                  🔐 Click Here to Pre-Fill Demo Auditor Credentials
                </button>
              </div>
            </form>
          ) : (
            /* Signup / Create Account Form */
            <form onSubmit={handleSignup} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-black uppercase tracking-wider text-gray-500">Commissioned Officer Name</label>
                <input
                  type="text"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  placeholder="e.g. Dato' Sri Dr. Ridzuan"
                  className="w-full text-xs bg-gray-50/50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 rounded-xl p-2.5 transition-all focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-black uppercase tracking-wider text-gray-500">Auditing Department / Agency</label>
                <input
                  type="text"
                  value={signupAgency}
                  onChange={(e) => setSignupAgency(e.target.value)}
                  placeholder="e.g. State Department of Audit"
                  className="w-full text-xs bg-gray-50/50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 rounded-xl p-2.5 transition-all focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-black uppercase tracking-wider text-gray-500">Auditor Email Address</label>
                <input
                  type="email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="e.g. officer@audit.gov.my"
                  className="w-full text-xs bg-gray-50/50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 rounded-xl p-2.5 transition-all focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-black uppercase tracking-wider text-gray-500">Password</label>
                  <input
                    type="password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs bg-gray-50/50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 rounded-xl p-2.5 transition-all focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-black uppercase tracking-wider text-gray-500">Confirm Password</label>
                  <input
                    type="password"
                    value={signupConfirmPassword}
                    onChange={(e) => setSignupConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs bg-gray-50/50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 rounded-xl p-2.5 transition-all focus:outline-none"
                  />
                </div>
              </div>

              {signupError && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-[11px] text-justify text-rose-700 rounded-xl font-medium">
                  {signupError}
                </div>
              )}

              {signupSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 text-[11px] text-justify text-emerald-800 rounded-xl font-bold">
                  {signupSuccess}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-lime-300 font-mono font-bold text-xs uppercase tracking-widest py-3 px-4 rounded-xl shadow-md cursor-pointer transition-all hover:scale-[1.01] flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                Register Audit Credentials
              </button>
            </form>
          )}
        </div>
      </main>

      {/* Corporate compliant minimalist footer */}
      <footer className="border-t border-gray-100 bg-white/50 py-6 text-center text-gray-400 font-mono text-[9px] uppercase tracking-widest">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-2">
          <span>© 2026 FCAM Forensic Auditing Solutions Inc. Malaysia division.</span>
          <span>Regulatory Compliant Code: MPSAS SEC-94-B</span>
        </div>
      </footer>
    </div>
  );
}
