import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-kv-dark text-white flex flex-col">
      {/* Hero Section */}
      <section className="bg-kv-blue py-20 text-center">
        <div className="container mx-auto">
          <h1 className="text-4xl font-bold mb-4">
            Simplify Your Kiteboarding Trips with KiteVote
          </h1>
          <p className="text-lg mb-8">
            Plan your perfect catamaran trip with your friends. Coordinate operators,
            suggest itineraries, and vote on the best plan.
          </p>
          <Link href="/trips" className="bg-kv-green text-white py-3 px-6 rounded-md hover:bg-green-600">
            Start Planning Now
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-6 bg-gray-800 rounded-lg">
              <h3 className="text-xl font-semibold mb-2">Operator Directory</h3>
              <p>Browse a curated list of Caribbean catamaran operators.</p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 bg-gray-800 rounded-lg">
              <h3 className="text-xl font-semibold mb-2">Collaborative Itineraries</h3>
              <p>Suggest and vote on itinerary ideas with your group.</p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 bg-gray-800 rounded-lg">
              <h3 className="text-xl font-semibold mb-2">Voting & Consensus</h3>
              <p>Easily reach a consensus on the ideal kiteboarding trip.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-12 bg-gray-900">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">Pricing</h2>
          <p className="text-center text-lg mb-4">
            KiteVote operates on a marketplace model.
          </p>
          <p className="text-center text-lg">
            We charge a 7% commission on successful bookings.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 text-center text-gray-400">
        <p>&copy; {new Date().getFullYear()} KiteVote. All rights reserved.</p>
      </footer>
    </div>
  );
}