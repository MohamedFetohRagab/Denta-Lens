import LoginForm from "@/components/Ui/LoginForm";
export const metadata = { title: "Login" };
const page = () => {
  return (
    <div className="-mt-24 -mx-4  min-h-screen w-screen login-bg flex items-center justify-center pt-24 px-4 pb-10">
      <LoginForm />
    </div>
  );
};

export default page;
