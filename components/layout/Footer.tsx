export default function Footer() {
  return (
    <footer className="border-t border-[#DCE5E8] bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-center text-xs leading-5 text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between md:text-left lg:px-8">
        <p>TriageQ · Urgency-first queue management for single-doctor clinics</p>
        <p>
          Decision-support demonstration tool. Clinical urgency must be confirmed by qualified medical staff.
        </p>
      </div>
    </footer>
  );
}
