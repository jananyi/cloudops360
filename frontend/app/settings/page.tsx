import { TopNav } from "@/components/TopNav";
import { PageStub } from "@/components/PageStub";

export default function Page() {
  return (
    <>
      <TopNav title="Settings" />
      <div className="p-6 lg:p-8">
        <PageStub title="Settings is scaffolded, not built yet" note="Environment selection (Azure/AWS/GCP), API keys, and team settings." />
      </div>
    </>
  );
}
