# This file is a checklist, not executable Terraform.
#
# If this configuration is meant to describe infrastructure that ALREADY
# exists in Azure (as described in the project brief), do not run
# `terraform apply` directly — it will try to create duplicates. Instead,
# import each existing resource into state first:
#
#   terraform import azurerm_resource_group.main /subscriptions/<sub>/resourceGroups/rg-cloudops360-dev-eastus
#   terraform import azurerm_virtual_network.main <resource-id>
#   terraform import azurerm_subnet.frontend <resource-id>
#   terraform import azurerm_subnet.backend <resource-id>
#   terraform import azurerm_network_security_group.frontend <resource-id>
#   terraform import azurerm_network_security_group.backend <resource-id>
#   terraform import azurerm_public_ip.frontend <resource-id>
#   terraform import azurerm_network_interface.frontend <resource-id>
#   terraform import azurerm_network_interface.backend <resource-id>
#   terraform import azurerm_linux_virtual_machine.frontend <resource-id>
#   terraform import azurerm_linux_virtual_machine.backend <resource-id>
#
# After importing everything, `terraform plan` should show "No changes" —
# if it doesn't, adjust main.tf to match the real resource properties
# (VM size, disk SKU, image reference, etc.) rather than changing live infra.
