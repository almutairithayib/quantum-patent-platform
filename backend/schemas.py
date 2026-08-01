from pydantic import BaseModel
from typing import List, Optional, Dict

class PatentRequest(BaseModel):
    title: str
    abstract: str
    persona: Optional[str] = 'researcher'

class Prediction(BaseModel):
    sector: str
    probability: float

class Explainability(BaseModel):
    summary: str
    keywords: List[str]

class SimilarPatent(BaseModel):
    id: str
    title: str
    company: str
    similarity: float

class AnalysisResponse(BaseModel):
    predictions: List[Prediction]
    explainability: Explainability
    similarPatents: List[SimilarPatent]
    insights: Dict[str, str]
