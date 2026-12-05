const columns: Record<string, string[]> = {
  Help: ["Contact us", "Shipping", "Returns", "Size guide"],
  Company: ["Our story", "Journal", "Stores", "Careers"],
  "Follow us": ["Instagram", "TikTok", "Pinterest"],
};

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-black/10 px-6 py-12 text-[13px]">
      <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
        {Object.entries(columns).map(([title, items]) => (
          <div key={title}>
            <h2 className="mb-4 uppercase tracking-widest">{title}</h2>
            <ul className="space-y-2 text-black/60">
              {items.map((item) => (
                <li key={item}>
                  <a href="#">{item}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="mb-4 uppercase tracking-widest">Newsletter</h2>
          <input
            type="email"
            placeholder="Your email"
            className="w-full border-b border-black/30 py-2 outline-none"
          />
        </div>
      </div>

      <p className="mt-12 text-black/50">
        © 2026 Casalune. A fictional store made for learning.
      </p>
    </footer>
  );
}
