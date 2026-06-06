"use client"

import { useState } from 'react'
import EligibilityForm from '@/components/EligibilityForm'
import EligibilityResults from '@/components/EligibilityResults'
import { checkEligibility } from '@/lib/eligibility-engine'
import type { UserProfile, EligibilityResult } from '@/lib/types'

export default function Home() {
  const [result, setResult] = useState<EligibilityResult | null>(null)

  const handleSubmit = (profile: UserProfile) => {
    setResult(checkEligibility(profile))
  }

  const handleReset = () => {
    setResult(null)
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="mb-10">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 mb-2">
            HDB Purchase Eligibility Checker
          </h1>
          <p className="text-lg text-gray-600">
            Check your eligibility for BTO, Resale HDB, and Executive Condominium flats.
          </p>
        </div>
        {result ? (
          <EligibilityResults result={result} onReset={handleReset} />
        ) : (
          <EligibilityForm onSubmit={handleSubmit} />
        )}
        <p className="text-center text-xs text-gray-400 mt-10">
          Data sourced from HDB.gov.sg. For official advice, consult HDB directly.
        </p>
      </div>
    </div>
  )
}
