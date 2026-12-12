import { Trash2 } from "lucide-react";
import type { ChangeEvent } from "react";
import type { Course } from "../types";

interface InputCourseCodeFalseProps {
  item: Course;
  handleInput: (e: ChangeEvent<HTMLInputElement>) => void;
  inputValues: Course[];
  deleteInput: (id: number) => void;
}

function InputCourseCodeFalse({
  item,
  handleInput,
  deleteInput,
}: InputCourseCodeFalseProps) {
  return (
    <div
      key={item.id + "2"}
      className="font-manrope relative flex flex-wrap w-full justify-between bg-red-20 even:bg-[rgba(185,170,170,0.25)] pt-2 pb-2 rounded-lg p-2"
    >
      <div className="flex flex-col items-center mt-1">
        <p className="font-bold text-sm bg-red-20 md:text-lg text-center">
          {item.id + 1}.
        </p>
        <div>
          <button
           type="button"
            onClick={() => deleteInput(item.id)}
            aria-label={`Delete course ${item.id + 1}`}
            className=" flex items-center text-red-500"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>
      <div className="w-[25%] space-y-2">
        <label
          htmlFor={`unit-${item.id}`}
          className="text-sm font-medium md:text-lg"
        >
          Course
          <br />
          Unit
        </label>
        <input
          required
          id={`unit-${item.id}`}
          aria-label={`Course ${item.id + 1} units`}
          name={item.id + ",unit"}
          autoComplete="off"
          onChange={handleInput}
          value={item.unit}
          type="number"
          placeholder="2"
          className="p-2 border border-teal-500 w-full appearance-none rounded md:h-12 md:text-xl"
        />
      </div>
      <div className="w-[25%] space-y-2">
        <label
          htmlFor={`grade-${item.id}`}
          className="text-sm font-medium md:text-lg"
        >
          Marks
          <br />
          Scored
        </label>
        <input
          required
          id={`grade-${item.id}`}
          aria-label={`Course ${item.id + 1} marks scored`}
          name={item.id + ",grade"}
          autoComplete="off"
          onChange={handleInput}
          value={item.grade}
           type="number"
          placeholder="79"
          className="p-2 border border-teal-500 w-full rounded md:h-12 md:text-xl"
        />
      </div>
      <div className="w-[25%] mt-5 md:mt-5">
        <label className="text-sm font-medium md:text-lg">Grade</label>
        <p
          id={String(item.id)}
          aria-live="polite"
          aria-atomic="true"
          aria-label={`Grade for course ${item.id + 1}`}
          className={` text-4xl pl-2 md:text-5xl lg:text-left font-bold w-full mt-3 md:mt-3  ${item.aggregate.color || "text-stone-300"}`}
        >
          
            {item.aggregate.value || "?"}
        </p>
      </div>
     
    </div>
  );
}

export default InputCourseCodeFalse;
