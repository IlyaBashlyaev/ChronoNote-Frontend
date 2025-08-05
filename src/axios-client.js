import axios from 'axios';

const axiosClient = axios.create({
    baseURL: 'https://api.chrononote.app/api',
    withCredentials: true,
    headers: {'Accept': 'application/json'}
});

axiosClient.interceptors.request.use(config => {
    const token = localStorage.getItem('ACCESS_TOKEN');
    if (token) config.headers.Authorization = 'Bearer ' + token;
    return config;
});

axiosClient.interceptors.response.use(response => {
    return response;
}, error => {
    const {response} = error;
    if (response.status === 401)
        localStorage.removeItem('ACCESS_TOKEN');
    throw error;
});

export default axiosClient;
