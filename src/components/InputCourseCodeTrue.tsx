import { Trash2 } from "lucide-react";
import type { ChangeEvent } from "react";
import type { Course } from "../types";

interface InputCourseCodeTrueProps {
  item: Course;
  handleInput: (e: ChangeEvent<HTMLInputElement>) => void;
  inputValues: Course[];
  deleteInput: (id: number) => void;
}

function InputCourseCodeTrue({
  item,
  handleInput,
  deleteInput,
}: InputCourseCodeTrueProps) {
  if (item) {
    return (
      <div className="font-manrope relative flex flex-wrap w-full justify-between even:bg-[rgba(185,170,170,0.25)] pt-2 pb-2 rounded-lg p-2">
        <div className="flex flex-col items-center mt-1">
          <p className="font-bold text-sm bg-red-20 md:text-lg text-center">
            {item.id + 1}.
          </p>
          <div>
            <button
             type="button"
              onClick={() => deleteInput(item.id)}
              className=" flex items-center text-red-500"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>
        <div className="w-[25%] space-y-2">
          <label htmlFor="code" className="text-sm font-medium md:text-lg">
            Course
            <br />
            Code
          </label>
          <input
            required
            id="code"
            name={item.id + ",code"}
            maxLength={6}
            autoComplete="off"
            onChange={handleInput}
            value={item.code}
            type="text"
            placeholder="GES101"
            className="p-2 border border-teal-500 w-full uppercase rounded md:h-12 md:text-xl"
          />
        </div>
        <div className="w-[15%] space-y-2">
          <label htmlFor="unit" className="text-sm font-medium md:text-lg">
            Course
            <br />
            Unit
          </label>
          <input
            required
            id="unit"
            name={item.id + ",unit"}
            autoComplete="off"
            onChange={handleInput}
            value={item.unit}
            type="number"
            placeholder="2"
            className="p-2 border border-teal-500 w-full appearance-none rounded md:h-12 md:text-xl"
          />
        </div>
        <div className="w-[20%] space-y-2">
          <label htmlFor="grade" className="text-sm font-medium md:text-lg">
            Marks
            <br />
            Scored
          </label>
          <input
            required
            id="grade"
            name={item.id + ",grade"}
            autoComplete="off"
            onChange={handleInput}
            value={item.grade}
             type="number"
            placeholder="79"
            className="p-2 border border-teal-500 w-full rounded md:h-12 md:text-xl"
          />
        </div>
        <div className="w-[20%] mt-5">
          <label htmlFor="aggregate" className="text-sm font-medium md:text-lg">
            Grade
          </label>
          <p
            id={String(item.id)}
            className={`text-4xl pl-2 lg:text-left md:text-5xl font-bold w-full mt-3  ${item.aggregate.color || "text-stone-300"}`}
          >
            {item.aggregate.value || "?"}
          </p>
        </div>
      
      </div>
    );
  }
  return null;
}

export default InputCourseCodeTrue;
