import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-16">
      <div className="mx-auto max-w-xl leading-relaxed">
        <h1 className="mb-2 text-3xl">Privacy Policy</h1>
        <p className="mb-10 text-black/50">Last updated: December 5, 2026</p>

        <p className="mb-8">
          Casalune is a fictional store built as a portfolio project. No real
          products are sold and no payments are taken.
        </p>

        <h2 className="mb-3 text-xl">What we collect</h2>
        <ul className="mb-8 list-disc space-y-2 pl-5">
          <li>
            Your email address and password when you create an account. The
            password is stored only as a hash, never as plain text.
          </li>
          <li>
            If you sign in with Facebook: your Facebook user ID and the email
            address Facebook shares with us.
          </li>
          <li>The items in your wishlist, when you are signed in.</li>
          <li>A cookie that keeps you signed in for 7 days.</li>
        </ul>

        <h2 className="mb-3 text-xl">How we use it</h2>
        <p className="mb-8">
          Only to sign you in, show your account, and keep your wishlist. We do
          not sell your data, share it with advertisers, or post anything to
          your Facebook account.
        </p>

        <h2 className="mb-3 text-xl">Deleting your data</h2>
        <p className="mb-8">
          To delete your account and everything linked to it, email us at
          rawaaabbas657@gmail.com from the address you signed up with. We will
          delete it within 30 days.
        </p>

        <Link href="/" className="underline underline-offset-4">
          Back to shop
        </Link>
      </div>
    </main>
  );
}
