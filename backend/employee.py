from pydantic import BaseModel


class Employee(BaseModel):
    department: str
    region: str
    education: str
    gender: str
    recruitment_channel: str
    no_of_trainings: int
    age: int
    previous_year_rating: float
    length_of_service: int
    awards_won: int
    avg_training_score: int
    

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "department": "Sales & Marketing",
                    "region": "region_7",
                    "education": "Master's & above",
                    "gender": "m",
                    "recruitment_channel": "sourcing",
                    "no_of_trainings": 3,
                    "age": 35,
                    "previous_year_rating": 4.5,
                    "length_of_service": 3,
                    "awards_won": 0,
                    "avg_training_score": 75
                }
            ]
        }
    }