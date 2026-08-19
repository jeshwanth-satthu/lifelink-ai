"""migrate user roles to new 5-role model

Revision ID: 404f96876986
Revises: 7147cad11b2a
Create Date: 2026-07-13 11:39:31.152272

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '404f96876986'
down_revision: Union[str, Sequence[str], None] = '7147cad11b2a'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Create the new enum type
    op.execute("""
        CREATE TYPE user_role_new AS ENUM (
            'patient', 'doctor', 'ambulance_driver', 'hospital_admin', 'super_admin'
        )
    """)

    # 2. Add a temporary column using the new type
    op.execute("ALTER TABLE users ADD COLUMN role_new user_role_new")

    # 3. Migrate existing data with the mapping
    op.execute("UPDATE users SET role_new = 'patient' WHERE role = 'citizen'")
    op.execute("UPDATE users SET role_new = 'hospital_admin' WHERE role = 'hospital'")
    op.execute("UPDATE users SET role_new = 'super_admin' WHERE role IN ('government', 'admin')")
    op.execute("UPDATE users SET role_new = 'ambulance_driver' WHERE role IN ('ngo', 'volunteer')")

    # 4. Drop the old column and enum, rename the new ones into place
    op.execute("ALTER TABLE users DROP COLUMN role")
    op.execute("ALTER TABLE users RENAME COLUMN role_new TO role")
    op.execute("ALTER TABLE users ALTER COLUMN role SET NOT NULL")
    op.execute("ALTER TABLE users ALTER COLUMN role SET DEFAULT 'patient'")
    op.execute("DROP TYPE user_role")
    op.execute("ALTER TYPE user_role_new RENAME TO user_role")


def downgrade() -> None:
    op.execute("""
        CREATE TYPE user_role_old AS ENUM (
            'citizen', 'hospital', 'ngo', 'volunteer', 'government', 'admin'
        )
    """)
    op.execute("ALTER TABLE users ADD COLUMN role_old user_role_old")
    op.execute("UPDATE users SET role_old = 'citizen' WHERE role = 'patient'")
    op.execute("UPDATE users SET role_old = 'hospital' WHERE role = 'hospital_admin'")
    op.execute("UPDATE users SET role_old = 'government' WHERE role = 'super_admin'")
    op.execute("UPDATE users SET role_old = 'volunteer' WHERE role IN ('ambulance_driver', 'doctor')")
    op.execute("ALTER TABLE users DROP COLUMN role")
    op.execute("ALTER TABLE users RENAME COLUMN role_old TO role")
    op.execute("ALTER TABLE users ALTER COLUMN role SET NOT NULL")
    op.execute("DROP TYPE user_role")
    op.execute("ALTER TYPE user_role_old RENAME TO user_role")