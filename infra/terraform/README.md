# CloudOps360 — Terraform

Describes the dev network + compute topology: a resource group containing a
`/16` VNet split into a public frontend subnet and a private backend subnet,
one VM in each, with the backend VM reachable only from the frontend subnet
on TCP 8080 and never exposed publicly.

## No existing `.tf` state was found in this workspace

The project brief describes infrastructure that should already exist
(`rg-cloudops360-dev-eastus`, etc.), but this workspace didn't contain any
Terraform files to preserve — this configuration was written fresh to match
that description. **Before running `terraform apply`**, check whether that
infrastructure actually exists in your subscription:

- If it exists: follow `imports.tf` to import each resource into state, then
  run `terraform plan` and confirm it reports "No changes" (fix any drift in
  `main.tf` rather than changing the live resources).
- If it doesn't exist yet: set `subscription_id` (via `TF_VAR_subscription_id`
  or a local `*.tfvars` — never commit one with real values) and run
  `terraform init && terraform plan` to create it from scratch.

## Commands

```bash
terraform fmt -recursive
terraform init
terraform validate
terraform plan -var="subscription_id=<your-sub-id>"
```

## Files

- `providers.tf` — azurerm provider, version pin
- `variables.tf` — all inputs, sensible defaults, no secrets
- `main.tf` — resource group, VNet, subnets, NSGs, public IP, NICs, VMs
- `outputs.tf` — IPs and IDs useful for the app layer
- `imports.tf` — checklist for importing pre-existing resources
