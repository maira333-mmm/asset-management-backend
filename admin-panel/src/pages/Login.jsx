import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useLoginMutation } from '../features/auth/authApi';
import { setCredentials } from '../features/auth/authSlice';
import Brand from '../components/brand/Brand';
import { fieldClass, Label } from '../components/ui/Input';
import { IconEye, IconEyeOff, IconWarning } from '../components/ui/icons';

const BARS = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 1, 2, 3];

const AssetTagCard = () => (
  <div className="w-85 -rotate-2 rounded-[10px] bg-white p-5 font-mono text-[#1A2233] shadow-[0_24px_48px_rgba(0,0,0,0.28)]">
    <div className="flex justify-between text-[10px] tracking-[0.12em] opacity-60">
      <span>PROPERTY OF TECH AVENUE</span>
      <span>DO NOT REMOVE</span>
    </div>
    <p className="mt-3 text-[26px] font-semibold tracking-[0.04em]">DELL-LAP-100</p>
    <p className="font-sans text-[13px] opacity-80">Dell Latitude · Laptop · IT Department</p>
    <div className="mt-4 flex h-10 gap-0.75">
      {BARS.map((w, i) => (
        <span key={i} className="bg-[#111]" style={{ width: w * 1.6 }} />
      ))}
    </div>
    <div className="mt-4 flex justify-between text-[11px] opacity-60">
      <span>Head Office · Room 101</span>
      <span>SN-DELL-100</span>
    </div>
  </div>
);

const FACTS = [
  ['Modules', '8'],
  ['User roles', '7'],
  ['Sign-in', 'JWT'],
];

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading: loginLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!errorMsg) return;
    const timer = setTimeout(() => setErrorMsg(''), 3000);
    return () => clearTimeout(timer);
  }, [errorMsg]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const form = e.currentTarget;
    const formData = new FormData(form);
    const email = formData.get('email')?.toString().trim().toLowerCase() || '';
    const password = formData.get('password')?.toString() || '';

    const hasCapital = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (!hasCapital || !hasNumber || !hasSpecial) {
      setErrorMsg('Password must include a capital letter, a number, and a special character.');
      return;
    }

    try {
      const result = await login({ email, password }).unwrap();

      if (!result.token) {
        setErrorMsg('Login failed: No token received.');
        return;
      }

      dispatch(
        setCredentials({
          token: result.token,
          role: result.role || 'Employee',
          employee_id: result.employee_id,
          department_id: result.department_id,
          manager_id: result.manager_id,
          asset_admin_id: result.asset_admin_id,
        })
      );

      form.reset();
      const userRole = result.role || 'Employee';

      if (userRole === 'Super Admin' || userRole === 'Admin') {
        navigate('/admin/dashboard');
      } else if (userRole === 'Asset Admin' || userRole === 'Reporting Manager') {
        navigate('/asset-admin/dashboard');
      } else if (userRole === 'Manager') {
        navigate('/manager/dashboard');
      } else if (userRole === 'Procurement') {
        navigate('/procurement/dashboard');
      } else if (userRole === 'Finance Manager') {
        navigate('/finance/dashboard');
      } else if (userRole === 'Senior Management') {
        navigate('/senior-management/dashboard');
      } else {
        navigate('/employee/dashboard');
      }
    } catch (err) {
      const msg =
        err?.data?.errors?.[0]?.msg ||
        err?.data?.message ||
        err?.data?.error ||
        err?.error ||
        err?.message ||
        'Invalid email or password.';
      setErrorMsg(msg);
    }
  };

  return (
    <div className="flex min-h-screen bg-canvas">
      <section className="hidden flex-[1_1_52%] flex-col justify-between bg-sidebar px-14 py-10 text-sidebar-ink md:flex">
        <Brand className="w-64" />
        <div>
          <h2 className="max-w-120 text-[40px] leading-[1.15] lg:text-[46px]">
            Know where every asset is, and who is using it.
          </h2>
          <p className="mt-5 max-w-117.5 leading-relaxed text-sidebar-ink/80">
            Track laptops, furniture and equipment across every department, with requests, approvals, returns and
            fines in one place.
          </p>
          <div className="mt-10">
            <AssetTagCard />
          </div>
        </div>
        <div className="flex gap-12 border-t border-sidebar-ink/15 pt-6">
          {FACTS.map(([label, value]) => (
            <div key={label}>
              <p className="text-[12.5px] text-sidebar-ink/65">{label}</p>
              <p className="font-heading text-[26px]">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid flex-[1_1_48%] place-items-center px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-100">
          <div className="mb-8 rounded-xl bg-sidebar p-4 md:hidden">
            <Brand compact showTagline={false} />
          </div>

          <h1 className="text-[36px] leading-tight text-ink">Sign in</h1>
          <p className="mt-2 mb-7 text-muted">Use your work email to open your asset register.</p>

          <Label htmlFor="email">Work email</Label>
          <input
            id="email"
            type="email"
            name="email"
            autoComplete="email"
            autoFocus
            required
            placeholder="name@techavenue.com"
            className={`${fieldClass} mb-5 h-11.5`}
          />

          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className={`${fieldClass} h-11.5 pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-muted hover:bg-canvas hover:text-ink"
            >
              {showPassword ? <IconEyeOff size={19} /> : <IconEye size={19} />}
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-danger/25 bg-danger/8 px-3.5 py-3 text-sm text-danger"
            >
              <IconWarning size={18} className="mt-px" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loginLoading}
            className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-brand text-[15px] font-semibold text-brand-ink shadow-sm transition-colors hover:bg-brand-hover disabled:opacity-60"
          >
            {loginLoading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              'Sign in'
            )}
          </button>

          <p className="mt-5 text-center text-[13px] text-muted">
            Accounts are created by an administrator from the Employees page.
          </p>
        </form>
      </section>
    </div>
  );
};

export default Login;