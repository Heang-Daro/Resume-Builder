import axios from 'axios'

import { API_PATHS, BASE_URL } from './apiUrl'
const axiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 30000,
    headers: { }
})
axiosInstance.interceptors.request.use(
    (config) => {
        const accessToken = localStorage.getItem('token')
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`
        }
        return config;
    },
    (error) => {
        return Promise.reject(error)
    })
axiosInstance.interceptors.response.use(
    (response)=>{
        return response;
    },
    (error)=>{
        if(error.response)
        {

            if(error.response.status === 401){
                window.location.href='/'
            }
            else if(error.response.status===500){
                console.error("Server error")
            }
        }
        else if(error.code === "ECONNABORTED"){
            console.error("Request timeout ")
        }
        return Promise.reject(error)
    }
)
export default axiosInstance