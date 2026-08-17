"""Azure Cost Management client stub. Same demo/live seam as resource_client."""
from app.core.config import get_settings

settings = get_settings()


class CostClient:
    def __init__(self):
        self.demo = settings.is_demo

    def get_actual_costs(self, start_date, end_date) -> list[dict]:
        if self.demo:
            raise RuntimeError("CostClient.get_actual_costs called in demo mode; use CostSnapshot table instead.")
        # Live implementation would call azure-mgmt-costmanagement's QueryDefinition
        # against settings.AZURE_SUBSCRIPTION_ID here.
        raise NotImplementedError("Live Azure Cost Management integration not yet implemented.")
