import { createTeam } from '@/app/admin/teams/actions';

export const metadata = {
  title: 'Create New Team – CRICKPULSE',
  description: 'Add a new cricket team',
};

export default function NewTeamPage() {
  return (
    <section className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Create New Team</h1>
      <form action={createTeam} className="space-y-4" encType="multipart/form-data">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="team_name">Team Name</label>
          <input id="team_name" name="team_name" type="text" required className="w-full rounded-md border border-gray-600 bg-gray-800 text-white p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="owner_name">Owner Name</label>
          <input id="owner_name" name="owner_name" type="text" required className="w-full rounded-md border border-gray-600 bg-gray-800 text-white p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="contact">Contact Info</label>
          <input id="contact" name="contact" type="text" required className="w-full rounded-md border border-gray-600 bg-gray-800 text-white p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="logo">Team Logo</label>
          <input id="logo" name="logo" type="file" accept="image/*" className="w-full text-white" />
        </div>
        <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700">
          Create Team
        </button>
      </form>
    </section>
  );
}
