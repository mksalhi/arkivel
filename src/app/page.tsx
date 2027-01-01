import { preset } from "@/presets";
import { isAdmin } from "@/lib/auth";
import Link from "next/link";
import LibraryPage from "@/components/media/pages/LibraryPage";

export default async function Home() {
  if (preset.shell === "docs") {
    const { default: DocumentationHome } = await import("@/components/documentation/DocumentationHome");
    return <DocumentationHome />;
  }
  if (preset.shell === "media") {
    const { readLibrary, LibraryError } = await import("@/media/library");
    const library = await readLibrary().catch((error: unknown) => {
      if (error instanceof LibraryError && error.status === 409) return null;
      throw error;
    });
    if (library) return <LibraryPage items={library.items} />;
    const admin = await isAdmin();
    return (
      <section className="space-y-4">
        <h1 className="page-heading">Your library</h1>
        {admin ? <>
          <p className="muted">Create a watchlist and link episodes to start tracking films and series.</p>
          <Link className="underline" href="/admin/setup">Open setup</Link>
        </> : <p className="muted">An administrator needs to finish setting up the library.</p>}
      </section>
    );
  }

  const { default: WikiHome } = await import("@/components/WikiHome");
  return <WikiHome />;
}
