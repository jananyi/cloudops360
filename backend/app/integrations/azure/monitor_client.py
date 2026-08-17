"""Azure Monitor client stub for live health/metrics data."""
from app.core.config import get_settings

settings = get_settings()


class MonitorClient:
    def __init__(self):
        self.demo = settings.is_demo

    def get_metrics(self, resource_id: str, metric_names: list[str]):
        if self.demo:
            raise RuntimeError("MonitorClient.get_metrics called in demo mode; use HealthSnapshot table instead.")
        raise NotImplementedError("Live Azure Monitor integration not yet implemented.")
