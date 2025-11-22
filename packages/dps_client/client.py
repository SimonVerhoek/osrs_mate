from packages.dps_client.pagination import fetch_all_pages
from packages.dps_client.schemas.dps_calculation import (
    DPSCalculationRequest,
    DPSCalculationResponse,
)
from packages.dps_client.schemas.equipment import Equipment, EquipmentListResponse
from packages.dps_client.schemas.monster import Monster, MonsterListResponse
from packages.http_client import HTTPClientBase


class DPSBackendClient(HTTPClientBase):
    """Async client for interacting with the DPS calculation backend API.

    This client provides methods to list and retrieve equipment, monsters, and perform
    DPS calculations through a RESTful API interface.

    Attributes:
        equipment_categories (list[str]): Cached list of valid equipment categories.
        monster_attributes (list[str]): Cached list of valid monster attributes.
    """

    async def prefetch_data(self) -> None:
        """Prefetch static data from the DPS API.

        Fetches and caches equipment categories and monster attributes for quick access.
        This should be called once during initialization to populate static data.

        Raises:
            httpx.HTTPStatusError: If the API request fails.
        """
        self.equipment_categories = await self.list_equipment_categories()
        self.monster_attributes = await self.list_monster_attributes()

    # -----------------------------
    # Equipment
    # -----------------------------
    async def list_equipment_categories(self) -> list[str]:
        """Get all available equipment categories.

        Returns:
            list[str]: List of valid equipment category names.

        Raises:
            httpx.HTTPStatusError: If the API request fails.
        """
        data = await self._get(path="/api/equipment/categories")
        return data["categories"]

    async def _list_equipment(
        self,
        name: str | None = None,
        slot: str | None = None,
        category: str | None = None,
        page: int = 1,
        limit: int = 50,
    ) -> EquipmentListResponse:
        params = {
            "name": name,
            "slot": slot,
            "category": category,
            "page": page,
            "limit": limit,
        }
        params = {k: v for k, v in params.items() if v is not None}
        data = await self._get(path="/api/equipment", params=params)
        return EquipmentListResponse(**data)

    async def list_equipment(
        self, name: str | None = None, slot: str | None = None, category: str | None = None
    ) -> list[Equipment]:
        """List equipment items with optional filtering.

        Args:
            name (str | None): Filter by equipment name (supports partial matching).
            slot (str | None): Filter by equipment slot (e.g., "weapon", "helmet").
            category (str | None): Filter by equipment category.

        Returns:
            list[Equipment]: List of equipment items matching the criteria.

        Raises:
            httpx.HTTPStatusError: If the API request fails.
        """
        return await fetch_all_pages(self._list_equipment, name=name, slot=slot, category=category)

    async def get_equipment(self, equipment_id: int) -> Equipment:
        """Get a specific equipment item by ID.

        Args:
            equipment_id (int): The unique identifier of the equipment item.

        Returns:
            Equipment: The equipment item with the specified ID.

        Raises:
            httpx.HTTPStatusError: If the equipment is not found or API request fails.
        """
        data = await self._get(path=f"/api/equipment/{equipment_id}")
        return Equipment(**data)

    # -----------------------------
    # Monsters
    # -----------------------------
    async def list_monster_attributes(self) -> list[str]:
        """Get all available monster attributes.

        Returns:
            list[str]: List of valid monster attribute names.

        Raises:
            httpx.HTTPStatusError: If the API request fails.
        """
        data = await self._get(path="/api/monster/attributes")
        return data["attributes"]

    async def _list_monsters(
        self,
        name: str | None = None,
        combat_level_min: int | None = None,
        combat_level_max: int | None = None,
        attributes: list[str] | None = None,
        style: str | None = None,
        page: int = 1,
        limit: int = 50,
    ) -> MonsterListResponse:
        params = {
            "name": name,
            "combat_level_min": combat_level_min,
            "combat_level_max": combat_level_max,
            "attributes": ",".join(attributes) if attributes else None,
            "style": style,
            "page": page,
            "limit": limit,
        }
        params = {k: v for k, v in params.items() if v is not None}
        data = await self._get("/api/monster", params=params)
        return MonsterListResponse(**data)

    async def list_monsters(
        self,
        name: str | None = None,
        combat_level_min: int | None = None,
        combat_level_max: int | None = None,
        attributes: list[str] | None = None,
        style: str | None = None,
    ) -> list[Monster]:
        """List monsters with optional filtering.

        Args:
            name (str | None): Filter by monster name (supports partial matching).
            combat_level_min (int | None): Minimum combat level filter.
            combat_level_max (int | None): Maximum combat level filter.
            attributes (list[str] | None): Filter by monster attributes.
            style (str | None): Filter by combat style.

        Returns:
            list[Monster]: List of monsters matching the criteria.

        Raises:
            httpx.HTTPStatusError: If the API request fails.
        """
        return await fetch_all_pages(
            self._list_monsters,
            name=name,
            combat_level_min=combat_level_min,
            combat_level_max=combat_level_max,
            attributes=attributes,
            style=style,
        )

    async def get_monster(self, monster_id: int) -> Monster:
        """Get a specific monster by ID.

        Args:
            monster_id (int): The unique identifier of the monster.

        Returns:
            Monster: The monster with the specified ID.

        Raises:
            httpx.HTTPStatusError: If the monster is not found or API request fails.
        """
        data = await self._get(f"/api/monster/{monster_id}")
        return Monster(**data)

    # -----------------------------
    # DPS
    # -----------------------------
    async def calculate_dps(
        self,
        req: DPSCalculationRequest,
    ) -> DPSCalculationResponse:
        """Calculate DPS for a given setup.

        Args:
            req (DPSCalculationRequest): The DPS calculation request containing
                player setup, equipment, and target monster information.

        Returns:
            DPSCalculationResponse: The calculated DPS results and statistics.

        Raises:
            httpx.HTTPStatusError: If the calculation fails or API request fails.
        """
        data = await self._post("/api/dps/calculate", json=req.model_dump())
        return DPSCalculationResponse(**data)


# async def main():
#     # items = await dps_api.list_equipment(slot="weapon")
#     items = await dps_api.list_equipment(slot="weapon")
#     # level_2_goblin = await dps_api.get_monster(3028)
#
#     from pprint import pprint
#     print()
#     print()
#     pprint(items)
#     print()
#     print()
#
#
# if __name__ == "__main__":
#     asyncio.run(main())
