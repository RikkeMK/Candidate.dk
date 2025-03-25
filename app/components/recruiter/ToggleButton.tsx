import { Switch } from "~/components/ui/switch";

interface ToggleButtonProps {
  onChange: (enabled: boolean) => void;
  enabled: boolean;
  value?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}

export const ToggleButton = ({
  onChange,
  enabled,
  value,
  name,
  disabled,
  className,
}: ToggleButtonProps) => {
  return (
    <Switch
      checked={enabled}
      onCheckedChange={onChange}
      disabled={disabled}
      name={name}
      className={className}
      value={value}
    />
  );
};
