import '@testing-library/jest-dom'

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    refresh: jest.fn(),
  }),
  usePathname: () => '/',
}))

// Mock js-cookie
jest.mock('js-cookie', () => ({
  default: {
    set: jest.fn(),
    get: jest.fn(),
    remove: jest.fn(),
  },
}))

// Mock API calls by default
global.fetch = jest.fn()
