import numpy as np
import pandas as pd
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from typing import List

from employee import Employee
from interpreter import explain_prediction
from predictor import load_model, load_extractor, load_baseline_model, make_prediction, build_hybrid_features
from preprocessor import preprocess, prepare_input_data, encode_features

load_dotenv()

app = FastAPI(
    title="PromxAI-API",
    description="An API for predicting employee promotions and providing insights into the factors influencing the prediction.",
)

origins = [
    "http://localhost",
    "http://localhost:4200",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Load all artifacts once at startup ──────────────────────────────────────
model     = load_model("model2.pkl")
extractor = load_extractor("dnn_extractor.keras")
xgb_baseline   = load_baseline_model("model_baseline.pkl")

_scaler, _X_train, _X_test, _y_train, _y_test = preprocess()
_X_train_np       = _X_train.values                          # (n, 11)
_X_train_combined = build_hybrid_features(extractor, _X_train_np)  # (n, 75)

# Pre-build combined training features for SHAP background
# _X_train is a pandas DataFrame from StandardScaler with set_output("pandas")
_X_train_combined = build_hybrid_features(extractor, _X_train.values)

RAW_FEATURE_NAMES = [
    "department", "region", "education", "gender",
    "recruitment_channel", "no_of_trainings", "age",
    "previous_year_rating", "length_of_service",
    "awards_won", "avg_training_score"
]


def _prepare_scaled(employee: Employee) -> np.ndarray:
    """Shared helper: raw Employee → scaled numpy array (1, 11)"""
    input_data    = prepare_input_data(employee)
    input_data_df = pd.DataFrame.from_dict(input_data)
    input_data_df = encode_features(input_data_df)
    return _scaler.transform(input_data_df)          # shape (1, 11)


@app.post("/generate-insights")
def generate_insights(employee: Employee):
    scaled   = _prepare_scaled(employee)                        # (1, 11)
    combined = build_hybrid_features(extractor, scaled)         # (1, 75)

    prediction_result = make_prediction(model, combined)

    # Pass both models + all feature views to the interpreter
    shap_urls = explain_prediction(
        model_baseline=xgb_baseline,        # raw XGBoost — load alongside hybrid
        model_hybrid=model,                 # hybrid XGBoost
        extractor=extractor,
        X_train_raw=_X_train_np,
        X_train_combined=_X_train_combined,
        input_scaled=scaled,
        input_combined=combined,
        feature_names_raw=RAW_FEATURE_NAMES,
        _y_train_ref=[_y_train],            # wrapped in list to avoid mutation
    )
    return {
        "employee_details":      employee,
        "promotion_probability": np.round(prediction_result.item(), 2),
        "promotion_result":      "Yes" if prediction_result > 0.5 else "No",
        "factor_interpretation": {
            "raw_features":      shap_urls["raw"],
            "dnn_features":      shap_urls["dnn"],
            "combined_features": shap_urls["combined"],
        },
    }


@app.post("/predict-bulk")
def predict_bulk(employees: List[Employee]):
    results = []
    for emp in employees:
        scaled   = _prepare_scaled(emp)
        combined = build_hybrid_features(extractor, scaled)
        prediction_result = make_prediction(model, combined)
        results.append({
            "employee_details":      emp.dict(),
            "promotion_probability": np.round(prediction_result.item(), 2),
            "promotion_result":      "Yes" if prediction_result > 0.5 else "No",
        })
    return results