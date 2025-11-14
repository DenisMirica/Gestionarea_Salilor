import axios from 'axios';

const API = `${import.meta.env.VITE_API_URL}/Sala`;

axios.defaults.withCredentials = true;

export const getSali = () => {
    return axios.get(`${API}`)
        .then(response => response.data)
        .catch(error => {
            throw error.response ? error.response.data : error;
        });
}

export const getSaliById = (id) => {
    return axios.get(`${API}/${id}`)
        .then(response => response.data)
        .catch(error => {
            throw error.response ? error.response.data : error;
        });
}