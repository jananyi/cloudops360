import os
import pytest

os.environ["CLOUDOPS360_MODE"] = "demo"
os.environ["DATABASE_URL"] = "sqlite:///./test_cloudops360.db"

from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c
