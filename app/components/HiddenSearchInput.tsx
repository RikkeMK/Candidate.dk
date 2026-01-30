// This is a React component that renders hidden input fields based on the current URL search parameters,
// excluding specified keys.

// typescript usage
interface Props {
  currentFilters: URLSearchParams;
  exclude: string[];
}

export default function HiddenInputs({ currentFilters, exclude }: Props) { // typescript usage
  return (
    <>
      {Array.from(currentFilters.entries()).map(([key, value]) => 
        exclude.includes(key) ? null : (
          <input
            key={`${key}-${value}`}
            type="hidden"
            name={key}
            value={value}
          />
        ),
      )}
    </>
  );
}
