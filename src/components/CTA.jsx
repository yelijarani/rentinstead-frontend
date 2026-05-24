import Button from './Button';

export default function CTA() {
  return (
    <section className="rounded-[1.25rem] p-8 text-center bg-gradient-to-r from-emerald-700 to-emerald-600">
      <h2 className="text-3xl font-bold text-white">Ready to rent smarter?</h2>
      <p className="mt-2 text-slate-100/90">Join thousands of renters saving money and time. List your item or book in minutes.</p>
      <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Button variant="gold" className="min-w-[180px]">List an item</Button>
        <Button variant="primary" className="min-w-[180px]">Start renting</Button>
      </div>
    </section>
  );
}
