import React from 'react'
import { Route, Switch } from 'wouter'
import { ThemeProvider } from '@/components/ThemeProvider'
import { Layout } from '@/components/Layout'
import Inspector from '@/pages/Inspector'
import Export from '@/pages/Export'
import type { InspectionResult } from '@/types'

export default function App() {
  const [result, setResult] = React.useState<InspectionResult | null>(null)

  return (
    <ThemeProvider>
      <Layout>
        <Switch>
          <Route path="/">
            <Inspector result={result} onInspect={setResult} />
          </Route>
          <Route path="/export">
            <Export result={result} />
          </Route>
        </Switch>
      </Layout>
    </ThemeProvider>
  )
}
