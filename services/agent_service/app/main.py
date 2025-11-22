from contextlib import asynccontextmanager

from fastapi import FastAPI

from agent import dps_api


@asynccontextmanager
async def lifespan(app: FastAPI):
    await dps_api.prefetch_data()

    yield


app = FastAPI(lifespan=lifespan)


@app.get("/health")
async def health():
    return {"status": "ok"}
