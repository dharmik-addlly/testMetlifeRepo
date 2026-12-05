import os
from pathlib import Path

from pydantic import BaseModel


class AppConfig(BaseModel):
    aiae_data_dir: str = "./data"
    jwt_secret: str = "default-dev-secret-change-me"

    @classmethod
    def from_env(cls) -> AppConfig:
        data_dir = os.environ.get("AIAE_DATA_DIR", "./data")
        jwt_sec = os.environ.get(
            "AIAE_ACCEPTANCE_JWT_SECRET",
            os.environ.get("JWT_SECRET", "default-dev-secret-change-me"),
        )
        return cls(aiae_data_dir=data_dir, jwt_secret=jwt_sec)

    @property
    def db_path(self) -> Path:
        data_dir = Path(self.aiae_data_dir)
        data_dir.mkdir(parents=True, exist_ok=True)
        return data_dir / "leads.db"

    @property
    def database_url(self) -> str:
        return f"sqlite:///{self.db_path.resolve()}"


def get_app_config() -> AppConfig:
    return AppConfig.from_env()
