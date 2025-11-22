from config.settings import get_settings
from packages.dps_client.client import DPSBackendClient


settings = get_settings()


dps_api = DPSBackendClient(base_url=settings.dps_api_base_url)
