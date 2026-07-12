import { updateTournament, deleteTournament } from '@/app/admin/tournaments/actions';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Edit Tournament – CRICKPULSE',
  description: 'Edit tournament details',
};

export default function EditTournamentPage({ params }: { params: { id: string } }) {
  const { id } = params;

  // The page will fetch tournament data client‑side via useEffect (simplified)
  // For brevity, we assume the admin already has the data pre‑loaded or uses a fetch.
  // Here we provide a basic form that posts to the server actions.

  return (
    <section className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Edit Tournament</h1>
      <form action={updateTournament} className="space-y-4">
        <input type="hidden" name="id" value={id} />
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="name">Tournament Name</label>
          <input id="name" name="name" type="text" required className="w-full rounded-md border border-gray-600 bg-gray-800 text-white p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="overs">Overs per Match</label>
          <input id="overs" name="overs" type="number" min="1" required className="w-full rounded-md border border-gray-600 bg-gray-800 text-white p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="maxTeams">Max Teams (optional)</label>
          <input id="maxTeams" name="maxTeams" type="number" min="1" className="w-full rounded-md border border-gray-600 bg-gray-800 text-white p-2" />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700">Save Changes</button>
          <form action={deleteTournament} className="inline">
            <input type="hidden" name="id" value={id} />
            <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">Delete Tournament</button>
          </form>
        </div>
      </form>
    </section>
  );
}
