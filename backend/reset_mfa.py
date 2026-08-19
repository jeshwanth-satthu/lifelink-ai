import asyncio
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.models.user import User

async def reset_mfa():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(User))
        users = result.scalars().all()
        for u in users:
            u.mfa_enabled = False
            print(f"Disabled MFA for {u.email}")
        await session.commit()

if __name__ == "__main__":
    asyncio.run(reset_mfa())
