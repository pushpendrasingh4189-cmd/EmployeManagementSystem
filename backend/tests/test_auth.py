from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health_check():
    response = client.get('/health')
    assert response.status_code == 200
    assert response.json()['status'] == 'ok'


def test_login_returns_token():
    response = client.post(
        '/login',
        json={'email': 'admin@ems.com', 'password': 'Admin@123'},
    )
    assert response.status_code == 200
    body = response.json()
    assert 'access_token' in body
    assert body['user']['email'] == 'admin@ems.com'
