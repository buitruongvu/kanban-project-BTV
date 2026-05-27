import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Trường này không được bỏ trống")
    .email("Email không hợp lệ"),

  password: z
    .string()
    .min(1, "Password không được bỏ trống")
    .min(6, "Password phải chứa ít nhất 6 ký tự"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z.string().min(1, "Tên không không được bỏ trống"),
    email: z
      .string()
      .min(1, "Trường này không được bỏ trống")
      .email("Email không hợp lệ"),
    phone: z
      .string()
      .min(1, "Số điện thoại không được bỏ trống")
      .refine((val) => !val || /^\+?[\d\s\-\(\)]+$/.test(val), {
        message: "Số điện thoại không hợp lệ",
      }),
    password: z
      .string()
      .min(1, "Password không được bỏ trống")
      .min(6, "Password phải chứa ít nhất 6 ký tự"),
    confirmPassword: z.string().min(1, "Password không được bỏ trống"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu không khớp",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;
