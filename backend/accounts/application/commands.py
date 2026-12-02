from dataclasses import dataclass
from uuid import UUID

from accounts.domain.entities import Role


@dataclass(frozen=True)
class CreateUserCommand:
    email: str
    first_name: str
    last_name: str
    role: Role
    password: str
    actor_id: UUID | None = None


@dataclass(frozen=True)
class RegisterUserCommand:
    """Public self-service sign-up. The caller never chooses the role."""

    email: str
    first_name: str
    last_name: str
    password: str


@dataclass(frozen=True)
class UpdateUserCommand:
    user_id: UUID
    first_name: str | None = None
    last_name: str | None = None
    role: Role | None = None
    is_active: bool | None = None
    actor_id: UUID | None = None


@dataclass(frozen=True)
class DeactivateUserCommand:
    user_id: UUID
    actor_id: UUID | None = None


@dataclass(frozen=True)
class ChangePasswordCommand:
    user_id: UUID
    current_password: str
    new_password: str
