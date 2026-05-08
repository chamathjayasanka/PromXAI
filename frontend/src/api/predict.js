import axios from 'axios';

const BASE_URL = 'http://127.0.0.1:8000';

export const predictSingle = async (employeeData) => {
  const payload = {
    ...employeeData,
    no_of_trainings: parseInt(employeeData.no_of_trainings),
    age: parseInt(employeeData.age),
    previous_year_rating: parseFloat(employeeData.previous_year_rating),
    length_of_service: parseInt(employeeData.length_of_service),
    awards_won: parseInt(employeeData.awards_won),
    avg_training_score: parseInt(employeeData.avg_training_score),
  };
  const response = await axios.post(`${BASE_URL}/generate-insights`, payload);
  return response.data;
};

export const predictBulk = async (employees) => {
  const payload = employees.map((emp) => ({
    ...emp,
    no_of_trainings: parseInt(emp.no_of_trainings),
    age: parseInt(emp.age),
    previous_year_rating: parseFloat(emp.previous_year_rating),
    length_of_service: parseInt(emp.length_of_service),
    awards_won: parseInt(emp.awards_won),
    avg_training_score: parseInt(emp.avg_training_score),
  }));
  const response = await axios.post(`${BASE_URL}/predict-bulk`, payload);
  return response.data;
};

export const checkApiHealth = async () => {
  try {
    await axios.get(`${BASE_URL}/docs`, { timeout: 3000 });
    return true;
  } catch {
    return false;
  }
};
