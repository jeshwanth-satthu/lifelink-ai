"""merge heads

Revision ID: 7147cad11b2a
Revises: 12bcf3f55a14, 786a0888b8c5
Create Date: 2026-07-13 11:34:59.117368

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '7147cad11b2a'
down_revision: Union[str, Sequence[str], None] = ('12bcf3f55a14', '786a0888b8c5')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
