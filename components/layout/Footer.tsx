export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-center text-xs leading-5 text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between md:text-left lg:px-8">
        <p>© {new Date().getFullYear()} TriageQ · Fair and transparent patient queue management</p>
        <p>
          Demonstration decision-support tool. Clinical urgency must be confirmed
          by qualified medical staff.
        </p>
      </div>
    </footer>
  );
}
