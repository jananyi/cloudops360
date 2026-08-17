output "resource_group_name" {
  value = azurerm_resource_group.main.name
}

output "frontend_public_ip" {
  value = azurerm_public_ip.frontend.ip_address
}

output "frontend_private_ip" {
  value = azurerm_network_interface.frontend.private_ip_address
}

output "backend_private_ip" {
  value = azurerm_network_interface.backend.private_ip_address
}

output "vnet_id" {
  value = azurerm_virtual_network.main.id
}
