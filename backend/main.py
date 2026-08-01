from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from schemas import PatentRequest, AnalysisResponse
from services.ml_service import ml_service

app = FastAPI(title="Quantum Patent Intelligence API", version="1.0.0")

# Configure CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Quantum Patent API is running"}

@app.post("/api/analyze", response_model=AnalysisResponse)
async def analyze_patent(request: PatentRequest):
    """
    Analyzes a patent and returns classifications and similar patents.
    """
    result = await ml_service.analyze_patent(
        title=request.title, 
        abstract=request.abstract, 
        persona=request.persona
    )
    return result

@app.get("/api/explorer")
async def get_explorer_clusters(
    sector: str = Query(None, description="Filter by sector"),
    status: str = Query(None, description="Filter by patent status")
):
    """
    Returns 2D clustered data for the Explorer scatter plot.
    """
    data = await ml_service.get_clusters(sector=sector, status=status)
    return data

# Entry point for running the app directly
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
