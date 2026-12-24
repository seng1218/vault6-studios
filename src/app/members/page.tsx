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
    <main className="shop">
      <Header />
      <div className="fill gutter pt-12 md:pt-14 pb-20">
        <div className="max-w-6xl mx-auto space-y-12">
          
          <div className="space-y-4 text-center">
            <p className="note text-base opacity-85">Members</p>
            <h1 className="display big-title">
              Other people’s shelves
            </h1>
            <p className="text-base opacity-85 max-w-2xl mx-auto leading-relaxed">
              Members who’ve chosen to share their collection.
            </p>
          </div>

          <div className="pt-12 border-t border-foreground/15">
            <MembersList members={members} />
          </div>

        </div>
      </div>
      <Footer />
    </main>
  );
}
