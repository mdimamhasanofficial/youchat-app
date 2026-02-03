
import React, { useState } from 'react';
import { User } from '../types';

interface AuthProps {
  onLogin: (user: User) => void;
}

type AuthMethod = 'email' | 'phone';

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [authMethod, setAuthMethod] = useState<AuthMethod>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API delay
    setTimeout(() => {
      const identifier = authMethod === 'email' ? email : `${countryCode}${phone}`;
      const mockUser: User = {
        id: 'me',
        name: !isLogin ? name : (identifier.split('@')[0] || identifier || 'User'),
        avatar: `https://picsum.photos/seed/${identifier}/200`,
        status: 'online'
      };
      onLogin(mockUser);
      setIsLoading(false);
    }, 1200);
  };

  const handleSendOtp = () => {
    if (!phone) return;
    setIsLoading(true);
    // Simulate sending OTP
    setTimeout(() => {
      setOtpSent(true);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-700 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 transform scale-100">
        <div className="p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="w-20 h-20 bg-blue-100 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
              <i className="fas fa-comment-dots text-4xl text-blue-600"></i>
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">ImoClone</h1>
            <p className="text-gray-500 mt-2 text-center text-sm">
              {isLogin ? 'Welcome back! Connect with your world.' : 'Join the global community today.'}
            </p>
          </div>

          {/* Auth Method Toggle */}
          <div className="flex p-1 bg-gray-100 rounded-xl mb-6">
            <button
              onClick={() => { setAuthMethod('email'); setOtpSent(false); }}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${authMethod === 'email' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Email
            </button>
            <button
              onClick={() => { setAuthMethod('phone'); setOtpSent(false); }}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${authMethod === 'phone' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Phone
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-600 uppercase ml-1">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <i className="fas fa-user"></i>
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {authMethod === 'email' ? (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600 uppercase ml-1">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                      <i className="fas fa-envelope"></i>
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600 uppercase ml-1">Password</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                      <i className="fas fa-lock"></i>
                    </span>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600 uppercase ml-1">Phone Number</label>
                  <div className="flex gap-2">
                    <div className="relative w-24 shrink-0">
                      <select 
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="w-full pl-3 pr-8 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none appearance-none font-medium transition-all"
                      >
                        <option value="+1">+1</option>
                        <option value="+44">+44</option>
                        <option value="+91">+91</option>
                        <option value="+880">+8 Bangladesh</option>
                        <option value="+971">+971</option>
                      </select>
                      <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                        <i className="fas fa-chevron-down text-[10px]"></i>
                      </span>
                    </div>
                    <div className="relative flex-1">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                        <i className="fas fa-phone"></i>
                      </span>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="0123456789"
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                {otpSent && (
                  <div className="space-y-1 animate-fade-in">
                    <label className="text-xs font-bold text-gray-600 uppercase ml-1">Verification Code</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                        <i className="fas fa-shield-alt"></i>
                      </span>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter 6-digit code"
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-center tracking-[0.5em] font-bold"
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 ml-1">We sent a verification code to {countryCode}{phone}</p>
                  </div>
                )}
              </>
            )}

            {authMethod === 'phone' && !otpSent ? (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={isLoading || !phone}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Send Verification Code'}
              </button>
            ) : (
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  isLogin ? 'Log In' : 'Create Account'
                )}
              </button>
            )}
          </form>

          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="flex items-center w-full gap-4">
              <div className="h-[1px] bg-gray-100 flex-1"></div>
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Or continue with</span>
              <div className="h-[1px] bg-gray-100 flex-1"></div>
            </div>

            <div className="flex gap-4 w-full">
              <button className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
                <i className="fab fa-google text-red-500"></i>
                <span className="text-sm font-semibold text-gray-700">Google</span>
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
                <i className="fab fa-apple text-black"></i>
                <span className="text-sm font-semibold text-gray-700">Apple</span>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-6 flex justify-center border-t border-gray-100">
          <p className="text-sm text-gray-600">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button
              onClick={() => { setIsLogin(!isLogin); setOtpSent(false); }}
              className="ml-2 text-blue-600 font-bold hover:underline"
            >
              {isLogin ? 'Sign Up' : 'Log In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
