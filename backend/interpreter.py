import os
import cloudinary, cloudinary.api, cloudinary.uploader
import matplotlib
import matplotlib.pyplot as plt
import shap
import numpy as np
import pandas as pd

matplotlib.use('Agg')


def explain_prediction(
    model_baseline,        # XGBoost trained on raw 11 features
    model_hybrid,          # XGBoost trained on combined 75 features
    extractor,             # DNN feature extractor
    X_train_raw,           # np.ndarray (n, 11) — raw scaled training data
    X_train_combined,      # np.ndarray (n, 75) — combined training data
    input_scaled,          # np.ndarray (1, 11) — raw scaled input
    input_combined,        # np.ndarray (1, 75) — combined input
    feature_names_raw,     # list of 11 raw feature names
    _y_train_ref,   
):
    cloudinary.config(
        cloud_name=os.getenv("CLOUD_NAME"),
        api_key=os.getenv("API_KEY"),
        api_secret=os.getenv("API_SECRET"),
    )

    urls = {}

    # ── Plot 1: Raw features (11) ──────────────────────────────────────────
    urls["raw"] = _shap_plot_and_upload(
        model=model_baseline,
        background=np.median(X_train_raw, axis=0).reshape(1, -1),
        input_data=input_scaled,
        feature_names=feature_names_raw,
        title="SHAP — Raw Features (11)",
        filename="shap_raw.png",
    )

    # ── Plot 2: DNN extracted features (64) ───────────────────────────────
    X_train_dnn = X_train_combined[:, 11:]          # slice out the 64 DNN cols
    input_dnn   = input_combined[:, 11:]

    # Build a small wrapper so XGBoost only sees 64 features
    from xgboost import XGBClassifier
    xgb_dnn_only = XGBClassifier(eval_metric="logloss", random_state=42)
    xgb_dnn_only.fit(X_train_dnn, _y_train_ref[0])  # see note below

    dnn_feature_names = [f"dnn_feat_{i}" for i in range(64)]
    urls["dnn"] = _shap_plot_and_upload(
        model=xgb_dnn_only,
        background=np.median(X_train_dnn, axis=0).reshape(1, -1),
        input_data=input_dnn,
        feature_names=dnn_feature_names,
        title="SHAP — DNN Extracted Features (64)",
        filename="shap_dnn.png",
    )

    # ── Plot 3: Combined features (75) ────────────────────────────────────
    combined_feature_names = feature_names_raw + dnn_feature_names
    urls["combined"] = _shap_plot_and_upload(
        model=model_hybrid,
        background=np.median(X_train_combined, axis=0).reshape(1, -1),
        input_data=input_combined,
        feature_names=combined_feature_names,
        title="SHAP — Combined Features (75)",
        filename="shap_combined.png",
    )

    return urls   # {"raw": "...", "dnn": "...", "combined": "..."}


def _shap_plot_and_upload(model, background, input_data, feature_names, title, filename):
    """Helper — build SHAP bar plot, upload to Cloudinary, return URL."""
    f = lambda x: model.predict_proba(x)[:, 1]

    explainer        = shap.Explainer(f, background)
    pred_shap_values = explainer(input_data)

    # Attach feature names so the bar chart labels are readable
    pred_shap_values.feature_names = feature_names

    fig, ax = plt.subplots(figsize=(10, 6))
    shap.plots.bar(pred_shap_values[0], show=False, ax=ax)
    ax.set_title(title, fontsize=13, fontweight='bold', pad=12)
    plt.tight_layout()
    plt.savefig(filename, dpi=150, bbox_inches='tight')
    plt.close()

    result = cloudinary.uploader.upload(filename)
    url    = result.get("url")
    os.remove(filename)
    print(f"✅ Uploaded: {title} → {url}")
    return url