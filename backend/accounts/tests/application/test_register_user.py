import pytest

from accounts.application.commands import RegisterUserCommand
from accounts.application.use_cases import RegisterUserUseCase
from accounts.domain.entities import Role
from accounts.tests.application.test_create_user import FakePasswordHasher, FakeUserRepository


def _command(email: str = "amina@shop.com") -> RegisterUserCommand:
    return RegisterUserCommand(
        email=email, first_name="Amina", last_name="Nakato", password="Sup3rSecret"
    )


def test_first_registration_is_an_active_admin():
    repo = FakeUserRepository()
    user = RegisterUserUseCase(repo, FakePasswordHasher()).execute(_command())
    assert user.role is Role.ADMIN
    assert user.is_active is True


def test_later_registrations_are_inactive_cashiers():
    repo = FakeUserRepository()
    use_case = RegisterUserUseCase(repo, FakePasswordHasher())
    use_case.execute(_command())
    user = use_case.execute(_command("john@shop.com"))
    assert user.role is Role.CASHIER
    assert user.is_active is False


def test_registered_user_is_not_forced_through_temporary_password_flow():
    repo = FakeUserRepository()
    user = RegisterUserUseCase(repo, FakePasswordHasher()).execute(_command())
    assert user.must_change_password is False
    assert user.is_first_login is False


def test_duplicate_email_is_rejected():
    repo = FakeUserRepository()
    use_case = RegisterUserUseCase(repo, FakePasswordHasher())
    use_case.execute(_command())
    with pytest.raises(ValueError, match="already registered"):
        use_case.execute(_command())
