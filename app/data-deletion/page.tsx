import Link from "next/link";

export default function DataDeletionPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-16">
      <div className="mx-auto max-w-xl leading-relaxed">
        <h1 className="mb-2 text-3xl">Data Deletion</h1>
        <p className="mb-10 text-black/50">
          You can delete your Casalune account and all data linked to it at any
          time.
        </p>

        <h2 className="mb-3 text-xl">How to delete your data</h2>
        <ol className="mb-8 list-decimal space-y-2 pl-5">
          <li>
            Email us at casalunestore@gmail.com from the address you signed up
            with. Use the subject: Delete my account.
          </li>
          <li>
            We delete your account, wishlist and sign-in details within 30 days.
          </li>
          <li>
            If you signed in with Facebook, you can also remove Casalune from
            Facebook: Settings, then Apps and Websites, then Casalune, then
            Remove.
          </li>
        </ol>

        <p className="mb-8">
          See also our{" "}
          <Link href="/privacy" className="underline underline-offset-4">
            Privacy Policy
          </Link>
          .
        </p>

        <Link href="/" className="underline underline-offset-4">
          Back to shop
        </Link>
      </div>
    </main>
  );
}
