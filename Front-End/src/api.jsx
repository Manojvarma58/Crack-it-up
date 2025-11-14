import axios from "axios";

const API_BASE_URL = "https://crackitup-2-0.onrender.com/api";  // Ensure this is your backend URL

export const registerContestant = async (data) => {
  return await axios.post(`${API_BASE_URL}/contestant/register`, data);
};

export const submitContest = async (data) => {
  return await axios.post(`${API_BASE_URL}/contestant/submit`, data);
};

export const getLeaderboard = async () => {
  return await axios.get(`${API_BASE_URL}/contestant/leaderboard`);
};

export const fetchQuestions = async () => {
  return await axios.get(`${API_BASE_URL}/admin/questions`);
};
