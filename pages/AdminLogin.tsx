import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Music, AlertCircle, ArrowLeft, CheckCircle } from 'lucide-react';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const [view, setView] = useState<'login' | 'forgot'>('login');
  
  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Reset State
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState<'idle' | 'sending' | 'success'>('idle');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    // Simulate network delay
    setTimeout(() => {
      // Local Test Credentials
      if (email === 'admin@patizan.com' && password === 'admin123') {
        setLoading(false);
        navigate('/admin');
      } else {
        setLoading(false);
        setError('Invalid credentials. Try admin@patizan.com / admin123');
      }
    }, 1000);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setResetStatus('sending');

    setTimeout(() => {
      setResetStatus('success');
    }, 1500);
  };

  return (
    <div className="min-h-screen w-full bg-gray-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/30 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-600/30 rounded-full blur-[100px] animate-pulse delay-1000"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center opacity-10"></div>
      </div>

      {/* Back to Home Button */}
      <button 
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 md:top-8 md:left-8 z-20 flex items-center gap-2 text-white/50 hover:text-white transition-colors group"
      >
        <div className="p-2 rounded-full bg-white/5 group-hover:bg-white/10 backdrop-blur-md border border-white/10">
            <ArrowLeft size={20} />
        </div>
        <span className="font-medium">Back to Home</span>
      </button>

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        <div className="glass-card rounded-2xl p-8 md:p-10 shadow-2xl border border-white/10 bg-gray-900/60 backdrop-blur-xl transition-all duration-500">
          
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-purple-500/20">
              <Music className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              {view === 'login' ? 'Welcome Back' : 'Reset Password'}
            </h1>
            <p className="text-gray-400">
              {view === 'login' ? 'Sign in to manage your studio' : 'Enter your email to receive instructions'}
            </p>
          </div>

          {view === 'login' ? (
            /* LOGIN FORM */
            <form onSubmit={handleLogin} className="space-y-6 animate-slide-up">
              {error && (
                <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-3 flex items-center gap-3 text-red-200 text-sm animate-pulse">
                  <AlertCircle size={18} className="text-red-400" />
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 ml-1">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-purple-400 transition-colors" size={20} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                    placeholder="admin@patizan.com"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 ml-1">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-pink-400 transition-colors" size={20} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all"
                    placeholder="admin123"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-gray-400 cursor-pointer hover:text-gray-300">
                  <input type="checkbox" className="rounded border-gray-700 bg-gray-800 text-purple-500 focus:ring-purple-500/50" />
                  Remember me
                </label>
                <button 
                  type="button" 
                  onClick={() => setView('forgot')}
                  className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-4 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] ${
                  loading 
                    ? 'bg-gray-700 cursor-wait' 
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-purple-500/25'
                }`}
              >
                {loading ? 'Signing in...' : 'Sign In'} 
                {!loading && <ArrowRight size={20} />}
              </button>
            </form>
          ) : (
            /* FORGOT PASSWORD FORM */
            <div className="space-y-6 animate-slide-up">
               {resetStatus === 'success' ? (
                 <div className="text-center py-6">
                    <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-green-400">
                        <CheckCircle size={32} />
                    </div>
                    <h3 className="text-white font-bold text-xl mb-2">Check your email</h3>
                    <p className="text-gray-400 text-sm mb-6">
                        We've sent password reset instructions to <span className="text-white font-medium">{resetEmail}</span>
                    </p>
                    <button 
                        onClick={() => {
                            setView('login');
                            setResetStatus('idle');
                            setResetEmail('');
                        }}
                        className="text-purple-400 hover:text-purple-300 font-medium flex items-center justify-center gap-2 mx-auto"
                    >
                        <ArrowLeft size={16} /> Back to Login
                    </button>
                 </div>
               ) : (
                <form onSubmit={handleResetPassword} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 ml-1">Email Address</label>
                        <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-purple-400 transition-colors" size={20} />
                        <input
                            type="email"
                            value={resetEmail}
                            onChange={(e) => setResetEmail(e.target.value)}
                            className="w-full bg-gray-800/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                            placeholder="Enter your email"
                            required
                        />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={resetStatus === 'sending'}
                        className={`w-full py-4 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] ${
                        resetStatus === 'sending'
                            ? 'bg-gray-700 cursor-wait' 
                            : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-purple-500/25'
                        }`}
                    >
                        {resetStatus === 'sending' ? 'Sending Link...' : 'Send Reset Link'}
                    </button>

                    <button 
                        type="button" 
                        onClick={() => setView('login')}
                        className="w-full text-center text-gray-400 hover:text-white text-sm transition-colors"
                    >
                        Back to Login
                    </button>
                </form>
               )}
            </div>
          )}
        </div>
        
        <div className="text-center mt-8 text-gray-500 text-sm">
          &copy; 2024 Patizan Records Admin Portal
        </div>
      </div>
    </div>
  );
};