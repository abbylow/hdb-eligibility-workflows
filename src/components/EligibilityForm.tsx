"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import type { UserProfile, CitizenshipStatus, MaritalStatus } from '@/lib/types'

function RadioPair({ name, value, onChange, label }: { name: string; value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div className="flex gap-6">
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="radio"
          name={name}
          checked={value === true}
          onChange={() => onChange(true)}
          className="accent-black w-4 h-4 cursor-pointer"
        />
        <span className="text-sm text-gray-800">Yes</span>
      </label>
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="radio"
          name={name}
          checked={value === false}
          onChange={() => onChange(false)}
          className="accent-black w-4 h-4 cursor-pointer"
        />
        <span className="text-sm text-gray-800">No</span>
      </label>
    </div>
  )
}

interface Props {
  onSubmit: (profile: UserProfile) => void
}

export default function EligibilityForm({ onSubmit }: Props) {
  const [applicantCitizenship, setApplicantCitizenship] = useState<CitizenshipStatus>('SC')
  const [applicantAge, setApplicantAge] = useState<number>(28)
  const [maritalStatus, setMaritalStatus] = useState<MaritalStatus>('Married')
  const [coApplicantCitizenship, setCoApplicantCitizenship] = useState<CitizenshipStatus>('SC')
  const [monthlyHouseholdIncome, setMonthlyHouseholdIncome] = useState<number>(5000)
  const [currentlyOwnsPrivateProperty, setCurrentlyOwnsPrivateProperty] = useState(false)
  const [previouslyOwnedHDB, setPreviouslyOwnedHDB] = useState(false)
  const [previouslyReceivedHDBGrant, setPreviouslyReceivedHDBGrant] = useState(false)
  const [hasChildren, setHasChildren] = useState(false)
  const [livingWithParents, setLivingWithParents] = useState(false)
  const [livingWithin4kmOfParents, setLivingWithin4kmOfParents] = useState(false)

  const showCoApplicant = maritalStatus === 'Married' || maritalStatus === 'Engaged'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const profile: UserProfile = {
      applicantCitizenship,
      applicantAge,
      maritalStatus,
      coApplicantCitizenship: showCoApplicant ? coApplicantCitizenship : undefined,
      monthlyHouseholdIncome,
      currentlyOwnsPrivateProperty,
      previouslyOwnedHDB,
      previouslyReceivedHDBGrant,
      hasChildren,
      livingWithParents,
      livingWithin4kmOfParents,
    }
    onSubmit(profile)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card className="border border-gray-200 rounded-lg shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold tracking-tight text-gray-900">Applicant Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-800">Citizenship Status</Label>
            <select
              value={applicantCitizenship}
              onChange={(e) => setApplicantCitizenship(e.target.value as CitizenshipStatus)}
              className="w-full border-2 border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-4 focus:ring-gray-100 focus:border-gray-600"
            >
              <option value="SC">Singapore Citizen (SC)</option>
              <option value="PR">Permanent Resident (PR)</option>
              <option value="Foreigner">Foreigner</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-800">Age</Label>
            <Input
              type="number"
              min={18}
              max={99}
              value={applicantAge}
              onChange={(e) => setApplicantAge(Number(e.target.value))}
              className="border-2 border-gray-300 rounded-md px-4 py-3 focus:ring-4 focus:ring-gray-100 focus:border-gray-600"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-800">Marital Status</Label>
            <select
              value={maritalStatus}
              onChange={(e) => setMaritalStatus(e.target.value as MaritalStatus)}
              className="w-full border-2 border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-4 focus:ring-gray-100 focus:border-gray-600"
            >
              <option value="Single">Single</option>
              <option value="Married">Married</option>
              <option value="Engaged">Engaged</option>
              <option value="Divorced">Divorced</option>
              <option value="Widowed">Widowed</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {showCoApplicant && (
        <Card className="border border-gray-200 rounded-lg shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold tracking-tight text-gray-900">Co-Applicant</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-800">Co-Applicant Citizenship</Label>
              <select
                value={coApplicantCitizenship}
                onChange={(e) => setCoApplicantCitizenship(e.target.value as CitizenshipStatus)}
                className="w-full border-2 border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-4 focus:ring-gray-100 focus:border-gray-600"
              >
                <option value="SC">Singapore Citizen (SC)</option>
                <option value="PR">Permanent Resident (PR)</option>
                <option value="Foreigner">Foreigner</option>
              </select>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border border-gray-200 rounded-lg shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold tracking-tight text-gray-900">Financial Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-800">Monthly Household Gross Income (SGD)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-800 text-sm font-medium">$</span>
              <Input
                type="number"
                min={0}
                className="pl-7 border-2 border-gray-300 rounded-md px-4 py-3 pl-7 focus:ring-4 focus:ring-gray-100 focus:border-gray-600"
                value={monthlyHouseholdIncome}
                onChange={(e) => setMonthlyHouseholdIncome(Number(e.target.value))}
              />
            </div>
            <p className="text-xs text-gray-500">Combined gross monthly income of all applicants</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-gray-200 rounded-lg shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold tracking-tight text-gray-900">Property History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-800">Do you currently own any private property?</Label>
            <RadioPair name="ownPrivate" value={currentlyOwnsPrivateProperty} onChange={setCurrentlyOwnsPrivateProperty} label="own private property" />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-800">Have you previously owned an HDB flat?</Label>
            <RadioPair name="ownedHDB" value={previouslyOwnedHDB} onChange={setPreviouslyOwnedHDB} label="previously owned HDB" />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-800">Have you previously received an HDB/CPF housing grant?</Label>
            <RadioPair name="receivedGrant" value={previouslyReceivedHDBGrant} onChange={setPreviouslyReceivedHDBGrant} label="received HDB grant" />
          </div>
        </CardContent>
      </Card>

      <Card className="border border-gray-200 rounded-lg shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold tracking-tight text-gray-900">Additional Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-800">Do you have children?</Label>
            <RadioPair name="hasChildren" value={hasChildren} onChange={setHasChildren} label="have children" />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-800">Will you be living together with parents / child?</Label>
            <RadioPair name="livingWithParents" value={livingWithParents} onChange={setLivingWithParents} label="living with parents" />
          </div>

          {!livingWithParents && (
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-800">Will you be buying within 4km of parents / child?</Label>
              <RadioPair name="living4km" value={livingWithin4kmOfParents} onChange={setLivingWithin4kmOfParents} label="living within 4km" />
            </div>
          )}
        </CardContent>
      </Card>

      <Button
        type="submit"
        className="w-full bg-black text-white border-2 border-transparent hover:bg-gray-800 transition rounded-md py-3 font-medium"
        size="lg"
      >
        Check My Eligibility
      </Button>
    </form>
  )
}
