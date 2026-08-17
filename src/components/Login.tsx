import React, { useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Lock, ArrowLeft, AlertCircle, KeyRound } from 'lucide-react';

interface LoginProps {
  onBack: () => void;
  onLoginSuccess: () => void;
}

export const Login: React.FC<LoginProps> = ({ onBack, onLoginSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const trimmedPassword = password.trim();
    if (!trimmedPassword) {
      setError('Por favor ingresa la contraseña.');
      setLoading(false);
      return;
    }

    try {
      let validPassword = import.meta.env.VITE_ADMIN_PASSWORD || '';
      const settingsRef = doc(db, 'settings', 'config');
      const settingsSnap = await getDoc(settingsRef);
      
      if (settingsSnap.exists() && settingsSnap.data().adminPassword) {
        validPassword = settingsSnap.data().adminPassword;
      }

      if (validPassword && trimmedPassword === validPassword) {
        localStorage.setItem('admin_session', 'true');
        onLoginSuccess();
      } else {
        setError('Contraseña incorrecta. Inténtalo de nuevo.');
      }
    } catch (err) {
      console.error(err);
      if (import.meta.env.VITE_ADMIN_PASSWORD && trimmedPassword === import.meta.env.VITE_ADMIN_PASSWORD) {
        localStorage.setItem('admin_session', 'true');
        onLoginSuccess();
      } else {
        setError('Contraseña incorrecta.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto bg-white text-[#161311] p-6 rounded-2xl border-3 border-[#161311] shadow-[5px_5px_0px_#161311] animate-fadeIn">
      <div className="flex items-center justify-between mb-5">
        <button
          type="button"
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-full text-[#161311] border-2 border-[#161311] transition-colors focus:outline-none min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Volver al menú"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
        </button>
        <span className="text-[10px] font-extrabold text-[#161311] uppercase tracking-widest bg-[#FFC72C] border-2 border-[#161311] px-2.5 py-1 rounded-md shadow-[1.5px_1.5px_0px_#161311]">
          Módulo Administración
        </span>
      </div>

      <div className="text-center mb-6">
        <div className="w-12 h-12 bg-[#FF2D78] text-white border-2 border-[#161311] shadow-[2px_2px_0px_#161311] rounded-full flex items-center justify-center mx-auto mb-2.5">
          <KeyRound className="w-6 h-6 stroke-[2.5]" />
        </div>
        <h2 className="text-xl font-black text-[#161311] font-baloo">Acceso Administrativo</h2>
        <p className="text-xs text-gray-600 mt-1 font-medium font-space">
          Ingresa la contraseña para gestionar el sistema
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border-2 border-[#161311] text-[#E8291D] rounded-xl text-xs flex items-center gap-2 font-bold font-space">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 font-space">
        <div>
          <label htmlFor="admin-password" className="block text-xs font-bold text-[#161311] mb-1.5 uppercase tracking-wider">
            Contraseña de Administrador
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#161311]">
              <Lock className="h-4.5 w-4.5" />
            </div>
            <input
              type="password"
              id="admin-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full pl-10 pr-4 py-3 text-base rounded-xl sticker-input font-medium"
              placeholder="••••••••"
              autoFocus
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center bg-[#E8291D] hover:bg-red-700 text-white font-extrabold font-baloo text-base min-h-[48px] py-3 px-4 rounded-xl border-3 border-[#161311] shadow-[4px_4px_0px_#161311] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all disabled:opacity-50"
        >
          <span>{loading ? 'Verificando...' : 'Ingresar al Panel'}</span>
        </button>
      </form>
    </div>
  );
};
