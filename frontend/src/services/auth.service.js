import axios from 'axios';

const API = `${import.meta.env.VITE_API_URL}/Auth`;

axios.defaults.withCredentials = true;

export const register = (email,parola,telefon,nume) => {
    return axios.post(`${API}/register`, {
        email,
        parola,
        telefon,
        nume
    })
    .then(response => response.data)
    .catch(error => {
        throw error.response ? error.response.data : error;
    });
    }

export const login = (email, parola) => {
    return axios.post(`${API}/login`, {
        email,
        parola
    })
    .then(response => response.data)
    .catch(error => {
        throw error.response ? error.response.data : error;
    });
}
