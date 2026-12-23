import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  ChartNoAxesCombined,
  ShieldCheck,
  Users,
  Check,
  CircleDollarSign,
  Clock3,
  HandCoins,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: HandCoins,
    title: "Track borrowed money",
    description:
      "Keep every loan you take organized. Know exactly how much you owe and who you need to pay.",
  },
  {
    icon: ArrowDownLeft,
    title: "Track money you lend",
    description:
      "Never lose track of your receivables. Keep records of everyone who owes you money.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Automatic calculations",
    description:
      "Your totals, paid amounts, and remaining balances update automatically with every transaction.",
  },
  {
    icon: Clock3,
    title: "Payment history",
    description:
      "See every payment, partial repayment, and transaction in one organized timeline.",
  },
  {
    icon: Users,
    title: "Manage everyone",
    description:
      "Keep track of all your financial relationships without mixing up different people.",
  },
  {
    icon: ShieldCheck,
    title: "Your data, your control",
    description:
      "Your personal financial records stay private and accessible through your account.",
  },
];

const HisablyHome = () => {
  return (
    <main className="min-h-screen bg-[#FAFCFA] text-[#172B23]">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#176B4A] text-xl font-bold text-white">
              H
            </div>
            <span className="text-2xl font-extrabold tracking-tight">
              hisably<span className="text-[#1D9664]">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-9 text-sm font-medium text-gray-600 md:flex">
            <a href="#features" className="transition hover:text-[#176B4A]">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-[#176B4A]">
              How it works
            </a>
            <a href="#about" className="transition hover:text-[#176B4A]">
              Why Hisably
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden px-4 py-2 text-sm font-semibold hover:text-[#176B4A] sm:block"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[#176B4A] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#12573C]"
            >
              Get started <ArrowUpRight className="ml-1 inline h-4 w-4" />
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-20 pt-20 lg:pb-28 lg:pt-28">
        <div className="pointer-events-none absolute -right-40 -top-40 h-125 w-125 rounded-full bg-[#DDF4E7] opacity-70 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#D5EDE0] bg-white px-4 py-2 text-sm font-medium text-[#176B4A]">
              <Sparkles className="h-4 w-4" />
              Your personal money tracker
            </div>

            <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
              Every taka.
              <br />
              Every person.
              <br />
              <span className="text-[#1D9664]">Under control.</span>
            </h1>

            <p className="mt-7 max-w-lg text-lg leading-8 text-gray-500">
              Keep track of money you borrow and lend. Know who owes you, what
              you owe, and exactly where your money stands.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="rounded-xl bg-[#176B4A] px-7 py-4 font-semibold text-white shadow-xl shadow-green-900/15 transition hover:-translate-y-1 hover:bg-[#12573C]"
              >
                Start tracking for free
                <ArrowRight className="ml-2 inline h-5 w-5" />
              </Link>
              <a
                href="#features"
                className="rounded-xl border border-gray-200 bg-white px-7 py-4 font-semibold transition hover:border-[#176B4A] hover:text-[#176B4A]"
              >
                Explore features
              </a>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-5 text-sm text-gray-500">
              <span className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#1D9664]" />
                Simple to use
              </span>
              <span className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#1D9664]" />
                Clear financial records
              </span>
            </div>
          </div>

          {/* Dashboard preview */}
          <div className="relative">
            <div className="absolute -inset-5 rounded-4xl bg-[#DDF4E7]/70 blur-2xl" />

            <div className="relative rounded-3xl border border-gray-100 bg-white p-5 shadow-2xl shadow-green-950/10 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    Your financial overview
                  </p>
                  <h3 className="mt-1 text-xl font-bold">Money dashboard</h3>
                </div>
                <div className="rounded-xl bg-[#E8F6EE] p-3 text-[#176B4A]">
                  <Wallet className="h-6 w-6" />
                </div>
              </div>

              <div className="mt-7 rounded-2xl bg-[#176B4A] p-6 text-white">
                <p className="text-sm text-green-100">Net position</p>
                <h2 className="mt-2 text-4xl font-bold">৳ 25,500</h2>
                <p className="mt-3 text-sm text-green-100">
                  Receivables minus payables
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-gray-100 p-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <ArrowDownLeft className="h-4 w-4 text-blue-500" />
                    Money lent
                  </div>
                  <h3 className="mt-3 text-2xl font-bold">৳ 45,000</h3>
                  <p className="mt-1 text-xs text-gray-400">Total receivable</p>
                </div>

                <div className="rounded-2xl border border-gray-100 p-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <ArrowUpRight className="h-4 w-4 text-orange-500" />
                    Money borrowed
                  </div>
                  <h3 className="mt-3 text-2xl font-bold">৳ 19,500</h3>
                  <p className="mt-1 text-xs text-gray-400">Total payable</p>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="font-bold">Recent activity</h4>
                  <span className="text-xs font-semibold text-[#176B4A]">
                    View all
                  </span>
                </div>

                {[
                  {
                    name: "Rahim",
                    type: "Payment received",
                    amount: "+৳ 2,000",
                    color: "text-green-600",
                  },
                  {
                    name: "Karim",
                    type: "Money borrowed",
                    amount: "৳ 5,000",
                    color: "text-orange-500",
                  },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between border-t border-gray-100 py-4"
                  >
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      <p className="mt-1 text-xs text-gray-400">{item.type}</p>
                    </div>
                    <span className={`font-bold ${item.color}`}>
                      {item.amount}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 rounded-xl bg-[#F1F8F3] p-3 text-center text-xs font-medium text-[#176B4A]">
                Illustrative dashboard preview · Sample data
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust / Value strip */}
      <section className="border-y border-gray-100 bg-white px-6 py-10">
        <div className="mx-auto grid max-w-7xl gap-8 text-center sm:grid-cols-3">
          {[
            ["100%", "Financial clarity"],
            ["One place", "All your records"],
            ["Anytime", "Access your history"],
          ].map(([title, subtitle]) => (
            <div key={subtitle}>
              <h3 className="text-2xl font-extrabold text-[#176B4A]">
                {title}
              </h3>
              <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#1D9664]">
              Everything in one place
            </span>
            <h2 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Money management,
              <br /> without the headache.
            </h2>
            <p className="mt-5 leading-7 text-gray-500">
              Everything you need to stay on top of your personal lending and
              borrowing, without complicated spreadsheets.
            </p>
          </div>

          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-gray-100 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#C7E6D2] hover:shadow-xl hover:shadow-green-950/5"
                >
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F6EE] text-[#176B4A] transition group-hover:bg-[#176B4A] group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold">{feature.title}</h3>
                  <p className="mt-3 leading-7 text-gray-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-[#F0F7F2] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#1D9664]">
              Simple workflow
            </span>
            <h2 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Three steps.
              <br /> Total clarity.
            </h2>
          </div>

          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Create your records",
                description:
                  "Add people and record every amount you borrow or lend.",
              },
              {
                number: "02",
                title: "Record payments",
                description:
                  "Whenever money changes hands, add a full or partial payment.",
              },
              {
                number: "03",
                title: "Stay in control",
                description:
                  "See updated totals, outstanding balances, and payment history automatically.",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="relative rounded-2xl bg-white p-8 shadow-sm"
              >
                <span className="text-5xl font-black text-[#D5EBDD]">
                  {step.number}
                </span>
                <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                <p className="mt-3 leading-7 text-gray-500">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Hisably */}
      <section id="about" className="px-6 py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#1D9664]">
              Why Hisably?
            </span>
            <h2 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">
              Because money
              <br />
              deserves clarity.
            </h2>
            <p className="mt-6 leading-8 text-gray-500">
              Forget scattered notes, confusing calculations, and forgotten
              payments. Hisably gives every transaction a place and every
              balance a clear number.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "No more manual calculations",
                "No more forgotten repayments",
                "No mixing up money borrowed and lent",
                "A clear history of every transaction",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="rounded-full bg-[#E8F6EE] p-1 text-[#176B4A]">
                    <Check className="h-4 w-4" />
                  </div>
                  <span className="font-medium text-gray-700">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-[#176B4A] p-8 text-white sm:p-12">
            <CircleDollarSign className="h-12 w-12 text-green-200" />
            <h3 className="mt-8 text-3xl font-extrabold">
              Your money story,
              <br /> beautifully organized.
            </h3>
            <p className="mt-5 leading-7 text-green-100">
              From the first taka you lend to the last payment you receive,
              Hisably keeps your financial records organized.
            </p>
            <div className="mt-10 border-t border-white/20 pt-7">
              <p className="text-sm text-green-100">The Hisably promise</p>
              <p className="mt-2 text-xl font-bold">
                Know what you owe. Know what you&apos;re owed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-4xl bg-[#173D30] px-7 py-16 text-center text-white sm:px-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-green-100">
            <Sparkles className="h-4 w-4" /> Take control today
          </span>
          <h2 className="mx-auto mt-7 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
            Make every taka
            <br /> count with Hisably.
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-green-100/70">
            Start organizing your borrowed and lent money. Less confusion, more
            financial clarity.
          </p>
          <Link
            href="/register"
            className="mt-9 inline-flex items-center rounded-xl bg-white px-8 py-4 font-bold text-[#176B4A] transition hover:-translate-y-1 hover:bg-green-50"
          >
            Get started for free
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-gray-100 bg-white px-6 py-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-7 sm:flex-row sm:items-center">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#176B4A] font-bold text-white">
              H
            </div>
            <span className="text-xl font-extrabold">
              hisably<span className="text-[#1D9664]">.</span>
            </span>
          </Link>

          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} Hisably. All rights reserved.
          </p>

          <div className="flex gap-6 text-sm text-gray-500">
            <Link href="/privacy" className="hover:text-[#176B4A]">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-[#176B4A]">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-[#176B4A]">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default HisablyHome;
