output "public_ip" {
  value       = aws_instance.app_server.public_ip
  description = "Public IP of the application server"
}

output "vpc_id" {
  value = aws_vpc.main.id
}
