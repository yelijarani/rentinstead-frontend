export default function Testimonials() {
  const testimonials = [
    {
      id: 1,
      quote: 'RentInstead made my film shoot so easy — top quality camera and friendly owner.',
      name: 'Aanya Kapoor',
      role: 'Filmmaker',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    },
    {
      id: 2,
      quote: 'Saved me hundreds during a weekend renovation. Tools were flawless.',
      name: 'Rohit Sharma',
      role: 'DIY Enthusiast',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    },
    {
      id: 3,
      quote: 'Fast booking, clean items, excellent support — highly recommend.',
      name: 'Priya Singh',
      role: 'Event Planner',
      avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    },
  ];

  return (
    <section className="space-y-6">
      <div className="rounded-[1.25rem] card-surface p-6">
        <h3 className="text-2xl font-bold text-white">What renters say</h3>
        <p className="mt-2 text-slate-300">Real experiences from our community.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {testimonials.map((t) => (
            <blockquote key={t.id} className="rounded-lg bg-slate-900/30 p-4">
              <div className="flex items-start gap-3">
                <img src={t.avatar} alt={t.name} className="h-12 w-12 rounded-full object-cover" />
                <div>
                  <p className="text-sm text-slate-200">"{t.quote}"</p>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="text-sm font-semibold text-white">{t.name}</div>
                    <div className="text-xs text-slate-400">• {t.role}</div>
                  </div>
                </div>
              </div>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
