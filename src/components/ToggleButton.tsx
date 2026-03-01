type ToggleButtonProps = {
  isFound: boolean;
  onClick: () => void;
  disabled?: boolean;
};

export default function ToggleButton({ isFound, onClick, disabled }: ToggleButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
        isFound
          ? 'bg-green-500 text-white hover:bg-green-600'
          : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      {isFound ? 'Found' : 'Not Found'}
    </button>
  );
}
