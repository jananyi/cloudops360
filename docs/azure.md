# Azure Setup

## Demo mode (default, no Azure account needed)

```
CLOUDOPS360_MODE=demo
```

On first backend startup, `seed_demo.py` populates Postgres with realistic,
internally-consistent data matching the topology described in the project
brief (`rg-cloudops360-dev-eastus`, `vnet-cloudops360-dev`, `vm-frontend`,
`vm-backend`, etc.). No network calls to Azure are made in this mode.

## Live Azure mode

1. Create a service principal with **Reader** (minimum) on the target
   subscription:
   ```bash
   az ad sp create-for-rbac --name cloudops360-reader \
     --role Reader \
     --scopes /subscriptions/<subscription-id>
   ```
2. Fill in `.env`:
   ```
   CLOUDOPS360_MODE=azure
   AZURE_SUBSCRIPTION_ID=<subscription-id>
   AZURE_TENANT_ID=<tenant-id>
   AZURE_CLIENT_ID=<app-id-from-step-1>
   AZURE_CLIENT_SECRET=<password-from-step-1>
   ```
3. Install the optional Azure SDKs (not installed by default, since demo mode
   doesn't need them):
   ```bash
   pip install -r backend/requirements-azure.txt
   ```
4. The clients in `app/integrations/azure/` currently implement resource
   listing and subscription lookup live; cost and monitor clients raise
   `NotImplementedError` as a clearly-marked next step — see the roadmap.

Azure credentials are read only from environment variables on the backend
and are never sent to or readable by the frontend.
