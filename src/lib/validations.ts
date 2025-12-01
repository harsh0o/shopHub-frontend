import * as yup from 'yup';

export const loginSchema = yup.object({
  email: yup
    .string()
    .email('Please enter a valid email address')
    .required('Email is required')
    .max(255, 'Email must be less than 255 characters')
    .defined(),
  password: yup
    .string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters')
    .defined(),
});

export const registerSchema = yup.object({
  name: yup
    .string()
    .required('Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters')
    .defined(),
  email: yup
    .string()
    .email('Please enter a valid email address')
    .required('Email is required')
    .max(255, 'Email must be less than 255 characters')
    .defined(),
  password: yup
    .string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters')
    .max(50, 'Password must be less than 50 characters')
    .defined(),
  confirmPassword: yup
    .string()
    .required('Please confirm your password')
    .oneOf([yup.ref('password')], 'Passwords must match')
    .defined(),
});

export const productSchema = yup.object({
  name: yup
    .string()
    .required('Product name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(200, 'Name must be less than 200 characters')
    .defined(),
  description: yup
    .string()
    .required('Description is required')
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description must be less than 2000 characters')
    .defined(),
  price: yup
    .number()
    .required('Price is required')
    .positive('Price must be positive')
    .max(999999, 'Price must be less than 999999')
    .defined(),
  stock: yup
    .number()
    .required('Stock is required')
    .integer('Stock must be a whole number')
    .min(0, 'Stock cannot be negative')
    .defined(),
  category_id: yup
    .number()
    .required('Category is required')
    .positive('Please select a category')
    .defined(),
  meta_title: yup
    .string()
    .max(60, 'Meta title must be less than 60 characters')
    .default(''),
  meta_description: yup
    .string()
    .max(160, 'Meta description must be less than 160 characters')
    .default(''),
  meta_keywords: yup
    .string()
    .max(255, 'Meta keywords must be less than 255 characters')
    .default(''),
});

export const categorySchema = yup.object({
  name: yup
    .string()
    .required('Category name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters')
    .defined(),
  description: yup
    .string()
    .max(500, 'Description must be less than 500 characters')
    .default(''),
});

export type LoginFormData = yup.InferType<typeof loginSchema>;
export type RegisterFormData = yup.InferType<typeof registerSchema>;
export type ProductFormData = yup.InferType<typeof productSchema>;
export type CategoryFormData = yup.InferType<typeof categorySchema>;
