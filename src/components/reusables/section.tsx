import React from "react";

interface IAction {
  name: string;
  function: () => void;
  disabled?: boolean;
}

interface ISection {
  name: string;
  description?: string;
  filepath?: string;
  actions: IAction[];
  children?: React.ReactNode;
}

const Section = ({ name, description, actions, children }: ISection) => {
  return (
    <div className="py-4 my-4 text-[var(--foreground)]">
      <div className="flex flex-col md:flex-row gap-2 md:items-center my-4">
        <h3 className="text-[20px] font-semibold">{name}</h3>
      </div>
      <p className="text-[16px] font-light text-[var(--muted)]">{description}</p>

      {children && <div className="my-4">{children}</div>}

      <div className="flex flex-row flex-wrap gap-2 my-4">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={action.function}
            disabled={action.disabled}
            className={`button ${
              action.disabled ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {action.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Section;
