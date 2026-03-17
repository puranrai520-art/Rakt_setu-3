import React from 'react'
import ReactDOM from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import { dark } from '@clerk/themes'
import App from '@/App.jsx'
import '@/index.css'

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!clerkPubKey) {
    console.warn('Missing VITE_CLERK_PUBLISHABLE_KEY – auth will not work.')
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <ClerkProvider
        publishableKey={clerkPubKey || 'pk_test_placeholder'}
        appearance={{
            baseTheme: dark,
            variables: {
                colorPrimary: '#c8102e',
                colorDanger: '#ef4444',
                colorSuccess: '#22c55e',
                colorWarning: '#f59e0b',
                colorBackground: '#0a0a0a',
                colorInputBackground: '#111111',
                colorInputText: '#f2f2f2',
                colorText: '#ffffff',
                colorTextSecondary: 'rgba(255,255,255,0.5)',
                colorNeutral: 'rgba(255,255,255,0.7)',
                borderRadius: '0.75rem',
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: '0.875rem',
                spacingUnit: '1rem',
            },
            elements: {
                rootBox: 'w-full max-w-md',
                card: 'bg-[#0a0a0a] border border-white/10 shadow-2xl shadow-red-500/5 rounded-2xl',
                headerTitle: 'text-white font-bold text-2xl',
                headerSubtitle: 'text-white/50 text-sm',
                socialButtonsBlockButton: 'bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-white/20 transition-all rounded-xl',
                socialButtonsBlockButtonText: 'text-white/80 font-medium',
                formButtonPrimary: 'bg-[#c8102e] hover:bg-[#a80d25] text-white font-semibold rounded-xl shadow-lg shadow-red-500/20 transition-all',
                formButtonReset: 'text-[#c8102e] hover:text-[#e8142e]',
                footerActionLink: 'text-[#c8102e] hover:text-[#e8142e] font-semibold',
                footerActionText: 'text-white/40',
                identityPreviewEditButton: 'text-[#c8102e]',
                identityPreviewText: 'text-white',
                formFieldInput: 'bg-[#111111] border border-white/10 text-white rounded-xl focus:border-[#c8102e]/50 focus:ring-1 focus:ring-[#c8102e]/20 placeholder:text-white/25',
                formFieldLabel: 'text-white/60 font-medium text-xs',
                formFieldHintText: 'text-white/30',
                formFieldErrorText: 'text-red-400',
                dividerLine: 'bg-white/10',
                dividerText: 'text-white/30 text-xs',
                otpCodeFieldInput: 'bg-[#111111] border-white/10 text-white',
                formResendCodeLink: 'text-[#c8102e]',
                logoBox: 'h-10',
                badge: 'bg-[#c8102e]/10 text-[#c8102e] border-[#c8102e]/20',
                alertText: 'text-white/70',
                avatarBox: 'border-2 border-[#c8102e]/30',
                userButtonPopoverCard: 'bg-[#0a0a0a] border border-white/10',
                userButtonPopoverActionButton: 'text-white/70 hover:text-white hover:bg-white/5',
                userButtonPopoverActionButtonText: 'text-white/70',
                userButtonPopoverFooter: 'border-white/5',
                userPreviewMainIdentifier: 'text-white',
                userPreviewSecondaryIdentifier: 'text-white/50',
            },
            layout: {
                socialButtonsPlacement: 'top',
                socialButtonsVariant: 'blockButton',
                termsPageUrl: '',
                privacyPageUrl: '',
            },
        }}
    >
        <App />
    </ClerkProvider>
)
