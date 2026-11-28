'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { HomeIcon, ListBulletIcon, GearIcon, BookmarkIcon } from "@radix-ui/react-icons"

const tabs = [
    { href: "/summaries", label: "Inbox", Icon: ListBulletIcon },
    { href: "/subscriptions", label: "Subscriptions", Icon: HomeIcon },
    { href: "/highlights", label: "Highlights", Icon: BookmarkIcon },
    { href: "/settings", label: "Settings", Icon: GearIcon },
]

// Bottom tab bar for small screens, where the sidebar is hidden.
export default function MobileNav() {
    const pathname = usePathname()

    return (
        <nav aria-label="Main" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 pb-[env(safe-area-inset-bottom)]">
            <ul className="flex justify-around">
                {tabs.map(({ href, label, Icon }) => {
                    const active = pathname === href || pathname.startsWith(href + "/")
                    return (
                        <li key={href} className="flex-1">
                            <Link
                                href={href}
                                aria-current={active ? "page" : undefined}
                                className={`flex flex-col items-center gap-0.5 py-2 text-xs ${active ? "text-blue-600" : "text-gray-600"}`}
                            >
                                <Icon className="w-5 h-5" />
                                {label}
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
