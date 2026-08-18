import React, { useEffect, useState } from 'react';
import { api } from '../utils/socketService';

interface Account {
  id: string;
  role: 'citizen' | 'responder';
  name: string;
  phone: string;
  unitNumber?: string;
  dutyStatus?: string;
}

interface LoginProps {
  onLoginSuccess: (account: Account) => void;
  onBack: () => void;
}

const normalizePhone = (value: string) => value.replace(/\D/g, '').slice(0, 10);
const PIN_LENGTH = 6;

export const ResponderLoginScreen: React.FC<LoginProps> = ({ onLoginSuccess, onBack }) => {
  const [hasAccount, setHasAccount] = useState(false);
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('safestep_responder_account_v2');
      if (raw) {
        const account = JSON.parse(raw);
        if (account?.id) {
          setHasAccount(true);
          setName(account.name || '');
          setMobileNumber(account.phone || '');
        }
      }
    } catch {}
  }, []);

  const createAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanPhone = normalizePhone(mobileNumber);
    if (!name.trim()) return setError('Please enter your name.');
    if (cleanPhone.length !== 10) return setError('Please enter a valid 10-digit mobile number.');
    if (!/^\d{6}$/.test(pin)) return setError('PIN must be exactly 6 digits.');
    if (pin !== confirmPin) return setError('PIN and Confirm PIN do not match.');
    setBusy(true);
    try {
      const data = await api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ role: 'responder', name: name.trim(), phone: cleanPhone, pin })
      });
      localStorage.setItem('safestep_responder_account_v2', JSON.stringify(data.user));
      setHasAccount(true);
      setPin('');
      setConfirmPin('');
      onLoginSuccess(data.user);
    } catch (e: any) {
      setError(e?.message || 'Account creation failed.');
    } finally {
      setBusy(false);
    }
  };

  const loginWithPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(pin)) return setError('Please enter your 6-digit PIN.');
    let account: any = null;
    try { account = JSON.parse(localStorage.getItem('safestep_responder_account_v2') || 'null'); } catch {}
    if (!account?.id) {
      setHasAccount(false);
      return setError('Account not found on this device. Please create an account first.');
    }
    setBusy(true);
    try {
      const data = await api('/api/auth/login-pin', {
        method: 'POST',
        body: JSON.stringify({ role: 'responder', userId: account.id, pin })
      });
      localStorage.setItem('safestep_responder_account_v2', JSON.stringify(data.user));
      onLoginSuccess(data.user);
    } catch (e: any) {
      setError(e?.message || 'Incorrect PIN.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex-grow flex flex-col items-center justify-center pt-16 px-4 md:px-10 relative z-10 w-full min-h-[calc(100vh-4rem)]">
      <div className="w-full max-w-md bg-white border border-[#c5c6cf] rounded-2xl shadow-lg p-6 md:p-8 flex flex-col gap-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-[#031636]"></div>

        <div className="text-left flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#031636] text-2xl icon-fill">verified_user</span>
              <h1 className="text-xl md:text-2xl font-bold text-[#1b1b1e] tracking-tight">RESPONDER LOGIN</h1>
            </div>
            <button type="button" onClick={onBack} className="text-xs text-[#44474e] hover:text-[#031636] font-semibold cursor-pointer">
              Change Role
            </button>
          </div>
          <p className="text-sm text-[#44474e] leading-relaxed">
            {hasAccount ? 'Enter your 6-digit PIN to continue.' : 'Create your account once, then use your PIN to login.'}
          </p>
        </div>

            <div className="bg-[#d8e2ff] border border-[#b6c6f0] p-3 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#031636] text-white flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-base">local_police</span>
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#071b3b]">Certified Emergency Responder Portal</p>
                <p className="text-[#44474e]">Unit ID #284 • Sector Rapid Response</p>
              </div>
            </div>

        {hasAccount ? (
          <form onSubmit={loginWithPin} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2 w-full">
              <label className="text-sm font-semibold text-[#1b1b1e]">PIN</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={PIN_LENGTH}
                placeholder="Enter 6-digit PIN"
                value={pin}
                onChange={(e) => { setError(''); setPin(e.target.value.replace(/\D/g, '').slice(0, PIN_LENGTH)); }}
                className="w-full h-12 rounded-lg border border-[#c5c6cf] bg-white text-base text-[#1b1b1e] focus:border-[#031636] focus:ring-2 focus:ring-[#d8e2ff] px-4 outline-none transition-all tracking-[0.35em]"
                required
                autoFocus
              />
              {error && <span className="text-xs text-[#ba1a1a] font-semibold">{error}</span>}
            </div>
            <button type="submit" disabled={busy} className="w-full h-12 bg-[#031636] hover:bg-[#1a2b4c] disabled:opacity-60 text-white font-bold text-sm tracking-wider uppercase rounded-lg flex items-center justify-center transition-all shadow-sm active:scale-98 cursor-pointer gap-2">
              <span>{busy ? 'CHECKING...' : 'LOGIN WITH PIN'}</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </form>
        ) : (
          <form onSubmit={createAccount} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2 w-full">
              <label className="text-sm font-semibold text-[#1b1b1e]">Name</label>
              <input type="text" placeholder="Enter your name" value={name} onChange={(e) => {setError(''); setName(e.target.value);}} className="w-full h-12 rounded-lg border border-[#c5c6cf] bg-white text-base text-[#1b1b1e] focus:border-[#031636] focus:ring-2 focus:ring-[#d8e2ff] px-4 outline-none transition-all" required />
            </div>

            <div className="flex flex-col gap-2 w-full">
              <label className="text-sm font-semibold text-[#1b1b1e]">Mobile Number</label>
              <div className="flex">
                <span className="inline-flex items-center px-4 rounded-l-lg border border-r-0 border-[#c5c6cf] bg-[#efedf0] text-base font-semibold text-[#44474e]">+91</span>
                <input type="tel" maxLength={10} pattern="[0-9]{10}" placeholder="e.g. 9042775031" value={mobileNumber} onChange={(e) => {setError(''); setMobileNumber(normalizePhone(e.target.value));}} className="flex-1 block w-full rounded-none rounded-r-lg border border-[#c5c6cf] bg-white text-base text-[#1b1b1e] focus:border-[#031636] focus:ring-2 focus:ring-[#d8e2ff] h-12 px-4 outline-none transition-all" required />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-[#1b1b1e]">PIN</label>
                <input type="password" inputMode="numeric" maxLength={6} placeholder="6 digits" value={pin} onChange={(e) => {setError(''); setPin(e.target.value.replace(/\D/g, '').slice(0,6));}} className="w-full h-12 rounded-lg border border-[#c5c6cf] bg-white text-base text-[#1b1b1e] focus:border-[#031636] focus:ring-2 focus:ring-[#d8e2ff] px-4 outline-none transition-all tracking-[0.2em]" required />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-[#1b1b1e]">Confirm PIN</label>
                <input type="password" inputMode="numeric" maxLength={6} placeholder="Repeat PIN" value={confirmPin} onChange={(e) => {setError(''); setConfirmPin(e.target.value.replace(/\D/g, '').slice(0,6));}} className="w-full h-12 rounded-lg border border-[#c5c6cf] bg-white text-base text-[#1b1b1e] focus:border-[#031636] focus:ring-2 focus:ring-[#d8e2ff] px-4 outline-none transition-all tracking-[0.2em]" required />
              </div>
            </div>

            {error && <span className="text-xs text-[#ba1a1a] font-semibold">{error}</span>}
            <button type="submit" disabled={busy} className="w-full h-12 bg-[#031636] hover:bg-[#1a2b4c] disabled:opacity-60 text-white font-bold text-sm tracking-wider uppercase rounded-lg flex items-center justify-center transition-all shadow-sm active:scale-98 cursor-pointer gap-2">
              <span>{busy ? 'CREATING...' : 'CREATE ACCOUNT'}</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </form>
        )}
      </div>
    </main>
  );
};
