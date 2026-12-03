import { Suspense } from "react";
import TournamentBracket from "@/app/ui/tournament-bracket";

type TournamentPageProps = {
  params: Promise<{ id: string }>;
};

export default function TournamentPage({ params }: TournamentPageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-slate-50 p-8 text-slate-700">
          Turnier wird geladen …
        </main>
      }
    >
      <TournamentDetails params={params} />
    </Suspense>
  );
}

async function TournamentDetails({ params }: TournamentPageProps) {
  const { id } = await params;
  return <TournamentBracket tournamentId={id} />;
}
