'use client'
import { signIn } from 'next-auth/react'
import { Noto_Serif, Fraunces } from 'next/font/google'
import { BookmarkFilledIcon, MagicWandIcon, BellIcon, GitHubLogoIcon } from '@radix-ui/react-icons'
import ParticlesBackground from './ParticlesBackground'
import Header from './Header'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'



const noto = Noto_Serif({ subsets: ['latin'] })
const fraunces = Fraunces({ subsets: ['latin'] })

// Auth.js sends failed sign-ins back here with ?error=<code>
function SignInError() {
    const error = useSearchParams().get('error')
    if (!error) return null
    const message = error === 'OAuthAccountNotLinked'
        ? 'That email is already linked to your other sign-in option. Try that one instead.'
        : 'Sign-in didn’t work. Please try again.'
    return (
        <p role="alert" className='mt-6 w-fit rounded-md bg-red-900/80 px-3 py-2 text-gray-100'>{message}</p>
    )
}

export default function LoggedOut() {
  
    return (
        <div className='-mt-[85px] md:mt-[70px] ml-4 md:ml-[150px]'> 
            <div className="absolute inset-0 -z-10">
                <ParticlesBackground />
            </div>
            <Header mode='loggedOut'/>

            <div className={`flex flex-col gap-4 md:gap-2 mt-[200px] `}>
                <div className={`text-white text-4xl md:text-6xl font-semibold ${fraunces.className}`}>
                <p>no time for every podcast?</p>
                <p className="mt-2">thats okay.</p>
                </div>
            </div>
        
            <span className='flex flex-col md:flex-row  mt-[40px] w-full justify-start gap-4'>
                <div className="flex w-[250px] h-[100px] rounded-md bg-gray-200 m-2 p-3 px-6 font-extrabold text-lg items-center gap-3">
                    <MagicWandIcon className='w-10 h-10'/>
                    <p>AI-generated summaries</p>
                </div>

                <div className="flex w-[250px] h-[100px] rounded-md bg-gray-200 m-2 p-3 px-6 font-extrabold text-lg items-center gap-3">
                    <BellIcon className='w-10 h-10'/>
                    <p>Daily digest sent via email</p>
                </div>

                <div className="flex w-[250px] h-[100px] rounded-md bg-gray-200 m-2 p-3 px-6 font-extrabold text-lg items-center gap-3">
                    <BookmarkFilledIcon className='w-10 h-10'/>
                    <p>Save highlights for later</p>
                </div>

            </span>

            <Suspense fallback={null}>
                <SignInError />
            </Suspense>

            <div className='flex flex-col md:flex-row md:items-center mt-[30px] w-full justify-start gap-3 text-xl'>
                <button onClick={()=> signIn('google', { callbackUrl: '/' })} className={`w-fit bg-violet-700 px-3 py-1 rounded-md text-gray-100 font-bold active:bg-violet-900`}>Sign in with Google</button>
                <button onClick={()=> signIn('github', { callbackUrl: '/' })} className={`w-fit bg-zinc-700 px-3 py-1 rounded-md text-gray-100 font-bold active:bg-zinc-800 flex items-center gap-2`}><GitHubLogoIcon className='w-5 h-5'/>Sign in with GitHub</button>
            </div>

            <footer className='w-full bg-zinc-900 text-white h-fit fixed left-0 bottom-0 text-xs md:text-lg -z-20'>
                <div className='my-1 px-4 flex justify-start items-center gap-2'>
                    <span className=''>Built by <a className='text-gray-200 font-bold hover:text-indigo-400' href="https://www.linkedin.com/in/jordan-sucher/">Jordan Sucher</a></span>
                    <span className='text-black'>|</span>
                    <span><a className='font-bold' href="https://github.com/jordansucher/gistifier"><GitHubLogoIcon className='w-5 h-5 hover:text-indigo-400'/></a></span>

                </div>
            </footer>
        </div>
    )

}
