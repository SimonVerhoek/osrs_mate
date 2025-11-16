import asyncio
from typing import Any, Literal

import httpx

from ai.services.pagination import fetch_all_pages
from ai.services.schemas.dps_calculation import DPSCalculationRequest, DPSCalculationResponse
from ai.services.schemas.equipment import Equipment, EquipmentListResponse
from ai.services.schemas.monster import Monster, MonsterListResponse


DPS_API_BASE_URL = "http://localhost:3000"


class DPSBackendService:
    def __init__(self, base_url: str):
        self._client = httpx.AsyncClient(base_url=base_url)

    async def _request(self, method: Literal["GET", "POST"], path: str, params: dict | None = None,
                       json: dict | None = None) -> dict[str, Any] | None:
        req_params = {}
        if method == "GET" and params:
            req_params = {"params": params}
        elif method == "POST":
            req_params = {"json": json}

        resp = await self._client.request(method=method, url=f"{DPS_API_BASE_URL}{path}", **req_params)

        from pprint import pprint
        print()
        print()
        print("request url:")
        pprint(resp.url)
        print()
        print()

        try:
            resp.raise_for_status()
            return resp.json()
        except httpx.HTTPStatusError as e:
            from pprint import pprint
            print()
            print()
            pprint(e)
            print()
            print()

    async def _get(self, path: str, params: dict | None = None):
        return await self._request(method="GET", path=path, params=params)

    async def _post(self, path: str, json: dict | None = None):
        return await self._request(method="POST", path=path, json=json)

    # -----------------------------
    # Equipment
    # -----------------------------
    async def _list_equipment(self, name: str | None = None, slot: str | None = None, category: str | None = None,
                              page: int = 1, limit: int = 50) -> EquipmentListResponse:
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

    async def list_equipment(self, name: str | None = None, slot: str | None = None, category: str | None = None) -> list[Equipment]:
        return await fetch_all_pages(self._list_equipment, name=name, slot=slot, category=category)

    async def get_equipment(self, equipment_id: int) -> Equipment:
        data = await self._get(path=f"/api/equipment/{equipment_id}")
        return Equipment(**data)

    # -----------------------------
    # Monsters
    # -----------------------------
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

    async def list_monsters(self, name: str | None = None, combat_level_min: int | None = None, combat_level_max: int | None = None, attributes: list[str] | None = None, style: str | None = None) -> list[Monster]:
        return await fetch_all_pages(self._list_monsters, name=name, combat_level_min=combat_level_min, combat_level_max=combat_level_max, attributes=attributes, style=style)

    async def get_monster(self, monster_id: int) -> Monster:
        data = await self._get(f"/api/monster/{monster_id}")
        return Monster(**data)

    # -----------------------------
    # DPS
    # -----------------------------
    async def calculate_dps(
        self,
        req: DPSCalculationRequest,
    ) -> DPSCalculationResponse:
        data = await self._post("/api/dps/calculate", json=req.model_dump())
        return DPSCalculationResponse(**data)

    async def close(self):
        await self._client.aclose()


dps_api = DPSBackendService(DPS_API_BASE_URL)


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
