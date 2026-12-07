"use client";
import PatentSmollCard from "@/components/patient/PatentSmollCard";
import { IPatient } from "@/interfaces/patients";

const page = () => {
  //   const [Patient, setPatient] = useState<IPatient | null>(null);
  const Patients: IPatient[] = [
    {
      name: "Mohammed Fetoh",
      age: 21,
      password: "blabla",
      patientId: 1,
      phone: "01021604302",
      username: "mohammedfetoh",
    },
    {
      name: "Mohammed Fetoh",
      age: 21,
      password: "blabla",
      patientId: 2,
      phone: "01021604302",
      username: "mohammedfetoh",
    },
  ];
  return (
    <div className="mt-5 p-5 flex flex-col gap-3">
      <div className="doc-info p-2 border border-ink-black text-[18px]">
        Hello Dr {`Doctor name`}
      </div>
      <section className="flex gap-2">
        <aside className="border border-ink-black">
          <h2 className="text-[16px] uppercase border-b border-ink-black p-2">
            Patients ({`Number of patiant`})
          </h2>
          <div>
            {Patients.map((patient) => {
              return (
                <PatentSmollCard key={patient.patientId} patient={patient} />
              );
            })}
          </div>
        </aside>
      </section>
    </div>
  );
};

export default page;
