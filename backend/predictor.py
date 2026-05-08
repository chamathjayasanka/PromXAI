import numpy as np
import joblib
import tensorflow as tf

def load_model(model_path):
    return joblib.load(model_path)

def load_extractor(extractor_path="dnn_extractor.keras"):
    return tf.keras.models.load_model(extractor_path)

def load_baseline_model(path="model_baseline.pkl"):
    return joblib.load(path)

def make_prediction(model, input_data_scaled):
    return model.predict_proba(input_data_scaled)[:, 1]

def extract_dnn_features(extractor, input_data_scaled):
    """
    input_data_scaled: numpy array of shape (n, 11)
    returns: numpy array of shape (n, 64)
    """
    return extractor.predict(input_data_scaled, verbose=0)

def build_hybrid_features(extractor, input_data_scaled):
    """
    Concatenate raw scaled features + DNN extracted features → (n, 75)
    """
    dnn_feats = extract_dnn_features(extractor, input_data_scaled)
    return np.concatenate([input_data_scaled, dnn_feats], axis=1)