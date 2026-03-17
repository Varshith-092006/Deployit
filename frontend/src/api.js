import axios from 'axios';

const API_URL = 'http://localhost:8000';

const api = axios.create({
    baseURL: API_URL,
});

export const login = async (email, password) => {
    const res = await api.post('/users/login', { email, password });
    return res.data;
};

export const signup = async (name, email, password) => {
    const res = await api.post('/users/signup', { name, email, password });
    return res.data;
};

export const getProfile = async (email) => {
    const res = await api.get(`/users/profile/${email}`);
    return res.data;
};

export const uploadResume = async (userId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post(`/resume/upload?user_id=${userId}`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return res.data;
};

export const getMatches = async (userId) => {
    const res = await api.post(`/match/${userId}`);
    return res.data;
};

export default api;
