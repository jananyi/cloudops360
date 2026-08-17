# Terraform

See `infra/terraform/README.md` for the full walkthrough. Short version:

```bash
cd infra/terraform
terraform fmt -recursive
terraform init
terraform validate
terraform plan -var="subscription_id=<your-sub-id>"
```

If the described infrastructure already exists in your subscription, import
it first (see `infra/terraform/imports.tf`) rather than applying blind —
`terraform plan` should report "No changes" once state matches reality.

This configuration was not validated with the `terraform` CLI in the
environment this project was built in (no CLI/network access to the
provider registry there) — run `terraform validate` yourself before
`apply`.
