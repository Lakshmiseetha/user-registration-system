import { BASE } from '../api';

export default function UserTable({ users, onView, onEdit, onDelete, onToggle }) {
  if (!users.length) return <div className="panel empty">No users found. Register one to get started.</div>;
  return (
    <div className="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>Photo</th><th>Name</th><th>Email</th><th>Mobile</th><th>Gender</th>
            <th>Age</th><th>Country</th><th>Registered</th><th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td><img className="avatar" src={BASE + u.profilePicture} alt={u.fullName} /></td>
              <td>{u.fullName}</td>
              <td>{u.email}</td>
              <td>{u.mobile}</td>
              <td>{u.gender}</td>
              <td>{u.age}</td>
              <td>{u.country}</td>
              <td>{new Date(u.createdAt).toLocaleDateString()}</td>
              <td><span className={'badge ' + u.status.toLowerCase()}>{u.status}</span></td>
              <td className="actions">
                <button className="btn sm" onClick={() => onView(u)}>View</button>
                <button className="btn sm" onClick={() => onEdit(u)}>Edit</button>
                <button className="btn sm" onClick={() => onToggle(u)}>{u.status === 'Active' ? 'Deactivate' : 'Activate'}</button>
                <button className="btn sm danger" onClick={() => onDelete(u)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
