provider "aws" {
  region = "us-east-1"
}

resource "aws_dynamodb_table" "bikes" {
  name         = "BikesTable"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "bikeId"

  attribute {
    name = "bikeId"
    type = "S"
  }
}

resource "aws_dynamodb_table" "bookings" {
  name         = "BookingsTable"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "bookingId"

  attribute {
    name = "bookingId"
    type = "S"
  }
}

resource "aws_dynamodb_table" "feedback" {
  name         = "dalscooter-feedback"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "feedback_id"

  attribute {
    name = "feedback_id"
    type = "S"
  }

  tags = {
    Name = "DALScooter Feedback Table"
  }
}
resource "aws_dynamodb_table" "mfa_logs" {
  name         = "dalscooter-mfa-logs"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "user_id"
  range_key    = "timestamp"

  attribute {
    name = "user_id"
    type = "S"
  }

  attribute {
    name = "timestamp"
    type = "N"
  }
}

resource "aws_dynamodb_table" "users_security" {
  name         = "dalscooter-users-security"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "user_id"

  attribute {
    name = "user_id"
    type = "S"
  }
}

resource "aws_dynamodb_table" "concerns" {
  name         = "Concerns"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "id"

  attribute {
    name = "id"
    type = "S"
  }
}


# HTTP API Gateway (instead of REST API Gateway)
resource "aws_apigatewayv2_api" "bike_api" {
  name          = "BikeManagementAPI"
  description   = "HTTP API for managing bikes"
  protocol_type = "HTTP"
  
  cors_configuration {
    allow_credentials = false
    allow_headers     = ["*"]
    allow_methods     = ["*"]
    allow_origins     = ["*"]
    expose_headers    = ["*"]
    max_age          = 86400
  }
}

data "aws_iam_role" "lab_role" {
  name = "LabRole"
}

# Lambda Functions
resource "aws_lambda_function" "getUserId" {
  function_name = "getUserId"
  handler       = "index.handler"
  runtime       = "nodejs18.x"
  filename      = "getUserId.zip"
  source_code_hash = filebase64sha256("getUserId.zip")
  role          = data.aws_iam_role.lab_role.arn

  environment {
    variables = {
      BOOKING_TABLE = aws_dynamodb_table.bookings.name
    }
  }
}


resource "aws_lambda_function" "addBike" {
  function_name = "addBike"
  handler       = "index.handler"
  runtime       = "nodejs18.x"
  filename      = "addBike.zip"
  source_code_hash = filebase64sha256("addBike.zip")
  role          = data.aws_iam_role.lab_role.arn

  environment {
    variables = {
      BIKE_TABLE = aws_dynamodb_table.bikes.name
    }
  }
}

resource "aws_lambda_function" "getAllBikes" {
  function_name = "getAllBikes"
  handler       = "index.handler"
  runtime       = "nodejs18.x"
  filename      = "getAllBike.zip"
  source_code_hash = filebase64sha256("getAllBike.zip")
  role          = data.aws_iam_role.lab_role.arn

  environment {
    variables = {
      BIKE_TABLE = aws_dynamodb_table.bikes.name
    }
  }
}

resource "aws_lambda_function" "getBike" {
  function_name = "getBike"
  handler       = "index.handler"
  runtime       = "nodejs18.x"
  filename      = "getBike.zip"
  source_code_hash = filebase64sha256("getBike.zip")
  role          = data.aws_iam_role.lab_role.arn

  environment {
    variables = {
      BIKE_TABLE = aws_dynamodb_table.bikes.name
    }
  }
}

resource "aws_lambda_function" "updateBike" {
  function_name = "updateBike"
  handler       = "index.handler"
  runtime       = "nodejs18.x"
  filename      = "updateBike.zip"
  source_code_hash = filebase64sha256("updateBike.zip")
  role          = data.aws_iam_role.lab_role.arn

  environment {
    variables = {
      BIKE_TABLE = aws_dynamodb_table.bikes.name
    }
  }
}

resource "aws_lambda_function" "deleteBike" {
  function_name = "deleteBike"
  handler       = "index.handler"
  runtime       = "nodejs18.x"
  filename      = "deleteBike.zip"
  source_code_hash = filebase64sha256("deleteBike.zip")
  role          = data.aws_iam_role.lab_role.arn

  environment {
    variables = {
      BIKE_TABLE = aws_dynamodb_table.bikes.name
    }
  }
}

# HTTP API Gateway Integrations
resource "aws_apigatewayv2_integration" "addBike_integration" {
  api_id             = aws_apigatewayv2_api.bike_api.id
  integration_type   = "AWS_PROXY"
  integration_method = "POST"
  integration_uri    = aws_lambda_function.addBike.invoke_arn
}

resource "aws_apigatewayv2_integration" "getAllBikes_integration" {
  api_id             = aws_apigatewayv2_api.bike_api.id
  integration_type   = "AWS_PROXY"
  integration_method = "POST"
  integration_uri    = aws_lambda_function.getAllBikes.invoke_arn
}

resource "aws_apigatewayv2_integration" "getBike_integration" {
  api_id             = aws_apigatewayv2_api.bike_api.id
  integration_type   = "AWS_PROXY"
  integration_method = "POST"
  integration_uri    = aws_lambda_function.getBike.invoke_arn
}

resource "aws_apigatewayv2_integration" "updateBike_integration" {
  api_id             = aws_apigatewayv2_api.bike_api.id
  integration_type   = "AWS_PROXY"
  integration_method = "POST"
  integration_uri    = aws_lambda_function.updateBike.invoke_arn
}

resource "aws_apigatewayv2_integration" "deleteBike_integration" {
  api_id             = aws_apigatewayv2_api.bike_api.id
  integration_type   = "AWS_PROXY"
  integration_method = "POST"
  integration_uri    = aws_lambda_function.deleteBike.invoke_arn
}

# HTTP API Gateway Routes
resource "aws_apigatewayv2_route" "addBike_route" {
  api_id    = aws_apigatewayv2_api.bike_api.id
  route_key = "POST /admin/bike"
  target    = "integrations/${aws_apigatewayv2_integration.addBike_integration.id}"
}

resource "aws_apigatewayv2_route" "getAllBikes_route" {
  api_id    = aws_apigatewayv2_api.bike_api.id
  route_key = "GET /admin/bikes"
  target    = "integrations/${aws_apigatewayv2_integration.getAllBikes_integration.id}"
}

resource "aws_apigatewayv2_route" "getBike_route" {
  api_id    = aws_apigatewayv2_api.bike_api.id
  route_key = "GET /admin/bike/{id}"
  target    = "integrations/${aws_apigatewayv2_integration.getBike_integration.id}"
}

resource "aws_apigatewayv2_route" "updateBike_route" {
  api_id    = aws_apigatewayv2_api.bike_api.id
  route_key = "PUT /admin/bike/{id}"
  target    = "integrations/${aws_apigatewayv2_integration.updateBike_integration.id}"
}

resource "aws_apigatewayv2_route" "deleteBike_route" {
  api_id    = aws_apigatewayv2_api.bike_api.id
  route_key = "DELETE /admin/bike/{id}"
  target    = "integrations/${aws_apigatewayv2_integration.deleteBike_integration.id}"
}

# Lambda permissions for HTTP API Gateway
resource "aws_lambda_permission" "addBike_invoke_permission" {
  statement_id  = "AllowAPIGatewayInvoke_addBike"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.addBike.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.bike_api.execution_arn}/*/*"
}

resource "aws_lambda_permission" "getAllBikes_invoke_permission" {
  statement_id  = "AllowAPIGatewayInvoke_getAllBikes"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.getAllBikes.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.bike_api.execution_arn}/*/*"
}

resource "aws_lambda_permission" "getBike_invoke_permission" {
  statement_id  = "AllowAPIGatewayInvoke_getBike"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.getBike.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.bike_api.execution_arn}/*/*"
}

resource "aws_lambda_permission" "updateBike_invoke_permission" {
  statement_id  = "AllowAPIGatewayInvoke_updateBike"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.updateBike.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.bike_api.execution_arn}/*/*"
}

resource "aws_lambda_permission" "deleteBike_invoke_permission" {
  statement_id  = "AllowAPIGatewayInvoke_deleteBike"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.deleteBike.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.bike_api.execution_arn}/*/*"
}

# HTTP API Gateway Stage (default stage is automatically created)
resource "aws_apigatewayv2_stage" "prod" {
  api_id      = aws_apigatewayv2_api.bike_api.id
  name        = "prod"
  auto_deploy = true

  access_log_settings {
    destination_arn = aws_cloudwatch_log_group.api_gateway_logs.arn
    format = jsonencode({
      requestId      = "$context.requestId"
      ip            = "$context.identity.sourceIp"
      requestTime   = "$context.requestTime"
      httpMethod    = "$context.httpMethod"
      routeKey      = "$context.routeKey"
      status        = "$context.status"
      protocol      = "$context.protocol"
      responseLength = "$context.responseLength"
    })
  }
}

# CloudWatch Log Group for API Gateway logs
resource "aws_cloudwatch_log_group" "api_gateway_logs" {
  name              = "/aws/apigateway/${aws_apigatewayv2_api.bike_api.name}"
  retention_in_days = 14
}

# Output the API Gateway URL
output "api_base_url" {
  value = "https://${aws_apigatewayv2_api.bike_api.id}.execute-api.us-east-1.amazonaws.com/prod"
}

# Variable for region (optional)
variable "region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}