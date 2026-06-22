import { currentUser } from "@clerk/nextjs/server";
import { createSupabaseAdmin } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const supabase = createSupabaseAdmin();
  await supabase.from("users").upsert(
    { clerk_id: user.id, email: user.emailAddresses[0].emailAddress },
    { onConflict: "clerk_id" }
  );

  const { data: hands } = await supabase
    .from("hands")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <main className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-semibold mb-2">Welcome back, {user.firstName}</h1>
      <p className="text-gray-500 mb-8">Your hands analyzed: {hands?.length ?? 0}</p>
      <div className="border rounded-lg p-6 text-center text-gray-400">
        Upload your first hand to get started
      </div>
    </main>
  );
}