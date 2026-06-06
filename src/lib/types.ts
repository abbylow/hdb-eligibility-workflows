export type CitizenshipStatus = 'SC' | 'PR' | 'Foreigner'
export type MaritalStatus = 'Single' | 'Married' | 'Engaged' | 'Divorced' | 'Widowed'
export type SchemeType = 'bto' | 'resale' | 'ec'

export interface UserProfile {
  applicantCitizenship: CitizenshipStatus
  applicantAge: number
  maritalStatus: MaritalStatus
  coApplicantCitizenship?: CitizenshipStatus
  monthlyHouseholdIncome: number
  currentlyOwnsPrivateProperty: boolean
  previouslyOwnedHDB: boolean
  previouslyReceivedHDBGrant: boolean
  hasChildren: boolean
  livingWithParents: boolean
  livingWithin4kmOfParents: boolean
}

export interface SchemeConditions {
  applicantCitizenship: CitizenshipStatus[]
  coApplicantCitizenship: CitizenshipStatus[] | null
  minAge: number
  allowedMaritalStatus: MaritalStatus[]
  maxMonthlyIncome: number | null
  propertyRestriction: string
  firstTimerPreference: boolean
  notes: string
}

export interface EligibilityScheme {
  id: string
  name: string
  conditions: SchemeConditions
}

export interface GrantTier {
  maxMonthlyIncome?: number
  amount: number
  type?: string
  description?: string
  citizenshipTier?: string
}

export interface GrantConditions {
  applicantCitizenship: CitizenshipStatus[]
  allowedMaritalStatus: MaritalStatus[]
  firstTimerOnly?: boolean
  firstTimerApplicant?: boolean
  mixedTimerCouple?: boolean
  requiresProximityToParents?: boolean
  requiresEmployment?: boolean
  minAge?: number
  notes: string
}

export interface Grant {
  id: string
  name: string
  description: string
  applicableSchemes: SchemeType[]
  tiers: GrantTier[]
  conditions: GrantConditions
}

export interface HDBScheme {
  id: string
  name: string
  description: string
  eligibilitySchemes: EligibilityScheme[]
}

export interface HDBRules {
  schemes: {
    bto: HDBScheme
    resale: HDBScheme
    ec: HDBScheme
  }
  grants: {
    ehg: Grant
    ehgSingles: Grant
    familyGrant: Grant
    halfHousingGrant: Grant
    phg: Grant
    singlesGrant: Grant
  }
}

export interface SchemeEligibilityResult {
  schemeType: SchemeType
  schemeName: string
  eligible: boolean
  matchedScheme?: string
  reasons: string[]
}

export interface GrantEligibilityResult {
  grantId: string
  grantName: string
  eligible: boolean
  amount?: number
  applicableScheme?: string
  reasons: string[]
}

export interface EligibilityResult {
  schemeResults: SchemeEligibilityResult[]
  grantResults: GrantEligibilityResult[]
  summary: {
    eligibleSchemeCount: number
    totalGrantAmount: number
    message: string
  }
}
