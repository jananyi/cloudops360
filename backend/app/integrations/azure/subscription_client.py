"""Azure Subscription client stub."""
from app.core.config import get_settings

settings = get_settings()


class SubscriptionClient:
    def __init__(self):
        self.demo = settings.is_demo

    def get_current_subscription(self) -> dict:
        if self.demo:
            return {"id": "demo-subscription", "name": "Demo Subscription", "is_demo": True}
        from azure.identity import DefaultAzureCredential
        from azure.mgmt.subscription import SubscriptionClient as AzureSubClient

        credential = DefaultAzureCredential()
        client = AzureSubClient(credential)
        sub = client.subscriptions.get(settings.AZURE_SUBSCRIPTION_ID)
        return {"id": sub.subscription_id, "name": sub.display_name, "is_demo": False}
