variable "subscription_id" {
  description = "Azure subscription ID. Set via TF_VAR_subscription_id or a *.tfvars file (never commit tfvars with real values)."
  type        = string
}

variable "location" {
  description = "Azure region for all resources."
  type        = string
  default     = "eastus"
}

variable "environment" {
  description = "Deployment environment name, used in resource naming and tags."
  type        = string
  default     = "dev"
}

variable "project" {
  description = "Project name, used in resource naming."
  type        = string
  default     = "cloudops360"
}

variable "vnet_address_space" {
  type    = list(string)
  default = ["10.0.0.0/16"]
}

variable "frontend_subnet_prefix" {
  type    = string
  default = "10.0.1.0/24"
}

variable "backend_subnet_prefix" {
  type    = string
  default = "10.0.2.0/24"
}

variable "admin_username" {
  description = "Admin username for both VMs."
  type        = string
  default     = "cloudopsadmin"
}

variable "vm_size" {
  type    = string
  default = "Standard_D2ads_v5"
}

variable "allowed_ssh_source" {
  description = "CIDR allowed to reach TCP 22 on the frontend NSG. Restrict this — do not leave as 0.0.0.0/0 in real environments."
  type        = string
  default     = "0.0.0.0/0"
}
