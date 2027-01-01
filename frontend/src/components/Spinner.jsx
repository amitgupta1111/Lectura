const Spinner = ({ label = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <div className="h-10 w-10 animate-spin rounded-xl border-[3px] border-brutal-black border-t-brutal-purple bg-brutal-yellow shadow-brutal-sm" />
      <p className="font-display text-sm font-bold uppercase tracking-wide text-brutal-black">
        {label}
      </p>
    </div>
  );
};

export default Spinner;
