import { createTournament } from '@/app/admin/tournaments/actions';

export const metadata = {
  title: 'Create New Tournament – CRICKPULSE',
  description: 'Add a new cricket tournament',
};

export default async function NewTournamentPage() {
  return (
    <section className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Create New Tournament</h1>
      <form action={createTournament} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="name">
            Tournament Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            className="w-full rounded-md border border-gray-600 bg-gray-800 text-white p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="overs">
            Overs per Match
          </label>
          <input
            id="overs"
            name="overs"
            type="number"
            min="1"
            required
            className="w-full rounded-md border border-gray-600 bg-gray-800 text-white p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="maxTeams">
            Max Teams (optional)
          </label>
          <input
            id="maxTeams"
            name="maxTeams"
            type="number"
            min="1"
            className="w-full rounded-md border border-gray-600 bg-gray-800 text-white p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="startDate">
            Start Date
          </label>
          <input id="startDate" name="startDate" type="date" className="w-full rounded-md border border-gray-600 bg-gray-800 text-white p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="endDate">
            End Date
          </label>
          <input id="endDate" name="endDate" type="date" className="w-full rounded-md border border-gray-600 bg-gray-800 text-white p-2" />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
        >
          Create Tournament
        </button>
      </form>
    </section>
  );
}


