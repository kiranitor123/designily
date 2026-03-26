# Designily - Booking Application 📅

A modern booking management application built with Next.js that allows users to manage their bookings and sync them with Google Calendar.

## 🚀 Features

- **User Authentication**: Secure login system with JWT token management
- **Booking Management**: Create, view, and delete bookings with an intuitive interface
- **Dashboard**: Clean and responsive dashboard to manage all bookings
- **Google Calendar Integration**: Sync bookings with Google Calendar (backend integration)
- **Modern UI**: Beautiful interface built with Tailwind CSS and Lucide React icons
- **TypeScript**: Fully typed application for better development experience
- **Responsive Design**: Mobile-friendly design that works on all devices

## 🛠️ Tech Stack

- **Frontend**: Next.js 16.2.1, React 19.2.4
- **Styling**: Tailwind CSS 4.2.2
- **Icons**: Lucide React
- **Authentication**: JWT tokens with httpOnly cookies and localStorage fallback
- **HTTP Client**: Custom API wrapper with automatic token handling
- **Testing**: Jest with React Testing Library
- **TypeScript**: Full TypeScript support

## 📁 Project Structure

```
src/
├── app/
│   ├── components/
│   │   └── BookingModal.tsx    # Modal for creating new bookings
│   ├── dashboard/
│   │   └── page.tsx            # Main dashboard page
│   ├── login/
│   │   └── page.tsx            # Login page
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Landing page
│   └── globals.css             # Global styles
├── lib/
│   └── api.ts                  # API utility functions
└── proxy.ts                    # Next.js middleware for route protection
```

## 🚀 Getting Started

### Prerequisites

- Node.js (version 18 or higher)
- npm, yarn, pnpm, or bun
- Backend API running on `http://localhost:3000`

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd frontend
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

3. Start the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 🧪 Testing

The project includes a comprehensive test suite using Jest and React Testing Library.

### Available Test Commands

```bash
# Run tests once
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### API Configuration

The application expects a backend API running on `http://localhost:3000` with the following endpoints:

- `POST /auth/login` - User authentication
- `GET /bookings` - Fetch all bookings
- `POST /bookings` - Create a new booking
- `DELETE /bookings/:id` - Delete a booking

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage

## 🔐 Authentication

The application uses JWT tokens for authentication:

- Tokens are stored in httpOnly cookies for security
- Fallback to localStorage for client-side access
- Automatic token refresh and logout on token expiration
- Route protection using Next.js middleware

## 🎨 UI Components

The application uses modern UI components:

- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Custom components** for booking management
- **Responsive design** for mobile and desktop

## 🚀 Deployment

### Run the Application

```bash
npm run start
```

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🔗 Related Links

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Lucide React Icons](https://lucide.dev/)
