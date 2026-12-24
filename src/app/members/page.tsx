import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { fetchAllMembers } from "@/app/actions/member-actions";
import { pageMetadata } from "@/lib/seo";
import { MembersList } from "@/components/members-list";

export const metadata = pageMetadata({ path: "/members", title: "Members", description: "Vault 6 members who’ve chosen to share their anime figure collection." });

export const dynamic = "force-dynamic";

export default async function MembersPage() {
  const membersRes = await fetchAllMembers();
  const members = membersRes.success ? membersRes.data ?? [] : [];

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />
      <div className="flex-1 pt-12 md:pt-14 pb-20 px-4 md:px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          
          <div className="space-y-4 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-v6-accent/10 border border-v6-accent/20">
               <span className="text-sm font-bold v6-accent-text">Members</span>
            </div>
            <h1 className="text-6xl md:text-8xl leading-[.92]">
              Other people’s shelves
            </h1>
            <p className="text-base opacity-85 max-w-2xl mx-auto leading-relaxed">
              Members who’ve chosen to share their collection.
            </p>
          </div>

          <div className="pt-12 border-t border-foreground/5">
            <MembersList members={members} />
          </div>

        </div>
      </div>
      <Footer />
    </main>
  );
}
