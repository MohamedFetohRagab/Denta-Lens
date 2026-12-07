import { IPatient } from "@/interfaces/patients";

interface IProps {
  patient: IPatient;
}

const PatentSmollCard = ({
  patient: {
    age,
    name,
    password,
    patientId,
    phone,
    username,
    teethImage,
    xRay,
  },
}: IProps) => {
  return (
    <div key={patientId} className={`p-2 border-b border-ink-black `}>
      <h3 className="text-[16px] font-bold">{name}</h3>
      <div className="flex justify-between text-[14px]">
        <span>Age {age}</span>
        <span>{teethImage?.length ?? 0} Teeth Image(s)</span>
      </div>
    </div>
  );
};

export default PatentSmollCard;
