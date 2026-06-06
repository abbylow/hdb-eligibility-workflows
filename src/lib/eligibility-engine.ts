import type { UserProfile, EligibilityResult, HDBRules, HDBScheme, Grant, EligibilityScheme, SchemeEligibilityResult, GrantEligibilityResult, CitizenshipStatus, MaritalStatus, SchemeType } from './types'
import hdbRulesData from '../config/hdb-rules.json'

const rules = hdbRulesData as unknown as HDBRules

function checkSchemeMatch(profile: UserProfile, scheme: EligibilityScheme): { eligible: boolean; reasons: string[] } {
  const reasons: string[] = []
  const c = scheme.conditions

  // Citizenship check
  if (!c.applicantCitizenship.includes(profile.applicantCitizenship)) {
    reasons.push('Applicant citizenship ' + profile.applicantCitizenship + ' not eligible (requires ' + c.applicantCitizenship.join(' or ') + ')')
  }

  // Co-applicant citizenship check (only if conditions require it and user provided one)
  if (c.coApplicantCitizenship !== null && profile.coApplicantCitizenship) {
    if (!c.coApplicantCitizenship.includes(profile.coApplicantCitizenship)) {
      reasons.push('Co-applicant citizenship ' + profile.coApplicantCitizenship + ' not eligible')
    }
  }

  // Age check
  if (profile.applicantAge < c.minAge) {
    reasons.push('Must be at least ' + c.minAge + ' years old (currently ' + profile.applicantAge + ')')
  }

  // Marital status check
  if (!c.allowedMaritalStatus.includes(profile.maritalStatus)) {
    reasons.push('Marital status ' + profile.maritalStatus + ' not eligible for this scheme')
  }

  // Income ceiling check
  if (c.maxMonthlyIncome !== null && profile.monthlyHouseholdIncome > c.maxMonthlyIncome) {
    reasons.push('Monthly household income $' + profile.monthlyHouseholdIncome.toLocaleString() + ' exceeds ceiling of $' + c.maxMonthlyIncome.toLocaleString())
  }

  // Property ownership check for BTO/EC
  if (profile.currentlyOwnsPrivateProperty) {
    reasons.push('Currently owns private property')
  }

  if (reasons.length === 0) {
    const positives = [
      'Citizenship: ' + profile.applicantCitizenship + ' eligible',
      'Age: ' + profile.applicantAge + ' meets minimum of ' + c.minAge,
      'Marital status: ' + profile.maritalStatus + ' eligible',
    ]
    if (c.maxMonthlyIncome !== null) {
      positives.push('Income: $' + profile.monthlyHouseholdIncome.toLocaleString() + ' within ceiling')
    }
    return { eligible: true, reasons: positives }
  }

  return { eligible: false, reasons }
}

function checkHDBSchemeEligibility(profile: UserProfile, scheme: HDBScheme, schemeType: SchemeType): SchemeEligibilityResult {
  if (scheme.eligibilitySchemes.length === 0) {
    return { schemeType, schemeName: scheme.name, eligible: false, reasons: ['No eligibility schemes defined'] }
  }

  for (const eligScheme of scheme.eligibilitySchemes) {
    const result = checkSchemeMatch(profile, eligScheme)
    if (result.eligible) {
      return {
        schemeType,
        schemeName: scheme.name,
        eligible: true,
        matchedScheme: eligScheme.name,
        reasons: result.reasons,
      }
    }
  }

  // Not eligible - collect all reasons from best-matching scheme
  const firstScheme = scheme.eligibilitySchemes[0]
  const firstResult = checkSchemeMatch(profile, firstScheme)
  return {
    schemeType,
    schemeName: scheme.name,
    eligible: false,
    reasons: firstResult.reasons,
  }
}

function getGrantAmount(grant: Grant, profile: UserProfile): number | null {
  // PHG special case (proximity based, not income based)
  if (grant.id === 'phg') {
    if (profile.livingWithParents) return 30000
    if (profile.livingWithin4kmOfParents) return 20000
    return null
  }

  // Family grant - citizenship tier affects amount
  if (grant.id === 'familyGrant' || grant.id === 'halfHousingGrant') {
    const tier = grant.tiers.find(t => !t.maxMonthlyIncome || profile.monthlyHouseholdIncome <= (t.maxMonthlyIncome || Infinity))
    if (!tier) return null
    const isCoApplicantPR = profile.coApplicantCitizenship === 'PR'
    const applicableTier = grant.tiers.find(t => {
      if (isCoApplicantPR && t.citizenshipTier === 'one-sc-one-pr') return true
      if (!isCoApplicantPR && t.citizenshipTier === 'both-sc') return true
      return false
    })
    return applicableTier ? applicableTier.amount : (tier.amount || null)
  }

  // Income-based grants
  const tiersWithIncome = grant.tiers.filter(t => t.maxMonthlyIncome !== undefined)
  if (tiersWithIncome.length === 0) return null

  const matchingTier = tiersWithIncome.find(t => profile.monthlyHouseholdIncome <= (t.maxMonthlyIncome as number))
  return matchingTier ? matchingTier.amount : null
}

function checkGrantEligibility(profile: UserProfile, grant: Grant, eligibleSchemes: SchemeType[]): GrantEligibilityResult {
  const reasons: string[] = []

  // Check if any eligible scheme matches grant's applicable schemes
  const hasMatchingScheme = grant.applicableSchemes.some(s => eligibleSchemes.includes(s))
  if (!hasMatchingScheme) {
    return {
      grantId: grant.id,
      grantName: grant.name,
      eligible: false,
      reasons: ['Not eligible for any applicable housing scheme'],
    }
  }

  const c = grant.conditions

  // Citizenship check
  if (!c.applicantCitizenship.includes(profile.applicantCitizenship)) {
    reasons.push('Applicant must be ' + c.applicantCitizenship.join(' or '))
  }

  // Marital status check
  if (!c.allowedMaritalStatus.includes(profile.maritalStatus)) {
    reasons.push('Marital status ' + profile.maritalStatus + ' not eligible for this grant')
  }

  // Age check for grants with minAge
  if (c.minAge && profile.applicantAge < c.minAge) {
    reasons.push('Must be at least ' + c.minAge + ' years old')
  }

  // First-timer checks
  if (c.firstTimerOnly && profile.previouslyOwnedHDB) {
    reasons.push('Only available to first-timer applicants (have not previously owned HDB)')
  }

  if (c.firstTimerOnly && profile.previouslyReceivedHDBGrant) {
    reasons.push('Already received an HDB housing grant previously')
  }

  // PHG proximity check
  if (c.requiresProximityToParents && !profile.livingWithParents && !profile.livingWithin4kmOfParents) {
    reasons.push('Must be buying to live with or within 4km of parents')
  }

  // Income check for income-tiered grants
  if (grant.id === 'ehg' && profile.monthlyHouseholdIncome > 9000) {
    reasons.push('Household income $' + profile.monthlyHouseholdIncome.toLocaleString() + ' exceeds EHG ceiling of $9,000')
  }
  if (grant.id === 'ehgSingles' && profile.monthlyHouseholdIncome > 4500) {
    reasons.push('Income $' + profile.monthlyHouseholdIncome.toLocaleString() + ' exceeds EHG Singles ceiling of $4,500')
  }
  if ((grant.id === 'familyGrant' || grant.id === 'halfHousingGrant') && profile.monthlyHouseholdIncome > 14000) {
    reasons.push('Household income $' + profile.monthlyHouseholdIncome.toLocaleString() + ' exceeds ceiling of $14,000')
  }
  if (grant.id === 'singlesGrant' && profile.monthlyHouseholdIncome > 7000) {
    reasons.push('Income $' + profile.monthlyHouseholdIncome.toLocaleString() + ' exceeds Singles Grant ceiling of $7,000')
  }

  if (reasons.length > 0) {
    return { grantId: grant.id, grantName: grant.name, eligible: false, reasons }
  }

  const amount = getGrantAmount(grant, profile)
  if (amount === null) {
    return { grantId: grant.id, grantName: grant.name, eligible: false, reasons: ['Income exceeds grant tier limit'] }
  }

  const applicableScheme = grant.applicableSchemes.find(s => eligibleSchemes.includes(s))

  return {
    grantId: grant.id,
    grantName: grant.name,
    eligible: true,
    amount,
    applicableScheme,
    reasons: ['Eligible based on your profile'],
  }
}

export function checkEligibility(profile: UserProfile): EligibilityResult {
  const schemeResults: SchemeEligibilityResult[] = [
    checkHDBSchemeEligibility(profile, rules.schemes.bto, 'bto'),
    checkHDBSchemeEligibility(profile, rules.schemes.resale, 'resale'),
    checkHDBSchemeEligibility(profile, rules.schemes.ec, 'ec'),
  ]

  const eligibleSchemes = schemeResults.filter(r => r.eligible).map(r => r.schemeType)

  const grantResults: GrantEligibilityResult[] = Object.values(rules.grants).map(grant =>
    checkGrantEligibility(profile, grant as Grant, eligibleSchemes)
  )

  const eligibleGrants = grantResults.filter(g => g.eligible)
  const totalGrantAmount = eligibleGrants.reduce((sum, g) => sum + (g.amount || 0), 0)
  const eligibleSchemeCount = eligibleSchemes.length

  let message: string
  if (eligibleSchemeCount === 0) {
    message = 'Based on your profile, you are not currently eligible for any HDB housing scheme. Review the eligibility criteria and consider consulting HDB directly.'
  } else if (eligibleSchemeCount === 3) {
    message = 'You are eligible for all 3 housing schemes!'
  } else {
    message = 'You are eligible for ' + eligibleSchemeCount + ' of 3 housing scheme' + (eligibleSchemeCount > 1 ? 's' : '') + '.'
  }

  return {
    schemeResults,
    grantResults,
    summary: { eligibleSchemeCount, totalGrantAmount, message },
  }
}
