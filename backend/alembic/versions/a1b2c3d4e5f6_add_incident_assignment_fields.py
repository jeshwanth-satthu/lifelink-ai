"""add incident assignment fields

Revision ID: a1b2c3d4e5f6
Revises: 101d2e741a0e
Create Date: 2026-12-14 19:06:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a1b2c3d4e5f6'
down_revision: Union[str, Sequence[str], None] = '101d2e741a0e'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add incident assignment columns and foreign keys."""
    with op.batch_alter_table('incidents', schema=None) as batch_op:
        batch_op.add_column(sa.Column('assigned_hospital_id', sa.Uuid(), nullable=True))
        batch_op.add_column(sa.Column('assigned_responder_id', sa.Uuid(), nullable=True))
        batch_op.add_column(sa.Column('attending_doctor', sa.String(length=120), nullable=True))
        batch_op.create_foreign_key(
            'fk_incidents_assigned_hospital_id', 'hospitals', ['assigned_hospital_id'], ['id']
        )
        batch_op.create_foreign_key(
            'fk_incidents_assigned_responder_id', 'responders', ['assigned_responder_id'], ['id']
        )


def downgrade() -> None:
    """Remove incident assignment columns and foreign keys."""
    with op.batch_alter_table('incidents', schema=None) as batch_op:
        batch_op.drop_constraint('fk_incidents_assigned_responder_id', type_='foreignkey')
        batch_op.drop_constraint('fk_incidents_assigned_hospital_id', type_='foreignkey')
        batch_op.drop_column('attending_doctor')
        batch_op.drop_column('assigned_responder_id')
        batch_op.drop_column('assigned_hospital_id')
