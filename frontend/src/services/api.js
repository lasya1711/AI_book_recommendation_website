// C:\Users\Ravi\Lasya_projects\CarpeLibro\frontend\src\services\api.js
import axios from "axios";

// const API_URL = process.env.REACT_APP_BACKEND_URL;
const API_URL = "http://127.0.0.1:8000";

export const register = async (email, password, name) => {
    return await axios.post(`${API_URL}/auth/register`, { email, password, name });
};

export const login = (email, password) => {
    return axios.post(`${API_URL}/auth/login`, { email, password });
};

export const fetchBooks = (query) => {
    return axios.get(`${API_URL}/books/search?query=${query}`);
    // return axios.get(`https://www.googleapis.com/books/v1/volumes?q=${query}`);
};

export const getRecommendations = (title) => {
    return axios.get(`${API_URL}/recommendations?title=${title}`);
};

export const addFavorite = (userId, bookId) => {
    return axios.post(`${API_URL}/favorites`, { userId, bookId });
};

export const moderateComment = (comment) => {
    return axios.post(`${API_URL}/moderate`, { comment });
};
