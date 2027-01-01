# Lectura — Online Lecture Scheduling Module

A full-stack web application built using the **MERN Stack (MongoDB, Express.js, React.js, and Node.js)** that enables administrators to manage courses, instructors, and lecture schedules while preventing scheduling conflicts.

The application provides separate role-based dashboards for administrators and instructors with a **Neobrutalism + Bento Grid** interface, ensuring efficient lecture management and scheduling.

## 🚀 Tech Stack

### Frontend
- React.js (v18)
- Vite
- Tailwind CSS (Neobrutalism + Bento Grid design system)
- Lucide React (icons)
- Axios
- React Router DOM

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Bcrypt.js
- Multer (v2.x)

### Cloud Services & Deployment
- Cloudinary – Course image storage and management
- MongoDB Atlas – Cloud database
- Vercel – Frontend and backend deployment

## ✨ Features

### Admin Panel
- Secure administrator authentication.
- View all registered instructors.
- Add and manage courses.
- Add course details including name, level, description, and image.
- Upload course images directly to Cloudinary.
- Optionally assign initial lecture dates during course creation.
- Add multiple lecture batches to existing courses.
- Assign lectures to instructors on specific dates.
- View, filter (by instructor/date), and manage scheduled lectures.
- Prevent instructors from being assigned multiple lectures on the same date (with live UI warning + backend validation).

### Instructor Panel
- Secure instructor authentication.
- View assigned lectures.
- View course names and lecture dates.
- Access only their own assigned schedules.

### Scheduling Conflict Prevention
- Prevents an instructor from being assigned multiple lectures on the same date.
- Validates scheduling requests on the backend.
- Uses MongoDB compound unique indexing to enforce scheduling constraints, including simultaneous assignment requests.

## 📁 Project Structure

```text
Lectura/
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Navbar, BrutalCard, BrutalButton, StatCard, BrutalBadge, AlertBanner, ProtectedRoute, Spinner
│   │   ├── context/          # AuthContext (JWT session state)
│   │   ├── pages/            # Login, Register, AdminDashboard, Courses, CourseDetail, Instructors, Schedule, InstructorDashboard
│   │   ├── services/         # Axios instance & interceptors
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── package.json
│   └── .env
│
├── backend/
│   ├── api/
│   │   └── index.js          # Express entry point (local & Vercel serverless)
│   ├── config/               # db.js (cached Mongoose), cloudinary.js
│   ├── controllers/          # auth, instructor, course, lecture
│   ├── middleware/           # authMiddleware, uploadMiddleware, errorMiddleware
│   ├── models/               # User, Course, Lecture
│   ├── routes/               # authRoutes, instructorRoutes, courseRoutes, lectureRoutes
│   ├── utils/                # dateUtils.js, generateToken.js, seed.js
│   ├── package.json
│   ├── vercel.json
│   ├── .env
│   └── .env.example
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd online-lecture-scheduling
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

CLIENT_URL=http://localhost:5173
PORT=5000
```

*(Optional, first time only)* Seed the database with a default admin and sample instructors:

```bash
npm run seed
```

Default seeded credentials:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@lectura.com` | `password123` |
| Instructor | `rahul@lectura.com` | `password123` |
| Instructor | `priya@lectura.com` | `password123` |
| Instructor | `arjun@lectura.com` | `password123` |
| Instructor | `sneha@lectura.com` | `password123` |
| Instructor | `vikram@lectura.com` | `password123` |

Start the backend locally:

```bash
npm run dev
```

> **Windows PowerShell note:** If `npm` is blocked by execution policy in PowerShell, use `npm.cmd` instead (e.g., `npm.cmd run dev`), or run commands in Command Prompt (`cmd.exe`).

API health check: `http://localhost:5000/api/health`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The application will be available at:

`http://localhost:5173`

## 🗄️ Database Collections

The application uses MongoDB with the following main collections:

### Users
- Name
- Email
- Password (hashed)
- Role (Admin / Instructor)

### Courses
- Course Name
- Level
- Description
- Image URL
- Cloudinary Public ID

### Lectures
- Course ID (ref `Course`)
- Instructor ID (ref `User`)
- Batch Name
- Topic (optional)
- Lecture Date (normalized to UTC midnight `YYYY-MM-DD`)

## 🔌 API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a new account |
| `POST` | `/api/auth/login` | Public | Authenticate & receive JWT |
| `GET` | `/api/auth/me` | Private | Get logged-in user profile |
| `GET` | `/api/instructors` | Admin | List instructors with lecture counts |
| `POST` | `/api/instructors` | Admin | Add a new instructor |
| `DELETE` | `/api/instructors/:id` | Admin | Delete an unassigned instructor |
| `GET` | `/api/courses` | Admin | List all courses with lecture counts |
| `GET` | `/api/courses/:id` | Admin | Get course details & its batches |
| `POST` | `/api/courses` | Admin | Create course (supports image + `initialLectures`) |
| `PUT` | `/api/courses/:id` | Admin | Update course details/image |
| `DELETE` | `/api/courses/:id` | Admin | Delete course & its lectures |
| `GET` | `/api/lectures` | Admin | List/filter all scheduled lectures |
| `POST` | `/api/lectures` | Admin | Schedule a lecture (conflict-checked) |
| `DELETE` | `/api/lectures/:id` | Admin | Remove a scheduled lecture |
| `GET` | `/api/lectures/my` | Instructor | Get logged-in instructor's assigned lectures |

## 📅 Scheduling Logic

The application ensures that an instructor cannot be assigned multiple lectures on the same date.

A compound unique index is created on the `instructorId` and `date` fields:

```javascript
lectureSchema.index(
  {
    instructorId: 1,
    date: 1
  },
  {
    unique: true
  }
);
```

This ensures:

- An instructor can conduct multiple lectures on different dates.
- Different instructors can conduct lectures on the same date.
- An instructor cannot be assigned two lectures on the same date.

The backend normalizes every lecture date to **UTC midnight** (`YYYY-MM-DD`) before querying or saving, and handles duplicate-key errors (`11000`) by returning a `409 Conflict` response to the admin.

## 🖼️ Image Upload Workflow

Course images are managed using Cloudinary.

1. Admin selects a course image from the dashboard.
2. React sends the image to the Express backend using FormData.
3. Multer processes the incoming image.
4. The backend uploads the image to Cloudinary.
5. Cloudinary returns the secure image URL and public ID.
6. MongoDB stores the image URL and public ID along with the course details.
7. React retrieves and displays the image using its Cloudinary URL.

## ☁️ Deployment on Vercel

Both frontend and backend are deployed as **separate Vercel projects** from the same GitHub repository.

### Frontend Deployment

1. Push the project to GitHub.
2. Log in to [Vercel](https://vercel.com/).
3. Import your GitHub repository.
4. Set the Root Directory to `frontend`.
5. Configure the following:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
6. Add the following environment variable:

```env
VITE_API_URL=https://your-backend.vercel.app/api
```

7. Deploy the frontend.

### Backend Deployment

1. Create another project on Vercel.
2. Import the same GitHub repository.
3. Set the Root Directory to `backend`.
4. Configure the backend build and function entry point according to Vercel's Node.js Functions requirements.
5. Add the following environment variables:

```env
MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

CLIENT_URL=https://your-frontend.vercel.app
```

6. Deploy the backend.

### Frontend and Backend Communication

The React frontend communicates with the deployed Express backend through HTTP requests using Axios.

The backend API URL is configured using the `VITE_API_URL` environment variable.

Both projects have separate deployment URLs, but they communicate through API endpoints.

**Example:**

```text
Frontend:
https://your-frontend.vercel.app

Backend:
https://your-backend.vercel.app
```

The backend uses Vercel Functions to handle incoming API requests rather than running a permanently active Express server.

### Important Deployment Notes
- Configure CORS to allow requests from the deployed frontend.
- Keep all database credentials and API secrets in Vercel environment variables.
- Never expose the Cloudinary API secret or JWT secret in frontend code.
- Configure MongoDB Atlas Network Access to allow connections from your deployed backend. Vercel's outbound IPs may vary, so account for this when configuring access.
- Ensure MongoDB connections are reused where possible to avoid unnecessary connections in serverless functions.
- Redeploy after changing environment variables.

## 🔮 Future Enhancements

- Calendar-based lecture scheduling.
- Email notifications for lecture assignments.
- Lecture rescheduling and cancellation.
- Instructor availability management.
- Dashboard analytics and reporting.

## 👨‍💻 Author

**Amit Gupta**

MERN Stack Developer

GitHub: [amitgupta1111](https://github.com/amitgupta1111)

---

⭐ If you find this project useful, feel free to star the repository!

Admin:      admin@lectura.com / password123
  Instructor: rahul@lectura.com / password123