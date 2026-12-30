import { z } from 'zod';
import { PRODUCT_CATEGORIES } from './constants';

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(80, 'Full name must be at most 80 characters'),
    email: z.string().trim().email('Please enter a valid email address'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .max(128, 'Password must be at most 128 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const productFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Product name must be at least 2 characters')
    .max(120, 'Product name must be at most 120 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Please provide at least 10 characters of description')
    .max(2000, 'Description must be at most 2000 characters'),
  category: z.enum(PRODUCT_CATEGORIES, {
    errorMap: () => ({ message: 'Please select a category' }),
  }),
  price: z.coerce
    .number({ invalid_type_error: 'Enter a valid price in INR' })
    .min(0, 'Price cannot be negative')
    .max(1000000, 'Price cannot exceed ₹10,00,000'),
  availableQuantity: z.coerce
    .number({ invalid_type_error: 'Enter a valid whole number' })
    .int('Quantity must be a whole number')
    .min(1, 'Initial quantity must be at least 1')
    .max(10000, 'Quantity cannot exceed 10,000')
    .optional(),
  hostelName: z
    .string()
    .trim()
    .max(80, 'Hostel name must be at most 80 characters')
    .optional()
    .default(''),
  sellerRoomNumber: z
    .string()
    .trim()
    .min(1, 'Room number is required for pickup')
    .max(40, 'Room number must be at most 40 characters'),
});

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Full name must be at most 80 characters'),
});
