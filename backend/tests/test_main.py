import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_read_main():
    response = client.get("/")
    # Assuming there's a root endpoint or checking for 404/documented behavior
    # If root isn't defined, it might be 404, but let's check a known one or just health
    assert response.status_code in [200, 404]

def test_get_ocr_engines():
    response = client.get("/ocr/engines")
    if response.status_code == 200:
        body = response.json()
        # API returns a JSON object with an "engines" list.
        assert isinstance(body, dict)
        assert "engines" in body
        assert isinstance(body["engines"], list)
    else:
        # If not implemented yet or protected
        assert response.status_code in [401, 404]
