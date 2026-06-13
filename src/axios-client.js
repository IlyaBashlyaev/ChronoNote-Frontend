import axios_client from 'axios';

const axios = axios_client.create({
    baseURL: 'https://api.chrononote.test/api',
    withCredentials: true,
    headers: {'Accept': 'application/json'}
});

axios.interceptors.request.use(config => {
    const token = localStorage.getItem('ACCESS_TOKEN');
    if (token) config.headers.Authorization = 'Bearer ' + token;
    return config;
});

axios.interceptors.response.use(response => {
    return response;
}, error => {
    if (error.response) {
        const {response} = error;
        if (response.status === 401)
            localStorage.removeItem('ACCESS_TOKEN');
    }

    throw error;
});

export default axios;
