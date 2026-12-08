"use client";

import Logo from "@/components/logo/Logo";
import RadioBtn from "@/components/Ui/RadioBtn";
import Link from "next/link";
import { FaLock } from "react-icons/fa6";
import { IoPerson } from "react-icons/io5";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Username is required")
    .min(3, "Username must be at least 3 characters"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters"),
  role: z.enum(["doctor", "receptionist", "patient"], {
    message: "Please select a role",
  }),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

const LoginForm = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    console.log(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-2 bg-white rounded-md w-fit p-6 ring-1 login-card "
    >
      <div className="flex flex-col text-center items-center gap-2">
        <div className="login-logo">
          <Logo className="w-12 h-12" />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-ink-black">Welcome Back </h1>
          <p className="text-ink-black">Sign In To Dentaflow</p>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="username" className="font-bold">
          Username
        </label>
        <div className="flex bg-cream items-center rounded-lg p-1 pl-3 border border-[#ddd]">
          <IoPerson size={22} />
          <input
            type="text"
            {...register("username")}
            className="bg-cream p-1 pl-2 border-none outline-none w-full"
            placeholder="Enter Your Username"
          />
        </div>
        {errors.username && (
          <p className="text-red-600 text-sm">{errors.username.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="font-bold">
          Password
        </label>
        <div className="flex bg-cream items-center rounded-lg p-1 pl-3 border border-[#ddd]">
          <FaLock size={22} />
          <input
            type="password"
            {...register("password")}
            className="bg-cream p-1 pl-2 border-none outline-none w-full"
            placeholder="Enter Your Password"
          />
        </div>
        {errors.password && (
          <p className="text-red-600 text-sm">{errors.password.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex p-1 gap-2">
          <RadioBtn value="doctor" {...register("role")} />
          <RadioBtn value="receptionist" {...register("role")} />
          <RadioBtn value="patient" {...register("role")} />
        </div>
        {errors.role && (
          <p className="text-red-600 text-sm">{errors.role.message}</p>
        )}
      </div>
      <button
        disabled={isSubmitting}
        className="bg-[#538d97] p-2 text-cream rounded-full hover:bg-[#172b3a] duration-100 cursor-pointer login-btn"
      >
        Login
      </button>
      <div className="flex gap-1 justify-center">
        <span>New To DentaLens ?</span>
        <Link
          href={""}
          className="hover:underline underline-offset-2 text-[#0d7a6e] font-bold"
        >
          Create an Account
        </Link>
      </div>
    </form>
  );
};

export default LoginForm;
