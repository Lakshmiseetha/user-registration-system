import { useEffect, useState, useCallback } from 'react';
import { getUsers, getUser, deleteUser, toggleStatus } from './api';
import UserForm from './components/UserForm';
import UserTable from './components/UserTable';
import UserView from './components/UserView';

export default function App() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null); // { type, text }
  const [mode, setMode] = useState('list'); // list | form
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);

  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg(null), 3500); };

  const load = useCallback(async () => {
    setLoading(true);
    try { setUsers(await getUsers({ search, status })); }
    catch { flash('err', 'Could not load users. Is the API running?'); }
    finally { setLoading(false); }
  }, [search, status]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const act = async (fn, okText) => {
    try { await fn(); flash('ok', okText); load(); }
    catch (e) { flash('err', e.response?.data?.message || 'Something went wrong'); }
  };

  const onView = async (u) => { try { setViewing(await getUser(u._id)); } catch { flash('err', 'Could not load user'); } };
  const onEdit = (u) => { setEditing(u); setMode('form'); };
  const onDelete = (u) => window.confirm(`Delete ${u.fullName}? This cannot be undone.`) && act(() => deleteUser(u._id), 'User deleted');
  const onToggle = (u) => act(() => toggleStatus(u._id), `User ${u.status === 'Active' ? 'deactivated' : 'activated'}`);
  const onSaved = (_u, text) => { flash('ok', text); setMode('list'); setEditing(null); load(); };

  return (
    <div className="container">
      <header>
        <h1>User registration</h1>
        {mode === 'list' && (
          <button className="btn primary" onClick={() => { setEditing(null); setMode('form'); }}>Register user</button>
        )}
      </header>

      {msg && <div className={'alert ' + msg.type}>{msg.text}</div>}

      {mode === 'form' ? (
        <UserForm user={editing} onSaved={onSaved} onCancel={() => { setMode('list'); setEditing(null); }} />
      ) : (
        <>
          <div className="filters">
            <input type="search" placeholder="Search by name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
          {loading ? <div className="panel empty">Loading users…</div>
            : <UserTable users={users} onView={onView} onEdit={onEdit} onDelete={onDelete} onToggle={onToggle} />}
        </>
      )}
      {viewing && <UserView user={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
