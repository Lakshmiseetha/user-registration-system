import axios from 'axios';
export const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const http = axios.create({ baseURL: BASE + '/api/users' });

export const getUsers = (params) => http.get('/', { params }).then((r) => r.data);
export const getUser = (id) => http.get('/' + id).then((r) => r.data);
export const createUser = (fd) => http.post('/', fd).then((r) => r.data);
export const updateUser = (id, fd) => http.put('/' + id, fd).then((r) => r.data);
export const toggleStatus = (id) => http.patch(`/${id}/status`).then((r) => r.data);
export const deleteUser = (id) => http.delete('/' + id).then((r) => r.data);
