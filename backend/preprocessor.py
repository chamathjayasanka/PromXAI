import pandas as pd
from imblearn.over_sampling import SMOTE
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

def load_data(file_path):
    df = pd.read_csv(file_path)
    return df

def rename_columns(df):
    df = df.rename(columns={'awards_won?': 'awards_won'})
    return df

def encode_features(df):
    df['department'] = df['department'].map({
    'Sales & Marketing': 0,
    'Operations': 1,
    'Technology': 2,
    'Procurement': 3,
    'Analytics': 4,
    'Finance': 5,
    'HR': 6,
    'Legal': 7,
    'R&D': 8,

    })
    # Label Encoding gender
    df['gender'] = df['gender'].map({
        'm': 0,
        'f': 1
    })

    # Label Encoding education
    df['education'] = df['education'].map({
        "Bachelor's": 0,
        "Master's & above": 1,
        'Below Secondary': 2
    })


    # Label Encoding recruitment_channel
    df['recruitment_channel'] = df['recruitment_channel'].map({
        'other': 0,
        'sourcing': 1,
        'referred': 2
    })


    # Label Encoding region
    df['region'] = df['region'].map({
        'region_2': 0,
        'region_22': 1,
        'region_7': 2,
        'region_15': 3,
        'region_13': 4,
        'region_26': 5,
        'region_31': 6,
        'region_4': 7,
        'region_27': 8,
        'region_16': 9,
        'region_28': 10,
        'region_11': 11,
        'region_23': 12,
        'region_29': 13,
        'region_32': 14,
        'region_19': 15,
        'region_20': 16,
        'region_14': 17,
        'region_25': 18,
        'region_17': 19,
        'region_5': 20,
        'region_6': 21,
        'region_30': 22,
        'region_8': 23,
        'region_10': 24,
        'region_1': 25,
        'region_24': 26,
        'region_12': 27,
        'region_9': 28,
        'region_21': 29,
        'region_3': 30,
        'region_34': 31,
        'region_33': 32,
        'region_18': 33
    })
    return df

def create_train_test_split(X, y):
    sm = SMOTE(random_state=42)
    X_res, y_res = sm.fit_resample(X, y)

    X_train, X_test, y_train, y_test = train_test_split(X_res, y_res, test_size=0.2, random_state=42)
    return X_train, X_test, y_train, y_test

def scale_features(X_train, X_test):
    scaler = StandardScaler().set_output(transform="pandas")
    X_train = scaler.fit_transform(X_train)
    X_test = scaler.transform(X_test)
    return X_train, X_test, scaler

def prepare_input_data(employee):
    input_data = {
        
        "department": [employee.department],
        "region": [employee.region],
        "education": [employee.education],
        "gender": [employee.gender],
        "recruitment_channel": [employee.recruitment_channel],
        "no_of_trainings": [employee.no_of_trainings],
        "age": [employee.age],
        "previous_year_rating": [employee.previous_year_rating],
        "length_of_service": [employee.length_of_service],
        "awards_won?": [employee.awards_won],
        "avg_training_score": [employee.avg_training_score]
    }
    return input_data 

def preprocess():
    # Dataset Loading and cleaning
    df = load_data("Employee_promotion.csv")
    df.drop('employee_id', axis=1, inplace=True)
    df = df.dropna(subset=['education', 'previous_year_rating'])

    # Encoding categorical features
    df = encode_features(df)

    # Creating dependent variable and independent variables
    X = df.drop("is_promoted", axis=1)
    y = df["is_promoted"]

    # Train-Test Split
    X_train, X_test, y_train, y_test = create_train_test_split(X, y)

    # Feature Scaling
    X_train, X_test, scaler = scale_features(X_train, X_test)

    return scaler, X_train, X_test, y_train, y_test