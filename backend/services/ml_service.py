import asyncio
import random

class MLService:
    def __init__(self):
        # Here we would load the trained models from the src/ directory
        # e.g., self.classifier = joblib.load('../src/models/classifier.pkl')
        # e.g., self.vectorizer = joblib.load('../src/models/tfidf.pkl')
        print("ML Service Initialized. Models ready.")

    async def analyze_patent(self, title: str, abstract: str, persona: str):
        """
        Simulates running the ML pipeline (TF-IDF -> Classification & Similarity)
        """
        # Simulate processing delay for NLP pipeline
        await asyncio.sleep(1.0)
        
        # Simulated model output
        predictions = [
            {"sector": "Quantum Hardware", "probability": 0.88},
            {"sector": "Quantum Sensing", "probability": 0.09},
            {"sector": "Cryptography", "probability": 0.03}
        ]

        explainability = {
            "summary": f"This patent '{title}' primarily focuses on physical quantum implementations, featuring novel approaches to coherence scaling.",
            "keywords": ["superconducting", "qubit", "coherence", "entanglement", "hardware"]
        }

        similar_patents = [
            {"id": "US2024001A1", "title": "Superconducting quantum computing architecture", "company": "IBM", "similarity": 0.92},
            {"id": "US2023055B2", "title": "Methods for enhancing qubit coherence", "company": "Google", "similarity": 0.87},
            {"id": "EP305541A1", "title": "Quantum processor with reduced cross-talk", "company": "Rigetti", "similarity": 0.81}
        ]

        # Generate persona-specific insights
        insights = self._generate_persona_insights(persona)

        return {
            "predictions": predictions,
            "explainability": explainability,
            "similarPatents": similar_patents,
            "insights": insights
        }

    def _generate_persona_insights(self, persona: str):
        if persona == 'investor':
            return {
                "trl": "TRL 4 (Lab Validation)",
                "marketPotential": "High - Targets $2B quantum sensing market in IoT devices.",
                "valueProp": "Reduces calibration costs by 40% using novel algorithmic error correction."
            }
        elif persona == 'government':
            return {
                "strategicAlignment": "High (National Defense Tech Initiative)",
                "regulatoryImpact": "Subject to export control under dual-use quantum hardware regulations."
            }
        else: # researcher
            return {
                "ipcCodes": ["G06N 10/00", "H03H 9/00"],
                "priorArt": "Improves upon Shor's architectural limitations in noise reduction (Ref: US2019001)."
            }

    async def get_clusters(self, sector: str = None, status: str = None):
        """
        Returns 2D cluster coordinates for the Explorer view
        """
        await asyncio.sleep(0.5)
        sectors = ['Computing', 'Networking', 'Materials']
        statuses = ['Granted', 'Pending']
        
        data = []
        for i in range(100):
            item_sector = sectors[i % 3]
            item_status = statuses[i % 2]
            
            # Apply filters if provided
            if sector and item_sector != sector:
                continue
            if status and item_status != status:
                continue
                
            data.append({
                "id": f"PAT-{1000 + i}",
                "title": f"Quantum Technology Patent {i + 1}",
                "x": round((random.random() * 20) - 10 + (i % 4) * 5, 2),
                "y": round((random.random() * 20) - 10 + (i % 4) * 2, 2),
                "z": random.randint(50, 150),
                "sector": item_sector,
                "status": item_status,
            })
            
        return data

ml_service = MLService()
