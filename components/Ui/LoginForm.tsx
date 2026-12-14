"use client";

import Logo from "@/components/logo/Logo";
import RadioBtn from "@/components/Ui/RadioBtn";
import Link from "next/link";
import { useState } from "react";
import { FaLock, FaEye, FaEyeSlash } from "react-icons/fa6";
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
  const [showPassword, setShowPassword] = useState(false);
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
      className="flex flex-col gap-3 bg-white rounded-3xl w-fit p-6 ring-1 ring-black/5 shadow-xl shadow-black/10 login-card"
    >
      <div className="flex flex-col text-center items-center gap-2">
        <div className="login-logo">
          <Logo className="w-12 h-12" />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-ink-black">Welcome back</h1>
          <p className="text-ink-black/60">Sign in to DentaLens</p>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="username" className="font-bold">
          Username
        </label>
        <div className="flex bg-white items-center rounded-lg p-1 pl-3 border border-[#c9d6d2] focus-within:border-[#538d97] focus-within:ring-2 focus-within:ring-[#538d97]/25 transition">
          <IoPerson size={20} className="text-ink-black/60 shrink-0" />
          <input
            type="text"
            {...register("username")}
            className="bg-transparent p-1 pl-2 border-none outline-none w-full placeholder:text-ink-black/40"
            placeholder="Enter your username"
          />
        </div>
        {errors.username && (
          <p className="text-red-600 text-sm">{errors.username.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex justify-between items-center">
          <label htmlFor="password" className="font-bold">
            Password
          </label>
        </div>
        <div className="flex bg-white items-center rounded-lg p-1 pl-3 pr-2 border border-[#c9d6d2] focus-within:border-[#538d97] focus-within:ring-2 focus-within:ring-[#538d97]/25 transition">
          <FaLock size={18} className="text-ink-black/60 shrink-0" />
          <input
            type={showPassword ? "text" : "password"}
            {...register("password")}
            className="bg-transparent p-1 pl-2 border-none outline-none w-full placeholder:text-ink-black/40"
            placeholder="Enter your password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-ink-black/50 hover:text-ink-black cursor-pointer shrink-0"
            aria-label="Toggle password visibility"
          >
            {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
          </button>
        </div>
        {errors.password && (
          <p className="text-red-600 text-sm">{errors.password.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <div className="grid grid-cols-3 gap-2 p-1">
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
        className="bg-[#538d97] p-2 text-cream font-semibold rounded-full hover:bg-[#172b3a] transition duration-300 cursor-pointer login-btn"
      >
        Login
      </button>
      <div className="flex gap-1 justify-center">
        <span>New to DentaLens?</span>
        <Link
          href={""}
          className="hover:underline underline-offset-2 text-[#0d7a6e] font-bold"
        >
          Book an appointment
        </Link>
      </div>
    </form>
  );
};

export default LoginForm;
