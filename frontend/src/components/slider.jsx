import React from 'react'
import './../styles/slider.css'

function Slider({ label, min, max, step, initialValue }) {
    const [value, setValue] = useState(initialValue);

    const handleChange = (event) => {
        
        setValue(parseFloat(event.target.value));
    };
    return (
        <div className="slider-container">
            <label>{label} - {value}%</label>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={handleChange}
                className="custom-slider"
                
                style={{ '--progress-percent': `${percentage}%` }}
            />
        </div>
    )
}

export default Slider