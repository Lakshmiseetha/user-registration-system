import { BASE } from '../api';

export default function UserView({ user, onClose }) {
  const rows = [
    ['Full name', user.fullName], ['Email', user.email], ['Mobile', user.mobile], ['Age', user.age],
    ['Date of birth', new Date(user.dob).toLocaleDateString()], ['Gender', user.gender],
    ['Country', user.country], ['State', user.state], ['Hobbies', user.hobbies.join(', ') || '—'],
    ['Address', user.address], ['Status', user.status],
    ['Registered', new Date(user.createdAt).toLocaleString()],
    ['Last modified', new Date(user.updatedAt).toLocaleString()],
  ];
  return (
    <div className="modal" onClick={onClose}>
      <div className="panel modal-box" onClick={(e) => e.stopPropagation()}>
        <img className="profile" src={BASE + user.profilePicture} alt={user.fullName} />
        <dl>{rows.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}</dl>
        <button className="btn primary" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
