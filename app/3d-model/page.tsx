import HumanDentition3D from "@/components/dental/HumanDentition3D";
export const metadata = { title: "3D Model" };
const page = () => {
  return (
    <main className="mx-auto w-full max-w-7xl">
      <HumanDentition3D />
    </main>
  );
};

export default page;
