import pytest
from rest_framework.test import APIClient

from accounts.infrastructure.models import UserModel

URL = "/api/v1/accounts/register/"
PAYLOAD = {
    "email": "amina@shop.com",
    "first_name": "Amina",
    "last_name": "Nakato",
    "password": "Sup3rSecret",
}


@pytest.fixture
def api_client():
    return APIClient()


@pytest.mark.django_db
def test_first_account_becomes_active_admin(api_client):
    response = api_client.post(URL, PAYLOAD)
    assert response.status_code == 201
    assert response.data["role"] == "admin"
    assert response.data["status"] == "active"
    user = UserModel.objects.get(email="amina@shop.com")
    assert user.is_active is True
    assert user.must_change_password is False


@pytest.mark.django_db
def test_later_accounts_are_pending_cashiers(api_client):
    api_client.post(URL, PAYLOAD)
    response = api_client.post(URL, {**PAYLOAD, "email": "john@shop.com"})
    assert response.status_code == 201
    assert response.data["role"] == "cashier"
    assert response.data["status"] == "pending_approval"
    assert UserModel.objects.get(email="john@shop.com").is_active is False


@pytest.mark.django_db
def test_role_in_payload_is_ignored(api_client):
    api_client.post(URL, PAYLOAD)
    response = api_client.post(URL, {**PAYLOAD, "email": "sly@shop.com", "role": "admin"})
    assert response.status_code == 201
    assert UserModel.objects.get(email="sly@shop.com").role == "cashier"


@pytest.mark.django_db
def test_pending_account_cannot_log_in_until_approved(api_client):
    api_client.post(URL, PAYLOAD)
    api_client.post(URL, {**PAYLOAD, "email": "john@shop.com"})
    login = {"email": "john@shop.com", "password": PAYLOAD["password"]}

    assert api_client.post("/api/v1/accounts/login/", login).status_code == 401

    admin = UserModel.objects.get(email="amina@shop.com")
    john = UserModel.objects.get(email="john@shop.com")
    api_client.force_authenticate(user=admin)
    approve = api_client.patch(
        f"/api/v1/accounts/users/{john.id}/", {"is_active": True}, format="json"
    )
    assert approve.status_code == 200
    api_client.force_authenticate(user=None)

    response = api_client.post("/api/v1/accounts/login/", login)
    assert response.status_code == 200
    assert response.data["must_change_password"] is False


@pytest.mark.django_db
def test_duplicate_email_is_rejected(api_client):
    api_client.post(URL, PAYLOAD)
    response = api_client.post(URL, {**PAYLOAD, "email": "AMINA@shop.com"})
    assert response.status_code == 400


@pytest.mark.django_db
def test_weak_password_is_rejected(api_client):
    response = api_client.post(URL, {**PAYLOAD, "password": "password"})
    assert response.status_code == 400
