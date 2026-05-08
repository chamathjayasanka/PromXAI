import { useState } from "react";
import axios from "axios";
import "../styles/predictionForm.css";

const PredictionForm = () => {
    const [formData, setFormData] = useState({
        department: "",
        education: "",
        gender: "",
        region: "",
        recruitment_channel: "",
        no_of_trainings: "",
        age: "",
        previous_year_rating: "",
        awards_won: "",
        avg_training_score: ""
    });

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handlePredict = async () => {
        setLoading(true);
        setResult(null);

        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/predict",
                formData
            );

            setResult(response.data);
        } catch (error) {
            alert("Prediction failed");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-wrapper">
            <div className="form-card">
                <h2>Employee Promotion Prediction</h2>

                <form className="form-grid">
                    
                    <select name="department" onChange={handleChange}>
                        <option value="" disabled selected>Department</option>
                        <option value="Operations">Operations</option>
                        <option value="Technology">Technology</option>
                        <option value="Sales & Marketing">Sales & Marketing</option>
                        <option value="HR">HR</option>
                    </select>

                    
                    <select name="education" onChange={handleChange}>
                        <option value="" disabled selected>Education</option>
                        <option value="Bachelor's">Bachelor's</option>
                        <option value="Master's & above">Master's & above</option>
                    </select>

                    
                    <select name="gender" onChange={handleChange}>
                        <option value="" disabled selected>Gender</option>
                        <option value="m">Male</option>
                        <option value="f">Female</option>
                    </select>

                    
                    <select name="recruitment_channel" onChange={handleChange}>
                        <option value="" disabled selected>Recruitment Channel</option>
                        <option value="sourcing">Sourcing</option>
                        <option value="referred">Referred</option>
                        <option value="other">Other</option>
                    </select>

                    
                    <select name="region" onChange={handleChange}>
                        <option value="" disabled selected>Region</option>
                        <option value="region_1">Region 1</option>
                        <option value="region_7">Region 7</option>
                        <option value="region_22">Region 22</option>
                    </select>

                    
                    <input
                        type="number"
                        name="length_of_service"
                        placeholder="Length of Service (years)"
                        onChange={handleChange}
                    />

                    
                    <input
                        type="number"
                        name="no_of_trainings"
                        placeholder="Number of Trainings"
                        onChange={handleChange}
                    />

                    
                    <input
                        type="number"
                        name="avg_training_score"
                        placeholder="Average Training Score"
                        onChange={handleChange}
                    />

                    
                    <input
                        type="number"
                        name="previous_year_rating"
                        placeholder="Previous Year Rating"
                        min="1"
                        max="5"
                        onChange={handleChange}
                    />

                    
                    <input
                        type="number"
                        name="awards_won"
                        placeholder="Awards Won (0 or 1)"
                        min="0"
                        max="1"
                        onChange={handleChange}
                    />


                    <button
                        type="button"
                        className="predict-btn"
                        onClick={handlePredict}
                        disabled={loading}
                    >
                        {loading ? "Predicting..." : "Predict Promotion"}
                    </button>
                </form>

                
                {result && (
                    <div className="result-card">
                        <h3>
                            Prediction:{" "}
                            {result.prediction === 1 ? "Promoted" : "Not Promoted"}
                        </h3>
                        <p>Probability: {(result.probability * 100).toFixed(2)}%</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PredictionForm;
