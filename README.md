# 🚀 Assured Gig MVP - Beginner's Guide

## 📖 What is This Project?

Assured Gig MVP is a web application that helps people find and manage gig work opportunities. Think of it like a digital marketplace where people can find temporary jobs or "gigs" and manage their work.

## 🎯 Who is This For?

- 👨‍💻 New developers learning web development
- 🎓 Students working on their first real project
- 🔍 Anyone interested in understanding a modern web application

## 🛠️ What You Need to Get Started

Before you begin, make sure you have these installed on your computer:
- [Node.js](https://nodejs.org/) (version 18 or higher)
- [Git](https://git-scm.com/)
- A code editor (like [VS Code](https://code.visualstudio.com/))

## 🚀 How to Get Started (Step by Step)

### 1. Get the Code
```bash
# Copy this project to your computer
git clone https://github.com/Tejmul/Assuredgig-mvp.git

# Go into the project folder
cd assured-gig-mvp
```

### 2. Install Dependencies
```bash
# Install all the required packages
npm install
```

### 3. Set Up Environment
Create a new file called `.env.local` (or `.env`) in the project root. **Required for API calls:**

```env
# Backend API (must match your server; default in code is localhost:8000)
NEXT_PUBLIC_API_BASE_URL="http://localhost:8000/api/v1/"
```

Optional if you use a separate database or add NextAuth later:

```env
DATABASE_URL="your-database-url"
NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Start the Development Server
```bash
# Start the development server
npm run dev
```

Now open your browser and go to: http://localhost:3000

## 📚 Architecture and developer documentation

For diagrams, data flow, route maps, and API usage, see the **[docs](./docs/README.md)** folder:

- **[Architecture](./docs/ARCHITECTURE.md)** — system context, Mermaid diagrams, auth and HTTP layers
- **[Routes and API](./docs/ROUTES_AND_API.md)** — every app route and REST/WebSocket path the UI calls
- **[Developer guide](./docs/DEVELOPER_GUIDE.md)** — environment variables, `'use client'`, adding pages, Axios usage

## 📁 Understanding the Project Structure

Here's what each folder in the project does:

```
src/
├── app/                    # Next.js App Router: pages, layouts, route segments
│   ├── layout.tsx          # Root layout (providers, footer, scroll progress)
│   ├── page.tsx            # Homepage
│   ├── auth/               # Login, register, forgot password
│   ├── gigs/               # Gig listing, detail, apply, applications
│   ├── portfolios/         # Portfolio CRUD and public views
│   ├── contract/           # Contracts, drafts, milestones
│   ├── chat/               # Chat list and room (WebSocket)
│   ├── dashboard/          # Client / freelancer dashboards
│   └── …                   # profile, contact, jobs, meetings, etc.
│
├── components/
│   ├── ui/                 # Radix-based primitives (button, dialog, …)
│   ├── layout/             # Navbar, MainLayout
│   ├── sections/           # Landing page sections (Hero, FAQ, …)
│   ├── magicui/            # Marketing / motion components
│   └── auth/               # AuthWrapper and feature components
│
├── context/                # Theme, Auth (JWT session), Toast
├── hooks/                  # e.g. useWebSocket for chat
├── lib/                    # axios instance, utils, mockData
└── registry/               # Example / demo registry components

docs/                       # Architecture diagrams and guides (see link above)
```

## 🎨 Key Technologies Explained

### 1. Next.js
- What it is: A framework for building React applications
- Why we use it: Makes building websites faster and easier
- [Learn More](https://nextjs.org/learn/basics/create-nextjs-app)

### 2. TypeScript
- What it is: A programming language that adds types to JavaScript
- Why we use it: Helps catch errors before running the code
- [Learn More](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html)

### 3. Tailwind CSS
- What it is: A CSS framework for styling
- Why we use it: Makes styling easier with pre-built classes
- [Learn More](https://tailwindcss.com/docs/installation)

### 4. Prisma (optional dependency)
- Prisma is listed in `package.json` but **this frontend repo does not include a schema or database access code**. The live app talks to a **remote REST API** via Axios. Prisma may be used in a separate backend or reserved for future work.
- [Learn More](https://www.prisma.io/docs/getting-started)

## 🔑 Main Features

1. **User Authentication**
   - Sign up and login
   - Secure password handling
   - User profile management

2. **Gig Management**
   - Create new gigs
   - Browse available gigs
   - Apply for gigs
   - Track your applications

3. **User Dashboard**
   - View your active gigs
   - Track earnings
   - Manage profile settings

## 💻 Development Commands

Here are the main commands you'll use:

```bash
# Start the development server
npm run dev

# Build the project for production
npm run build

# Start the production server
npm run start

# Check for code errors
npm run lint
```

## 🐛 Common Issues and Solutions

1. **"Module not found" error**
   - Solution: Run `npm install` again

2. **Database connection issues**
   - Check your `.env` file
   - Make sure your database is running

3. **Port 3000 is already in use**
   - Solution: Close other applications using port 3000
   - Or use a different port: `npm run dev -- -p 3001`

## 📚 Learning Resources

### For Complete Beginners
- [Next.js Tutorial](https://nextjs.org/learn/basics/create-nextjs-app)
- [React Basics](https://reactjs.org/tutorial/tutorial.html)
- [TypeScript for Beginners](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html)

### For Intermediate Developers
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Assured Gig docs: Architecture](./docs/ARCHITECTURE.md)

## 🤝 How to Contribute

1. **Find an Issue**
   - Look for issues labeled "good first issue"
   - Comment on the issue you want to work on

2. **Make Changes**
   ```bash
   # Create a new branch
   git checkout -b fix/your-fix-name

   # Make your changes
   # Test your changes
   # Commit your changes
   git commit -m "fix: your fix description"

   # Push your changes
   git push origin fix/your-fix-name
   ```

3. **Create a Pull Request**
   - Go to GitHub
   - Click "New Pull Request"
   - Follow the template

## 📞 Need Help?

- Open an issue on GitHub
- Join our community chat
- Check the documentation

## 📝 License

This project is open source and available under the MIT License. Feel free to use it for learning or building your own projects!
