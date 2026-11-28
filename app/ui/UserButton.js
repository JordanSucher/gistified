'use client'

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Avatar from '@radix-ui/react-avatar';
import {useSession, signIn, signOut} from 'next-auth/react';
import Link from 'next/link'

const itemClass = 'rounded px-2 py-1.5 outline-none hover:text-blue-500 focus:bg-slate-100'

export default function UserButton() {
    const {data: session} = useSession();

    return (
        <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild className='hover:cursor-pointer'>
            <Avatar.Root className='inline-flex h-10 w-10 md:h-12 md:w-12 overflow-hidden rounded-full z-50'>
            <Avatar.Image src={session?.user?.image} alt="Account menu" className='h-full w-full object-cover'/>
            <Avatar.Fallback className='bg-gray-300 text-sm font-bold flex items-center justify-center h-full w-full'>
                {session?.user?.name?.[0] ?? 'Me'}
            </Avatar.Fallback>
            </Avatar.Root>
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align='end'
            className='bg-white rounded-md shadow-lg min-w-[150px]
            text-black text-sm p-1 z-50 mt-2 flex flex-col'>
            {!session && (
                <DropdownMenu.Item className={itemClass} onSelect={() => signIn('google')}>
                    Sign in
                </DropdownMenu.Item>
            )}

            {session && (
                <>
                    {session.user?.email && (
                        <DropdownMenu.Label className='px-2 py-1.5 text-xs text-gray-500 truncate max-w-[220px]'>
                            {session.user.email}
                        </DropdownMenu.Label>
                    )}
                    <DropdownMenu.Item asChild className={itemClass}>
                        <Link href="/summaries">Inbox</Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild className={itemClass}>
                        <Link href="/subscriptions">Subscriptions</Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild className={itemClass}>
                        <Link href="/highlights">Highlights</Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild className={itemClass}>
                        <Link href="/settings">Settings</Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator className='my-1 h-px bg-gray-200' />
                    <DropdownMenu.Item className={itemClass} onSelect={() => signOut({ callbackUrl: '/' })}>
                        Log out
                    </DropdownMenu.Item>
                </>
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    )
}
