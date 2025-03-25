import { Switch } from "@headlessui/react";

interface ToggleButtonProps {
  onChange: (enabled: boolean) => void;
  enabled: boolean;
  value?: string;
  name?: string;
  disabled?: boolean;
}

export const ToggleButton = ({
  onChange,
  enabled,
  value,
  name,
  disabled,
}: ToggleButtonProps) => {
  return (
    <div>
      <Switch
        disabled={disabled}
        checked={enabled}
        onChange={(enabled) => onChange(enabled)}
        value={value}
        name={name}
        className={`${enabled ? "bg-slate-600" : "bg-slate-400 dark:bg-slate-400"}
        relative inline-flex h-[28px] w-[56px] shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2  focus-visible:ring-white/75 `}
      >
        <span
          aria-hidden="true"
          className={`${enabled ? "translate-x-7" : "translate-x-0"}
            pointer-events-none inline-block h-[24px] w-[24px] transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out`}
        />
      </Switch>
    </div>
  );
};
