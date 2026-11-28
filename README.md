# ChurnGuard – Customer Churn Prediction & Retention Analytics

ChurnGuard is a machine learning-powered web application designed to help businesses analyze customer churn, identify customers at risk of leaving, and explore customer retention insights through an interactive dashboard.

The application allows users to upload customer datasets in CSV format, generate churn predictions through a trained machine learning model, visualize customer risk levels, and download prediction reports.

## Live Application

- **Live Demo:** https://churn-guard-final.vercel.app/
- **Frontend Repository:** https://github.com/saqlinn/churn-guard-final
- **Backend Repository:** https://github.com/saqlinn/churn-prediction-api
- **Frontend Hosting:** Vercel
- **Backend Hosting:** Render

## Project Overview

Customer churn is a major challenge for businesses that rely on long-term customer relationships. Identifying customers who may discontinue a service helps organizations understand customer behavior and plan retention strategies.

ChurnGuard addresses this problem by integrating a trained machine learning model with an interactive web dashboard. Users can upload customer data and receive churn probability scores and risk classifications for individual customers.

## Interface of the project
<img width="941" height="463" alt="Screenshot 2026-11-28 212843" src="https://github.com/user-attachments/assets/f4248785-bf0e-4a84-872c-9f5f40b8cb49" />
<img width="959" height="473" alt="image" src="https://github.com/user-attachments/assets/e8ec667d-ab44-465d-ab38-36887cc79d9b" />


## Key Features

- **CSV Data Upload:** Upload customer datasets to generate churn predictions.
- **Machine Learning Predictions:** Generate churn probability scores using a trained classification model.
- **Customer Risk Classification:** Categorize customers into Low, Medium, and High risk levels.
- **Interactive Dashboard:** View customer statistics and churn distribution.
- **Analytics & Visualization:** Explore customer risk patterns through interactive charts.
- **Customer-Level Insights:** Search and filter prediction results.
- **Report Downloads:** Export prediction results in CSV, Excel, and text formats.
- **Responsive Interface:** Access the dashboard across different screen sizes.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, TypeScript, Vite |
| UI & Styling | Tailwind CSS, shadcn/ui |
| Data Visualization | Recharts |
| State Management | React Context API, TanStack Query |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas, NumPy |
| Model Serialization | Joblib |
| API Communication | REST API |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

## System Architecture

```text
              User
                |
                v
       ChurnGuard Dashboard
          React + TypeScript
                |
                v
        CSV File Upload
                |
                v
         FastAPI Backend
             Render
                |
                v
       Data Preprocessing
                |
                v
       Trained ML Model
         Scikit-learn
                |
                v
       Churn Probability
                |
                v
       Customer Risk Levels
          Low / Medium / High
                |
                v
          JSON Response
                |
                v
       Interactive Dashboard
                |
                v
        Analytics & Reports
```

## Application Workflow

1. The user accesses the ChurnGuard web application.
2. The user uploads a customer dataset in CSV format.
3. The frontend sends the uploaded file to the FastAPI backend.
4. The backend preprocesses the customer data and aligns it with the trained model's expected features.
5. The trained machine learning model generates churn probability scores.
6. The backend classifies customers into different risk categories.
7. The prediction results are returned to the frontend and displayed through the dashboard.
8. Users can explore analytics, filter customers, and download prediction reports.

## Backend API Integration

The frontend communicates with the deployed FastAPI backend through a REST API.

**Backend API Endpoint:**

```text
https://churn-prediction-api-a6ei.onrender.com/predict
```

The frontend currently uses this endpoint directly in:

```text
src/components/dashboard/FileUploader.tsx
```

The backend processes uploaded CSV files using the trained model and returns customer-level churn probabilities and risk classifications.

## Project Structure

```text
churn-guard-final/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── FileUploader.tsx
│   │   │   ├── PredictionsTable.tsx
│   │   │   └── ChurnCharts.tsx
│   │   │
│   │   └── ui/
│   │
│   ├── contexts/
│   │   ├── AuthContext.tsx
│   │   └── ChurnDataContext.tsx
│   │
│   ├── layouts/
│   │
│   ├── pages/
│   │   ├── Index.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── UploadPage.tsx
│   │   ├── AnalyticsPage.tsx
│   │   ├── DownloadsPage.tsx
│   │   └── ProfilePage.tsx
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── package.json
├── vite.config.ts
└── README.md
```

*Note: This is a representative overview of the frontend structure.*

## Run Locally

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/saqlinn/churn-guard-final.git
```

### 2. Navigate to the project directory

```bash
cd churn-guard-final
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Open the application

```text
http://localhost:8080
```

The frontend connects to the deployed Render backend using the API URL configured in `FileUploader.tsx`.

To run the application with a local backend, update that URL to point to your local FastAPI server.

## Deployment

The application is deployed using separate frontend and backend services.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| Source Code | GitHub |

The frontend communicates with the backend through HTTP requests to generate customer churn predictions.

## Future Improvements

- Implement consistent, model-based customer risk thresholds.
- Evaluate model performance using ROC-AUC, precision, recall, and F1-score.
- Add secure user authentication and authorization.
- Introduce persistent storage for uploaded datasets and prediction history.
- Add advanced customer segmentation and retention recommendations.
- Improve API security, validation, and error handling.

## Author

**Saqlin Mustaq M**

B.Tech – Artificial Intelligence and Data Science

- **GitHub:** https://github.com/saqlinn
- **LinkedIn:** https://www.linkedin.com/in/saqlin-mustaq-94021129a/

---

*ChurnGuard – Turning customer data into actionable churn insights.*
