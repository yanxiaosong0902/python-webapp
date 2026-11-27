from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase

from app.settings import Settings


class Base(DeclarativeBase):
    pass


engine = create_engine(Settings().sqlalchemy_url, pool_pre_ping=True)
