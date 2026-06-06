"use client"

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import type { EligibilityResult, SchemeEligibilityResult } from '@/lib/types'

interface Props {
  result: EligibilityResult
  onReset: () => void
}

function SchemeCard({ scheme }: { scheme: SchemeEligibilityResult }) {
  return (
    <Card className={
      'rounded-lg shadow-none ' +
      (scheme.eligible ? 'border-2 border-black' : 'border border-gray-200')
    }>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm font-semibold tracking-tight text-gray-900">{scheme.schemeName}</CardTitle>
          <Badge
            className={
              'shrink-0 rounded-full text-xs font-medium ' +
              (scheme.eligible
                ? 'bg-black text-white hover:bg-gray-800'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200')
            }
          >
            {scheme.eligible ? 'Eligible' : 'Not Eligible'}
          </Badge>
        </div>
        {scheme.eligible && scheme.matchedScheme && (
          <p className="text-xs text-gray-600 font-medium mt-1">Under: {scheme.matchedScheme}</p>
        )}
      </CardHeader>
      <CardContent>
        <ul className="space-y-1">
          {scheme.reasons.slice(0, 3).map((reason, i) => (
            <li key={i} className="text-xs text-gray-600 flex gap-1.5">
              <span className={scheme.eligible ? 'text-gray-900' : 'text-red-500'}>{scheme.eligible ? '✓' : '✗'}</span>
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export default function EligibilityResults({ result, onReset }: Props) {
  const { schemeResults, grantResults, summary } = result
  const eligibleGrants = grantResults.filter(g => g.eligible)

  return (
    <div className="space-y-6">
      {/* Summary banner */}
      <div className={
        'rounded-lg border-2 p-5 ' +
        (summary.eligibleSchemeCount > 0
          ? 'bg-gray-900 border-gray-900'
          : 'bg-gray-100 border-gray-200')
      }>
        <p className={'font-semibold tracking-tight text-lg ' + (summary.eligibleSchemeCount > 0 ? 'text-white' : 'text-gray-800')}>
          {summary.message}
        </p>
        {summary.totalGrantAmount > 0 && (
          <p className="text-sm text-gray-300 mt-1">
            Total potential grants: SGD {summary.totalGrantAmount.toLocaleString()}
          </p>
        )}
      </div>

      {/* Scheme cards */}
      <div>
        <h2 className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-widest">Housing Schemes</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {schemeResults.map((scheme) => (
            <SchemeCard key={scheme.schemeType} scheme={scheme} />
          ))}
        </div>
      </div>

      {/* Grants section */}
      {eligibleGrants.length > 0 && (
        <>
          <Separator className="border-gray-200" />
          <div>
            <h2 className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-widest">Available Grants</h2>
            <div className="space-y-2">
              {eligibleGrants.map((grant) => (
                <div key={grant.grantId} className="flex items-center justify-between rounded-lg border-2 border-gray-200 bg-white px-4 py-3 hover:border-gray-300 transition">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{grant.grantName}</p>
                    {grant.applicableScheme && (
                      <Badge variant="outline" className="text-xs mt-1 border border-gray-300 text-gray-600 rounded-full">
                        {grant.applicableScheme.toUpperCase()}
                      </Badge>
                    )}
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    SGD {(grant.amount || 0).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <Button
        variant="outline"
        onClick={onReset}
        className="w-full border-2 border-black text-black bg-transparent hover:bg-black hover:text-white transition rounded-md py-3 font-medium"
      >
        Start Over
      </Button>
    </div>
  )
}
