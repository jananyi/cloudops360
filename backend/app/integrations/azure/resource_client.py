"""Azure resource client. In demo mode, never touches the network.
In azure mode, uses azure-mgmt-resource with DefaultAzureCredential built from
env vars. Kept intentionally thin — this is the seam where real Azure calls
would be added; application code should depend on this interface, not the SDK.
"""
from app.core.config import get_settings

settings = get_settings()


class ResourceClient:
    def __init__(self):
        self.demo = settings.is_demo

    def list_resources(self) -> list[dict]:
        if self.demo:
            raise RuntimeError("ResourceClient.list_resources called in demo mode; use the DB seed data instead.")
        from azure.identity import DefaultAzureCredential
        from azure.mgmt.resource import ResourceManagementClient

        credential = DefaultAzureCredential()
        client = ResourceManagementClient(credential, settings.AZURE_SUBSCRIPTION_ID)
        return [r.as_dict() for r in client.resources.list()]
