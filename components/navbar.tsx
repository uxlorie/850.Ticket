"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"

export function Navbar() {
  const { data: session } = useSession()

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="text-xl font-bold">
          FastTicket
        </Link>
        <div className="flex items-center gap-4">
          {session ? (
            <>
              <Link href="/tickets">
                <Button variant="ghost">My Tickets</Button>
              </Link>
              {session.user?.email?.endsWith(
                process.env.NEXT_PUBLIC_STAFF_EMAIL_DOMAIN || "@fastticket.com"
              ) && (
                <>
                  <Link href="/admin">
                    <Button variant="ghost">Admin</Button>
                  </Link>
                  <Link href="/scan">
                    <Button variant="ghost">Scan Tickets</Button>
                  </Link>
                </>
              )}
              <span className="text-sm text-muted-foreground">
                {session.user?.email}
              </span>
              <Button variant="outline" onClick={() => signOut()}>
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Link href="/auth/signin">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/auth/signup">
                <Button>Sign Up</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
