import { useState } from "react";


function Input({
  type,
  placeholder,
  value,
  onChange,
}) {


  const [showPassword, setShowPassword] = useState(false);


  const inputType =
    type === "password" && showPassword
      ? "text"
      : type;



  return (

    <div className="relative">


      <input

        type={inputType}

        placeholder={placeholder}

        value={value}

        onChange={onChange}

        className="w-full p-3 pr-16 rounded-lg bg-slate-800 text-white border border-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-400"

      />



      {
        type === "password" && (

          <button

            type="button"

            onClick={() =>
              setShowPassword(!showPassword)
            }

            className="absolute right-3 top-3 text-sm text-cyan-400"

          >

            {
              showPassword
                ? "Hide"
                : "Show"
            }

          </button>

        )
      }


    </div>

  );
}


export default Input;