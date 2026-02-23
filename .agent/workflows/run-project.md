---
description: how to run the backend and frontend applications
---

### 1. Start the Backend
1. Open a terminal and navigate to the `backend` directory:
   ```powershell
   cd backend
   ```
2. (First time only) Install the required dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
3. Run the FastAPI application:
   ```powershell
   python main.py
   ```
   The backend will start and list `http://0.0.0.0:8000`. **Important**: In your browser, you must use [http://localhost:8000](http://localhost:8000) or [http://127.0.0.1:8000](http://127.0.0.1:8000).

### 2. Start the Frontend
1. Open a **new** terminal and navigate to the `frontend` directory:
   ```powershell
   cd frontend
   ```
2. (First time only) Install the npm dependencies:
   ```powershell
   npm install
   ```
3. Run the Vite development server:
   ```powershell
   npm run dev
   ```
   The frontend will start on [http://localhost:3000](http://localhost:3000).

### 3. Verify Connection
1. Open your browser and go to [http://localhost:3000](http://localhost:3000).
2. Upload a `.docx` file and click **Initialize Transformation**.
3. The "Intelligent Preview" should display the AI-processed structure of your document.
