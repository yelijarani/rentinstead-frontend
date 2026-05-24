import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

function Cart() {
  const { cart, cartTotal, removeFromCart } = useStore();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-[2rem] bg-white p-8 shadow-xl">
        <h1 className="text-3xl font-semibold text-slate-900">Your Cart</h1>
        <p className="mt-2 text-slate-600">Review items you plan to book, then move on to checkout or direct booking.</p>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
          <p className="text-xl font-semibold text-slate-900">Your cart is empty</p>
          <p className="mt-2 text-slate-600">Add items from the listings page to keep track of what you want to book.</p>
          <button
            type="button"
            onClick={() => navigate('/properties')}
            className="mt-6 inline-flex rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            Explore rentals
          </button>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
          <div className="space-y-6">
            {cart.map((item) => (
              <div key={item.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                <div className="grid gap-4 md:grid-cols-[180px_1fr]">
                  <img src={item.image || item.imageUrl} alt={item.title} className="h-44 w-full rounded-[1.5rem] object-cover md:h-full" />
                  <div className="flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.28em] text-emerald-500">{item.category}</p>
                      <h2 className="mt-2 text-2xl font-semibold text-slate-900">{item.title}</h2>
                      <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${item.id}`)}
                        className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                      >
                        View details
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/product/book/${item.id}`)}
                        className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400"
                      >
                        Book now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="space-y-6 rounded-[2rem] bg-slate-950/95 p-6 text-white shadow-xl">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-emerald-300">Booking summary</p>
              <h2 className="mt-3 text-3xl font-semibold">Total</h2>
            </div>
            <div className="rounded-[2rem] bg-slate-900 p-6">
              <div className="flex items-center justify-between text-sm text-slate-400">
                <span>Items</span>
                <span>{cart.length}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xl font-semibold text-white">
                <span>Estimated price</span>
                <span>₹{cartTotal}</span>
              </div>
            </div>
            <Link
              to="/bookings"
              className="inline-flex w-full items-center justify-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400"
            >
              View bookings
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

export default Cart;
