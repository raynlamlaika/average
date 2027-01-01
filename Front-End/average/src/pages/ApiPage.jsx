import { useEffect, useState } from 'react'
import Eyebrow from '../components/Eyebrow'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/button'
import apiPresets from '../data/apiPresets'
import { callApi } from '../services/api'

function ApiPage() {
  const { accessToken, session } = useAuth()
  const [presetName, setPresetName] = useState('health')
  const [method, setMethod] = useState(apiPresets.health.method)
  const [path, setPath] = useState(apiPresets.health.path)
  const [body, setBody] = useState(apiPresets.health.body)
  const [token, setToken] = useState(accessToken)
  const [result, setResult] = useState('')
  const [isError, setIsError] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => setToken(accessToken), [accessToken])

  function selectPreset(name) {
    const preset = apiPresets[name]
    setPresetName(name)
    setMethod(preset.method)
    setPath(preset.path)
    setBody(name === 'logout' && session?.refreshToken
      ? JSON.stringify({ refreshToken: session.refreshToken }, null, 2)
      : preset.body)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsLoading(true)
    setResult('')
    setIsError(false)
    try {
      const requestBody = body.trim() ? JSON.parse(body) : undefined
      const response = await callApi(path.startsWith('/') ? path : `/${path}`, {
        method,
        body: requestBody,
        token: token.trim(),
      })
      setResult(typeof response === 'string' ? response : JSON.stringify(response, null, 2))
    } catch (error) {
      setIsError(true)
      setResult(error instanceof SyntaxError ? `Invalid JSON body: ${error.message}` : error.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="api-page page-wrap">
      <Eyebrow>Backend tools</Eyebrow>
      <h1>API console</h1>
      <p className="hero-copy">Choose an endpoint, edit the request, and see the backend response here.</p>
      <form className="api-card" onSubmit={handleSubmit}>
        <label>Endpoint preset
          <select value={presetName} onChange={(event) => selectPreset(event.target.value)}>
            {Object.entries(apiPresets).map(([key, preset]) => <option key={key} value={key}>{preset.label}</option>)}
          </select>
        </label>
        <div className="api-route-row">
          <label>Method<select value={method} onChange={(event) => setMethod(event.target.value)}>
            <option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option>
          </select></label>
          <label>Path<input value={path} onChange={(event) => setPath(event.target.value)} placeholder="/health" required /></label>
        </div>
        <label>JSON body<textarea value={body} onChange={(event) => setBody(event.target.value)} rows="7" placeholder="Optional JSON request body" spellCheck="false" /></label>
        <label>Bearer token<input value={token} onChange={(event) => setToken(event.target.value)} placeholder="Optional; registration token is filled automatically" /></label>
        <Button type="submit" disabled={isLoading}>{isLoading ? 'Calling…' : 'Send request'} <span aria-hidden="true">→</span></Button>
        <div className={`api-response${isError ? ' api-response-error' : ''}`} aria-live="polite">
          <strong>Response</strong><pre>{result || 'Responses will appear here.'}</pre>
        </div>
      </form>
    </section>
  )
}

export default ApiPage
