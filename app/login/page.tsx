import Logo from "@/components/logo/Logo";
import RadioBtn from "@/components/RadioBtn";
import Link from "next/link";
import { FaLock } from "react-icons/fa6";
import { IoPerson } from "react-icons/io5";

const page = () => {
  return (
    <main className="min-h-screen flex justify-center items-center login-bg">
      <form className="flex flex-col gap-2 bg-white rounded-md w-fit p-6 ring-1 login-card ">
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
              name="username"
              required
              className="bg-cream p-1 pl-2 border-none outline-none w-full"
              placeholder="Enter Your Username"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="font-bold">
            Password
          </label>
          <div className="flex bg-cream items-center rounded-lg p-1 pl-3 border border-[#ddd]">
            <FaLock size={22} />
            <input
              type="password"
              name="password"
              required
              className="bg-cream p-1 pl-2 border-none outline-none w-full"
              placeholder="Enter Your Password"
            />
          </div>
        </div>
        <div className="flex p-1 gap-2">
          <RadioBtn value="doctor" />
          <RadioBtn value="receptionist" />
          <RadioBtn value="patient" />
        </div>
        <button className="bg-[#538d97] p-2 text-cream rounded-full hover:bg-[#172b3a] duration-100 cursor-pointer login-btn">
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
    </main>
  );
};

export default page;
