from langchain_core.tools import tool

from ai.agent import dps_api
from packages.dps_client.schemas.dps_calculation import (
    DPSCalculationRequest,
    DPSCalculationResponse,
)


@tool("calculate_dps", args_schema=DPSCalculationRequest)
async def calculate_dps(req: DPSCalculationRequest) -> DPSCalculationResponse:
    """
    Returns the DPS calculation for a given combination of player skill levels, equipment and monster.

    Args:
        req (DPSCalculationRequest): the DPS calculation request
    """
    return await dps_api.calculate_dps(req)
