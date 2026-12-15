import { forwardRef, InputHTMLAttributes } from "react";
import { FaUserDoctor } from "react-icons/fa6";
import { IoPerson } from "react-icons/io5";
import { MdOutlineSupportAgent } from "react-icons/md";

interface IProps extends InputHTMLAttributes<HTMLInputElement> {
  value: string;
}

const RadioBtn = forwardRef<HTMLInputElement, IProps>(
  ({ value, ...props }, ref) => {
    return (
      <div className="relative">
        <input
          type="radio"
          id={value}
          value={value}
          className="login-radioBtn absolute left-1 top-1 z-10 h-5 w-5 cursor-pointer accent-[#0d7a6e] "
          {...props}
          ref={ref}
        />
        <label
          htmlFor={value}
          className="role-card flex flex-col items-center text-sm md:text-[16]"
        >
          {value.toLowerCase() === "doctor" ? (
            <FaUserDoctor size={32} />
          ) : value.toLowerCase() === "patient" ? (
            <IoPerson size={32} />
          ) : (
            <MdOutlineSupportAgent size={32} />
          )}
          {value.toUpperCase()}
        </label>
      </div>
    );
  },
);

RadioBtn.displayName = "RadioBtn";

export default RadioBtn;
