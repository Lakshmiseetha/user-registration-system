import { useState } from 'react';
import { createUser, updateUser, BASE } from '../api';
import { COUNTRIES, HOBBIES } from '../data';

const empty = {
  fullName: '', email: '', password: '', confirmPassword: '', mobile: '', age: '', dob: '',
  gender: '', country: '', state: '', hobbies: [], address: '', terms: false,
};

function validate(f, file, isEdit) {
  const e = {};
  if (f.fullName.trim().length < 3) e.fullName = 'Full name must be at least 3 characters';
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email address';
  if (!isEdit || f.password) {
    if (!/^(?=.*[A-Za-z])(?=.*\d).{6,}$/.test(f.password)) e.password = 'Use 6+ characters with a letter and a number';
    if (f.password !== f.confirmPassword) e.confirmPassword = 'Passwords do not match';
  }
  if (!/^\d{10}$/.test(f.mobile)) e.mobile = 'Enter a 10-digit mobile number';
  const age = Number(f.age);
  if (!Number.isInteger(age) || age < 18 || age > 100) e.age = 'Age must be between 18 and 100';
  if (!f.dob || new Date(f.dob) > new Date()) e.dob = 'Enter a valid date of birth in the past';
  if (!f.gender) e.gender = 'Select a gender';
  if (!f.country) e.country = 'Select a country';
  if (!f.state) e.state = 'Select a state';
  if (f.address.trim().length < 5) e.address = 'Enter your address';
  if (!isEdit && !file) e.profilePicture = 'Profile picture is required';
  if (file && !['image/jpeg', 'image/png'].includes(file.type)) e.profilePicture = 'Only JPG or PNG allowed';
  else if (file && file.size > 2 * 1024 * 1024) e.profilePicture = 'Image must be 2MB or smaller';
  if (!f.terms) e.terms = 'You must accept the terms';
  return e;
}

function Field({ label, error, children }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default function UserForm({ user, onSaved, onCancel }) {
  const isEdit = !!user;
  const initial = isEdit
    ? { ...empty, ...user, password: '', confirmPassword: '', dob: user.dob?.slice(0, 10), terms: true }
    : empty;
  const [f, setF] = useState(initial);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [apiError, setApiError] = useState('');

  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const toggleHobby = (h) => set('hobbies', f.hobbies.includes(h) ? f.hobbies.filter((x) => x !== h) : [...f.hobbies, h]);

  const reset = () => { setF(initial); setFile(null); setErrors({}); setApiError(''); };

  const submit = async (ev) => {
    ev.preventDefault();
    setApiError('');
    const errs = validate(f, file, isEdit);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const fd = new FormData();
    ['fullName', 'email', 'password', 'confirmPassword', 'mobile', 'age', 'dob', 'gender', 'country', 'state', 'address', 'terms']
      .forEach((k) => fd.append(k, f[k]));
    f.hobbies.forEach((h) => fd.append('hobbies', h));
    if (file) fd.append('profilePicture', file);

    setBusy(true);
    try {
      const saved = isEdit ? await updateUser(user._id, fd) : await createUser(fd);
      onSaved(saved, isEdit ? 'User updated successfully' : 'User registered successfully');
    } catch (err) {
      const d = err.response?.data;
      if (d?.errors) setErrors(d.errors);
      setApiError(d?.message || 'Could not reach the server. Is the API running?');
    } finally { setBusy(false); }
  };

  return (
    <form className="panel form" onSubmit={submit} noValidate>
      <h2>{isEdit ? 'Edit user' : 'Register a user'}</h2>
      {apiError && <div className="alert err">{apiError}</div>}

      <Field label="Full name" error={errors.fullName}>
        <input type="text" value={f.fullName} onChange={(e) => set('fullName', e.target.value)} />
      </Field>
      <Field label="Email address" error={errors.email}>
        <input type="email" value={f.email} onChange={(e) => set('email', e.target.value)} />
      </Field>
      <Field label={isEdit ? 'New password (leave blank to keep)' : 'Password'} error={errors.password}>
        <input type="password" value={f.password} onChange={(e) => set('password', e.target.value)} />
      </Field>
      <Field label="Confirm password" error={errors.confirmPassword}>
        <input type="password" value={f.confirmPassword} onChange={(e) => set('confirmPassword', e.target.value)} />
      </Field>
      <Field label="Mobile number" error={errors.mobile}>
        <input type="tel" maxLength={10} value={f.mobile} onChange={(e) => set('mobile', e.target.value)} />
      </Field>
      <Field label="Age" error={errors.age}>
        <input type="number" value={f.age} onChange={(e) => set('age', e.target.value)} />
      </Field>
      <Field label="Date of birth" error={errors.dob}>
        <input type="date" value={f.dob} onChange={(e) => set('dob', e.target.value)} />
      </Field>
      <Field label="Gender" error={errors.gender}>
        <div className="row">
          {['Male', 'Female', 'Other'].map((g) => (
            <label key={g} className="inline">
              <input type="radio" name="gender" checked={f.gender === g} onChange={() => set('gender', g)} /> {g}
            </label>
          ))}
        </div>
      </Field>
      <Field label="Country" error={errors.country}>
        <select value={f.country} onChange={(e) => setF({ ...f, country: e.target.value, state: '' })}>
          <option value="">Select country</option>
          {Object.keys(COUNTRIES).map((c) => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="State" error={errors.state}>
        <select value={f.state} onChange={(e) => set('state', e.target.value)} disabled={!f.country}>
          <option value="">Select state</option>
          {(COUNTRIES[f.country] || []).map((s) => <option key={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Hobbies and interests">
        <div className="row">
          {HOBBIES.map((h) => (
            <label key={h} className="inline">
              <input type="checkbox" checked={f.hobbies.includes(h)} onChange={() => toggleHobby(h)} /> {h}
            </label>
          ))}
        </div>
      </Field>
      <Field label="Profile picture (JPG or PNG, up to 2MB)" error={errors.profilePicture}>
        <input type="file" accept="image/png,image/jpeg" onChange={(e) => setFile(e.target.files[0] || null)} />
        {isEdit && !file && <img className="thumb" src={BASE + user.profilePicture} alt="Current" />}
      </Field>
      <Field label="Address" error={errors.address}>
        <textarea rows={3} value={f.address} onChange={(e) => set('address', e.target.value)} />
      </Field>
      <Field error={errors.terms}>
        <label className="inline">
          <input type="checkbox" checked={f.terms} onChange={(e) => set('terms', e.target.checked)} /> I accept the terms and conditions
        </label>
      </Field>

      <div className="row">
        <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : isEdit ? 'Update user' : 'Register'}</button>
        <button type="button" className="btn" onClick={reset} disabled={busy}>Reset</button>
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
