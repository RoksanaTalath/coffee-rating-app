"""
Seed script — populates the database with sample coffee data.
Run with: python -m app.db.seed
"""

import asyncio
from app.db.session import engine, AsyncSessionLocal
from app.db.base import Base
from app.models.coffee import Coffee
from app.models.vote import Vote


SAMPLE_COFFEES = [
    {
        "name": "Ethiopian Yirgacheffe",
        "description": "A bright, floral cup with jasmine and bergamot aromatics. Light-bodied with a wine-like acidity and blueberry finish. One of Africa's most celebrated single-origins.",
        "origin": "Ethiopia",
        "roast_type": "Light",
        "image_url": "https://images.unsplash.com/photo-1611854779393-1b2da9d400fe?w=600",
        "upvotes": 142,
        "downvotes": 12,
    },
    {
        "name": "Colombian Supremo",
        "description": "Well-balanced and smooth with notes of caramel, mild fruit, and a clean nutty finish. Colombia's most iconic export — the reliable crowd-pleaser.",
        "origin": "Colombia",
        "roast_type": "Medium",
        "image_url": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600",
        "upvotes": 198,
        "downvotes": 18,
    },
    {
        "name": "Sumatra Mandheling",
        "description": "Full-bodied with earthy, herbal notes and a syrupy texture. Low acidity with dark chocolate undertones and a long, complex finish.",
        "origin": "Indonesia",
        "roast_type": "Dark",
        "image_url": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600",
        "upvotes": 87,
        "downvotes": 31,
    },
    {
        "name": "Guatemala Antigua",
        "description": "Classic Central American profile with chocolate, spice, and a bright citrus snap. Grown at high altitude for refined sweetness and complexity.",
        "origin": "Guatemala",
        "roast_type": "Medium-Dark",
        "image_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600",
        "upvotes": 110,
        "downvotes": 9,
    },
    {
        "name": "Kenyan AA",
        "description": "Bold and vibrant with blackcurrant, tomato acidity, and a sparkling finish. The AA grade signals large-screen beans of exceptional quality.",
        "origin": "Kenya",
        "roast_type": "Light",
        "image_url": "https://images.unsplash.com/photo-1522992319-0365e5f11656?w=600",
        "upvotes": 134,
        "downvotes": 15,
    },
    {
        "name": "Brazilian Santos",
        "description": "Mild, low-acid cup with peanut butter and chocolate sweetness. The world's largest producer delivers consistent, approachable espresso-perfect beans.",
        "origin": "Brazil",
        "roast_type": "Medium",
        "image_url": "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=600",
        "upvotes": 76,
        "downvotes": 22,
    },
    {
        "name": "Hawaiian Kona",
        "description": "Rare and prized. Silky smooth with mild acidity, honey sweetness, and subtle fruity notes. Grown on volcanic slopes on the Big Island of Hawaii.",
        "origin": "Hawaii, USA",
        "roast_type": "Medium",
        "image_url": "https://images.unsplash.com/photo-1459755486867-b55449bb39ff?w=600",
        "upvotes": 203,
        "downvotes": 8,
    },
    {
        "name": "Italian Espresso Blend",
        "description": "Rich, thick crema with intense bittersweet chocolate and roasted nut flavors. Engineered for espresso perfection — the Roman classic.",
        "origin": "Italy (blend)",
        "roast_type": "Extra Dark",
        "image_url": "https://images.unsplash.com/photo-1504630083234-14187a9df0f5?w=600",
        "upvotes": 155,
        "downvotes": 44,
    },
    {
        "name": "Costa Rica Tarrazú",
        "description": "Bright, clean, and sweet with honey, peach, and milk chocolate notes. Tarrazú is a premier growing region with precise fermentation control.",
        "origin": "Costa Rica",
        "roast_type": "Light",
        "image_url": "https://images.unsplash.com/photo-1498804103079-a6351b050096?w=600",
        "upvotes": 91,
        "downvotes": 7,
    },
    {
        "name": "Jamaican Blue Mountain",
        "description": "Exceptionally smooth and balanced with a sweet, mild flavor and virtually no bitterness. Protected designation of origin from Jamaica's Blue Mountains.",
        "origin": "Jamaica",
        "roast_type": "Medium",
        "image_url": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",
        "upvotes": 178,
        "downvotes": 5,
    },
    {
        "name": "Vietnam Robusta",
        "description": "Strong and bold with earthy, woody tones and a high caffeine kick. Perfect for Vietnamese-style iced coffee with sweetened condensed milk.",
        "origin": "Vietnam",
        "roast_type": "Dark",
        "image_url": "https://images.unsplash.com/photo-1572119865084-43c285814d63?w=600",
        "upvotes": 63,
        "downvotes": 28,
    },
    {
        "name": "Yemen Mocha",
        "description": "Ancient and complex — one of the world's oldest cultivated coffees. Wild, winey character with spice, dried fruit, and the original 'mocha' chocolate notes.",
        "origin": "Yemen",
        "roast_type": "Medium-Dark",
        "image_url": "https://images.unsplash.com/photo-1485808191679-5f86510bd652?w=600",
        "upvotes": 119,
        "downvotes": 16,
    },
]


async def seed():
    print("☕ Seeding database...")

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Check if already seeded
        from sqlalchemy import select, func
        count = (await session.execute(select(func.count(Coffee.id)))).scalar_one()
        if count > 0:
            print(f"Database already has {count} coffees. Skipping seed.")
            return

        for data in SAMPLE_COFFEES:
            coffee = Coffee(**data)
            session.add(coffee)

        await session.commit()
        print(f"✅ Seeded {len(SAMPLE_COFFEES)} coffees successfully!")


if __name__ == "__main__":
    asyncio.run(seed())
