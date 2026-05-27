import { Link, useNavigate } from "react-router-dom";
import Input from "../ui/input/Input";
import { useForm } from "react-hook-form";
import { registerSchema, type RegisterFormData } from "@/schemas/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRegisterMutation } from "@/store/api/baseApi";
import { toast } from "sonner";

export default function RegisterForm() {
  const [registerApi, { isLoading }] = useRegisterMutation();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (formData: RegisterFormData) => {
    const { confirmPassword, ...registerData } = formData;
    try {
      const result = await registerApi(registerData);
      toast.success(result.data?.message || "Đăng ký thành công!");
      navigate("/auth/login");
    } catch (error: any) {
      toast.error(error.data?.message);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <Input
          {...register("name")}
          error={errors.name?.message}
          label="Fullname"
          require
        />
      </div>
      <div>
        <Input
          {...register("email")}
          error={errors.email?.message}
          label="Email"
          require
        />
      </div>
      <div>
        <Input
          {...register("phone")}
          error={errors.phone?.message}
          label="Phone"
          require
        />
      </div>
      <div>
        <Input
          {...register("password")}
          error={errors.password?.message}
          type="password"
          label="Password"
          require
        />
      </div>
      <div>
        <Input
          {...register("confirmPassword")}
          error={errors.confirmPassword?.message}
          type="password"
          label="Confirm Password"
          require
        />
      </div>
      <button
        disabled={isLoading}
        type="submit"
        className="cursor-pointer inline-flex items-center justify-center rounded-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none bg-blue-600 text-white hover:bg-blue-700 h-10 px-4 py-2 w-full"
      >
        {isLoading ? "Creating Account" : "Create Account"}
      </button>
      <p className="mt-2 text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link
          className="font-medium text-blue-600 hover:text-blue-500"
          to="/auth/login"
          data-discover="true"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
