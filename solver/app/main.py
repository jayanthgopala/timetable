import os

from fastapi import FastAPI


app = FastAPI(title="Timetable Solver")


@app.get("/")
def root():
    return {
        "service": "solver",
        "message": "Solver scaffold is running",
        "port": os.getenv("PORT", "8080"),
    }


@app.get("/health")
def health():
    return {"status": "ok"}
