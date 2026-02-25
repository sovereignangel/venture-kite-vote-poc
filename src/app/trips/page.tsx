'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import {useForm, SubmitHandler} from 'react-hook-form';
import {z} from 'zod';
import {zodResolver} from '@hookform/resolvers/zod';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder'
  );
}

// Data Schemas for Trip and Suggestion
interface Trip {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  creator_id: string;
}

interface Suggestion {
  id: string;
  trip_id: string;
  user_id: string;
  description: string;
  vote_count: number;
}

//Zod Schemas
const tripSchema = z.object({
  name: z.string().min(3, {message: "Trip name must be at least 3 characters"}),
  start_date: z.date(),
  end_date: z.date()
}).refine((data) => data.end_date >= data.start_date, {
  message: "End date must be after start date",
  path: ["end_date"]
});
type TripInputType = z.infer<typeof tripSchema>;

const suggestionSchema = z.object({
  description: z.string().min(3, {message: "Suggestion must be at least 3 characters"})
});
type SuggestionInputType = z.infer<typeof suggestionSchema>;


export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [newTripModalOpen, setNewTripModalOpen] = useState(false);
  const [currentTripId, setCurrentTripId] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [newSuggestionModalOpen, setNewSuggestionModalOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  const { register: registerTrip, handleSubmit: handleSubmitTrip, reset: resetTrip, formState: {errors: tripErrors} } = useForm<TripInputType>({
    resolver: zodResolver(tripSchema)
  });

  const { register: registerSuggestion, handleSubmit: handleSubmitSuggestion, reset: resetSuggestion, formState: {errors: suggestionErrors} } = useForm<SuggestionInputType>({
    resolver: zodResolver(suggestionSchema)
  });

  useEffect(() => {
    fetchUser();
    fetchTrips();
  }, []);

  async function fetchUser() {
    const { data: { user } } = await getSupabase().auth.getUser()

    setUser(user);
  }

  async function fetchTrips() {
    const { data, error } = await getSupabase()
      .from('trips')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching trips:', error);
    } else {
      setTrips(data || []);
    }
  }

  async function createTrip(data: TripInputType) {
    if (!user) {
      alert('Please sign in to create a trip.');
      return;
    }

    const { data: newTrip, error } = await getSupabase()
      .from('trips')
      .insert({
        name: data.name,
        start_date: format(data.start_date, 'yyyy-MM-dd'),
        end_date: format(data.end_date, 'yyyy-MM-dd'),
        creator_id: user.id,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating trip:', error);
    } else {
      setTrips([...trips, newTrip]);
      setNewTripModalOpen(false);
      resetTrip();
    }
  }

  async function fetchSuggestions(tripId: string) {
    const { data, error } = await getSupabase()
      .from('suggestions')
      .select('*, votes(count)')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching suggestions:', error);
    } else {
      // Map the data to include the vote count
      const suggestionsWithVotes = data.map(suggestion => ({
        ...suggestion,
        vote_count: suggestion.votes[0]?.count || 0,
      }));

      setSuggestions(suggestionsWithVotes as Suggestion[]);
    }
  }

  async function createSuggestion(data: SuggestionInputType) {
    if (!user) {
      alert('Please sign in to add a suggestion.');
      return;
    }

    if (!currentTripId) {
      alert('Please select a trip first.');
      return;
    }

    const { data: newSuggestion, error } = await getSupabase()
      .from('suggestions')
      .insert({
        trip_id: currentTripId,
        user_id: user.id,
        description: data.description,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating suggestion:', error);
    } else {
      setSuggestions([...suggestions, {...newSuggestion, vote_count: 0}]);
      setNewSuggestionModalOpen(false);
      resetSuggestion();
    }
  }

  async function upvoteSuggestion(suggestionId: string) {
    if (!user) {
      alert('Please sign in to vote.');
      return;
    }

    const { data, error } = await getSupabase()
      .from('votes')
      .insert({
        suggestion_id: suggestionId,
        user_id: user.id,
      });

    if (error) {
      console.error('Error upvoting suggestion:', error);
      // Handle duplicate vote error (one vote per user per suggestion)
      if (error.code === '23505') {
        alert('You have already voted for this suggestion.');
      }
    } else {
      // Optimistically update the vote count in the UI
      setSuggestions(
        suggestions.map((suggestion) =>
          suggestion.id === suggestionId
            ? { ...suggestion, vote_count: suggestion.vote_count + 1 }
            : suggestion
        )
      );
    }
  }

  const getWinningSuggestion = (): Suggestion | undefined => {
    if (suggestions.length === 0) return undefined;
    return suggestions.reduce((prev, current) =>
      (prev.vote_count > current.vote_count) ? prev : current
    );
  };

  return (
    <div className="min-h-screen bg-kv-dark text-white py-12">
      <div className="container mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">Your Trips</h1>

        {/* New Trip Modal Button */}
        <div className="mb-4 text-center">
          <button
            className="bg-kv-blue text-white py-2 px-4 rounded-md hover:bg-blue-600"
            onClick={() => setNewTripModalOpen(true)}
          >
            Create New Trip
          </button>
        </div>

        {/* Trip List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip) => (
            <div
              key={trip.id}
              className="bg-gray-800 p-4 rounded-md cursor-pointer hover:bg-gray-700"
              onClick={() => {
                setCurrentTripId(trip.id);
                fetchSuggestions(trip.id);
              }}
            >
              <h2 className="text-xl font-semibold mb-2">{trip.name}</h2>
              <p>
                {format(new Date(trip.start_date), 'MMM dd, yyyy')} -{' '}
                {format(new Date(trip.end_date), 'MMM dd, yyyy')}
              </p>
            </div>
          ))}
        </div>

        {/* New Trip Modal */}
        {newTripModalOpen && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <h3 className="text-lg font-medium leading-6 text-gray-900">
                Create New Trip
              </h3>
              <form onSubmit={handleSubmitTrip(createTrip)}>
                <div className="mt-2">
                  <label htmlFor="tripName" className="block text-sm font-medium text-gray-700">
                    Trip Name
                  </label>
                  <input
                    type="text"
                    id="tripName"
                    {...registerTrip("name")}
                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                   {tripErrors.name && (<p className="text-red-500">{tripErrors.name?.message}</p>)}
                </div>
                <div className="mt-2">
                  <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
                    Start Date
                  </label>
                  <DatePicker
                    selected={new Date()}
                    onChange={(date: Date) => {}}
                    dateFormat="yyyy-MM-dd"
                  />
                   <input
                    type="hidden"
                    {...registerTrip("start_date")}
                  />
                   {tripErrors.start_date && (<p className="text-red-500">{tripErrors.start_date?.message}</p>)}
                </div>
                <div className="mt-2">
                  <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
                    End Date
                  </label>
                  <DatePicker
                    selected={new Date()}
                    onChange={(date: Date) => {}}
                    dateFormat="yyyy-MM-dd"
                  />
                   <input
                    type="hidden"
                    {...registerTrip("end_date")}
                  />
                    {tripErrors.end_date && (<p className="text-red-500">{tripErrors.end_date?.message}</p>)}
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    className="bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 mr-2"
                    onClick={() => setNewTripModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-kv-green text-white py-2 px-4 rounded-md hover:bg-green-600"
                  >
                    Create
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Suggestions Section */}
        {currentTripId && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-4 text-center">Suggestions for Trip ID: {currentTripId}</h2>

            {/* New Suggestion Modal Button */}
            <div className="mb-4 text-center">
              <button
                className="bg-kv-blue text-white py-2 px-4 rounded-md hover:bg-blue-600"
                onClick={() => setNewSuggestionModalOpen(true)}
              >
                Add Suggestion
              </button>
            </div>

            {/* Suggestion List */}
            {suggestions.length > 0 ? (
              <div className="space-y-4">
                {suggestions.map((suggestion) => (
                  <div key={suggestion.id} className="bg-gray-800 p-4 rounded-md flex items-center justify-between">
                    <div>
                      <p>{suggestion.description}</p>
                      <p className="text-sm text-gray-400">Votes: {suggestion.vote_count}</p>
                    </div>
                    <button
                      className="bg-kv-green text-white py-2 px-4 rounded-md hover:bg-green-600"
                      onClick={() => upvoteSuggestion(suggestion.id)}
                    >
                      Upvote
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center">No suggestions yet. Add one!</p>
            )}

            {/* Display Winning Suggestion */}
            {getWinningSuggestion() && (
              <div className="mt-8 p-4 bg-kv-green text-white rounded-md">
                <h3 className="text-xl font-semibold">Winning Plan:</h3>
                <p>{getWinningSuggestion()?.description}</p>
              </div>
            )}

            {/* New Suggestion Modal */}
            {newSuggestionModalOpen && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
                <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">
                    Add New Suggestion
                  </h3>
                  <form onSubmit={handleSubmitSuggestion(createSuggestion)}>
                    <div className="mt-2">
                      <label htmlFor="suggestionDescription" className="block text-sm font-medium text-gray-700">
                        Suggestion
                      </label>
                      <textarea
                        id="suggestionDescription"
                        {...registerSuggestion("description")}
                        rows={3}
                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      />
                      {suggestionErrors.description && (<p className="text-red-500">{suggestionErrors.description?.message}</p>)}
                    </div>
                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        className="bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 mr-2"
                        onClick={() => setNewSuggestionModalOpen(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-kv-green text-white py-2 px-4 rounded-md hover:bg-green-600"
                      >
                        Add
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}