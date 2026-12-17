type FieldTypes = {
  lable: string;
  name: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
  error?: string[];
  maxLength?: number;
  minLength?: number;
  pattern?: string;
};

export default function Field({ lable, name,type, placeholder, defaultValue, error, maxLength, minLength, pattern }: FieldTypes) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={name} className="text-sm font-medium text-gray-700">
        {lable}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        maxLength={maxLength}
        minLength={minLength}
        placeholder={placeholder}
        required
        pattern={pattern}
        className={`w-full px-3 py-2 bg-transparent text-sm rounded-md shadow-xs outline-none
          ${error ? "border border-red-600" : "border border-border"}`}
        defaultValue={defaultValue}
      />
      {error &&
        error.map((msg, index) => (
          <p key={index} className="text-sm text-red-500">
            {msg}
          </p>
        ))}
    </div>
  );
}
