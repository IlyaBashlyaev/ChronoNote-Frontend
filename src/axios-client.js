import axios from 'axios';

const axios_client = axios.create({
    baseURL: 'https://api.chrononote.test/api',
    withCredentials: true,
    headers: {'Accept': 'application/json'}
});

axios_client.interceptors.request.use(config => {
    const token = localStorage.getItem('ACCESS_TOKEN');
    if (token) config.headers.Authorization = 'Bearer ' + token;
    return config;
});

axios_client.interceptors.response.use(response => {
    return response;
}, error => {
    if (error.response) {
        const {response} = error;
        if (response.status === 401)
            localStorage.removeItem('ACCESS_TOKEN');
    }

    throw error;
});

export default axios_client;
