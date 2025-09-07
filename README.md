# 🚴‍♂️ DALScooter - Serverless Bike Rental Platform

A comprehensive cloud-native bike sharing platform built with AWS serverless architecture, featuring advanced authentication, real-time analytics, and automated sentiment analysis.

## 🌟 Features

### 🔐 Multi-Factor Authentication System
- **3-Layer Security**: Password-based authentication, security questions, and Caesar cipher encryption
- **AWS Cognito Integration**: User identity management and authentication
- **DynamoDB Storage**: Secure user data and authentication logs
- **Lambda Functions**: Serverless authentication processing

### 📊 Real-Time Data Analytics & Visualization
- **Automated Sentiment Analysis**: Hugging Face API integration for customer feedback analysis
- **Login Statistics**: Comprehensive user analytics and metrics
- **Looker Studio Dashboards**: Embedded analytics for franchise operators
- **Real-Time Processing**: Lambda-based data processing pipeline

### 🏗️ Serverless Backend Architecture
- **AWS Lambda**: Serverless compute for all backend operations
- **API Gateway**: RESTful API endpoints for frontend integration
- **DynamoDB**: NoSQL database for scalable data storage
- **CloudWatch**: Monitoring and logging capabilities

### 🎯 User Management & Role-Based Access
- **Multiple User Types**: Guests, customers, and franchise operators
- **Role-Based Permissions**: Different access levels and capabilities
- **Admin Dashboard**: Comprehensive bike fleet management
- **User Analytics**: Detailed user behavior tracking

## 🛠️ Technology Stack

### Backend Services
- **AWS Lambda** - Serverless compute functions
- **AWS API Gateway** - RESTful API management
- **Amazon DynamoDB** - NoSQL database
- **AWS Cognito** - User authentication and identity management
- **Amazon CloudWatch** - Monitoring and logging

### Frontend Technologies
- **React.js** - Modern frontend framework
- **Chakra UI** - Component library for UI design
- **React Router** - Client-side routing
- **Axios** - HTTP client for API communication

### Data Analytics & AI
- **Hugging Face API** - Natural language processing for sentiment analysis
- **Looker Studio** - Data visualization and dashboards
- **Python** - Data processing and analytics

### Infrastructure
- **Terraform** - Infrastructure as Code
- **AWS CloudFormation** - Cloud resource management
- **Git** - Version control

## 📁 Project Structure

```
DALScooter/
├── Backend/
│   ├── User Management & Authentication/
│   │   ├── RegisterUser/          # User registration Lambda
│   │   ├── MFA/                   # Multi-factor authentication
│   │   ├── CaeserGenerate/        # Caesar cipher generation
│   │   └── AssignGroup/           # User role assignment
│   ├── DataAnalytics&Visualization/
│   │   ├── Feedback/              # Feedback processing & sentiment analysis
│   │   └── LoginStats/            # User analytics and statistics
│   ├── Booking/                   # Bike booking management
│   ├── MessagePassing/            # Communication services
│   └── Notification/              # User notification system
├── Frontend/
│   ├── src/
│   │   ├── pages/                 # React components
│   │   ├── utils/                 # Utility functions
│   │   └── aws-cognito-config.js  # AWS configuration
│   └── public/                    # Static assets
├── AdminPanel/                    # Administrative functions
└── VA/                           # Virtual assistant integration
```

## 🚀 Key Components

### Authentication Flow
1. **User Registration**: AWS Cognito integration with email verification
2. **Security Questions**: Custom question/answer validation via DynamoDB
3. **Caesar Cipher**: Dynamic encryption challenge for enhanced security
4. **Role Assignment**: Automatic user group assignment based on registration

### Data Analytics Pipeline
1. **Feedback Collection**: User feedback submission via React frontend
2. **Sentiment Analysis**: Automated processing using Hugging Face API
3. **Data Storage**: DynamoDB storage with sentiment classification
4. **Visualization**: Real-time dashboards for admin users

### API Endpoints
- **Authentication APIs**: User registration, login, and MFA validation
- **Feedback APIs**: Submit and retrieve user feedback with sentiment analysis
- **Analytics APIs**: Login statistics and user metrics
- **Admin APIs**: Bike management and user administration

## 🔧 Setup & Installation

### Prerequisites
- AWS Account with appropriate permissions
- Node.js (v14 or higher)
- Python 3.8+
- Terraform (for infrastructure deployment)

### Backend Setup
1. Deploy Lambda functions using the provided deployment packages
2. Configure DynamoDB tables for user data and analytics
3. Set up API Gateway endpoints
4. Configure AWS Cognito user pool

### Frontend Setup
```bash
cd Frontend
npm install
npm run dev
```

### Environment Variables
```bash
# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key

# Hugging Face API
HF_API_TOKEN=your_huggingface_token

# DynamoDB Tables
USER_TABLE=dalscooter-users-security
FEEDBACK_TABLE=dalscooter-feedback
MFA_LOGS_TABLE=dalscooter-mfa-logs
```

## 📊 Analytics & Monitoring

### User Analytics
- Total user count and registration trends
- Login success rates and patterns
- Peak usage times and user behavior
- Feedback sentiment distribution

### System Monitoring
- Lambda function performance metrics
- API Gateway request/response times
- DynamoDB read/write capacity utilization
- Error rates and exception tracking

## 🔒 Security Features

- **Multi-Factor Authentication**: 3-layer security implementation
- **API Security**: Secure endpoints with proper authentication
- **Data Encryption**: Sensitive data encrypted in transit and at rest
- **Access Control**: Role-based permissions and user management
- **Audit Logging**: Comprehensive logging for security monitoring

## 🎯 Use Cases

### For Customers
- Easy bike rental with secure authentication
- Real-time feedback submission with sentiment analysis
- User-friendly interface for booking and management

### For Franchise Operators
- Comprehensive admin dashboard for fleet management
- Real-time analytics and user insights
- Automated feedback processing and sentiment analysis

### For Administrators
- Complete system monitoring and user management
- Advanced analytics and reporting capabilities
- Scalable serverless architecture

## 🚀 Deployment

The application is deployed using AWS serverless architecture:

1. **Lambda Functions**: Deployed as individual serverless functions
2. **API Gateway**: RESTful API endpoints for frontend communication
3. **DynamoDB**: Managed NoSQL database for data storage
4. **CloudFront**: CDN for frontend asset delivery
5. **S3**: Static website hosting for the React frontend

## 📈 Performance & Scalability

- **Serverless Architecture**: Automatic scaling based on demand
- **NoSQL Database**: High-performance data storage and retrieval
- **CDN Integration**: Fast content delivery worldwide
- **Real-Time Processing**: Immediate feedback analysis and user insights

## 🤝 Contributing

This project was developed as part of a comprehensive cloud computing course, demonstrating advanced AWS services integration and modern web development practices.

## 📄 License

This project is developed for educational purposes as part of CSCI 5410 - Cloud Computing course.

## 👨‍💻 Author

**AbdulBasith Mohammed**
- GitHub: [@AbdulBasithMohammed](https://github.com/AbdulBasithMohammed)
- Project: DALScooter - Serverless Bike Rental Platform

---

*Built with ❤️ using AWS Serverless Architecture*