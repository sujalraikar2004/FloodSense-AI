import React, { useState, useRef, useEffect } from 'react'
import { Send, Brain, Cpu, MapPin, Radio, RefreshCw, Copy, Check, Zap } from 'lucide-react'
import type { City, CityData, ChatMessage } from '../types'
import { RISK_COLORS, RISK_LABELS } from '../data/constants'
import { RiskBadge, SectionHeader, EmptyState } from '../components/ui'

interface AIProps { city: City | null; data: CityData | null }

const SUGGESTED_QUESTIONS = [
  'Why is this area at high flood risk?',
  'Which zone is currently safest?',
  'What should citizens do right now?',
  'Explain the flood risk score',
  'How does built-up density affect risk?',
  'What is causing the drainage risk?',
  'Generate a risk summary for today',
  'What will happen if rainfall increases?',
  'Which authorities should be contacted?',
  'Explain NDVI and its impact on flooding',
]

function buildContext(city: City | null, data: CityData | null): string {
  if (!city || !data) return 'No city selected.'
  return `LIVE FLOODSENSE DATA — ${city.name}, ${city.state}, India
Risk Score: ${data.riskScore}/100 | Risk Level: ${RISK_LABELS[data.riskLevel]}
Rainfall: ${data.rainfall} mm/h | Temperature: ${data.temperature}°C | Humidity: ${data.humidity}% | Wind: ${data.windSpeed} km/h
Elevation: ${data.elevation}m | High Risk Zones: ${data.highRiskZones} | Very High Risk: ${data.veryHighRiskZones}
Active Alerts: ${data.activeAlerts} | IoT Sensors: ${data.sensors}
Remote Sensing: NDVI=${data.ndvi.toFixed(2)} | NDBI=${data.ndbi.toFixed(2)} | NDWI=${data.ndwi.toFixed(2)}
Drainage Risk: ${data.drainageRisk}% | Built-up Risk: ${data.builtupRisk}% | Elevation Risk: ${data.elevationRisk}%
Coordinates: ${city.lat.toFixed(4)}°N, ${city.lon.toFixed(4)}°E`
}

function generateLocalResponse(question: string, city: City | null, data: CityData | null): string {
  if (!city || !data) return 'Please select a city first to get context-aware responses.'
  const q     = question.toLowerCase()
  const color = RISK_COLORS[data.riskLevel]

  if (q.includes('why') || q.includes('cause') || q.includes('reason')) {
    return `**Flood Risk Analysis — ${city.name}**\n\nRisk Score: **${data.riskScore}/100** (${RISK_LABELS[data.riskLevel]})\n\n**Primary Causes:**\n• Rainfall intensity at **${data.rainfall} mm/h** ${data.rainfall > 60 ? '— exceeds critical threshold' : '— elevated level'}\n• Built-up risk at **${data.builtupRisk}%** — impervious surfaces prevent absorption\n• NDVI of **${data.ndvi.toFixed(2)}** — ${data.ndvi < 0.3 ? 'sparse vegetation reduces natural drainage' : 'moderate vegetation present'}\n• Drainage risk at **${data.drainageRisk}%** — ${data.drainageRisk > 70 ? 'system near capacity' : 'manageable load'}\n\n**Summary:** The combination of ${data.rainfall > 50 ? 'heavy' : 'moderate'} rainfall on high built-up surfaces with limited vegetation creates elevated runoff that the drainage network ${data.drainageRisk > 70 ? 'cannot adequately handle' : 'is managing under stress'}.`
  }
  if (q.includes('safe') || q.includes('zone') || q.includes('area')) {
    return `**Safe Zone Assessment — ${city.name}**\n\n**Safest Areas:**\n• Higher elevation zones (>50m above sea level)\n• Areas with NDVI > 0.4 (good vegetation cover)\n• Districts with low drainage risk (<30%)\n\n**Avoid:**\n• ${data.veryHighRiskZones} very high-risk zones (score > 75)\n• ${data.highRiskZones} high-risk zones near drainage channels\n• Low-lying roads and underpasses during rainfall\n\n**Current Safe Zone Count:** Approximately ${25 - data.highRiskZones - data.veryHighRiskZones} of 25 monitored zones are classified as Low or Moderate risk.`
  }
  if (q.includes('citizen') || q.includes('action') || q.includes('should do') || q.includes('people')) {
    return `**Citizen Action Guide — ${city.name}**\n\nRisk Level: **${RISK_LABELS[data.riskLevel]}**\n\n**Immediate Actions:**\n${data.riskLevel === 'very_high' ? '🔴 **EMERGENCY**: Evacuate low-lying areas now\n• Do not enter flooded roads or underpasses\n• Call emergency: NDRF 011-24363260\n• Move valuables to upper floors\n• Stay tuned to official broadcasts' : data.riskLevel === 'high' ? '🟠 **ALERT**: Stay cautious\n• Avoid known flood-prone roads\n• Keep emergency contacts ready\n• Monitor official alerts closely\n• Ensure drainage around your property is clear' : '🟡 **MONITOR**: Stay alert\n• Check updates every 30 minutes\n• Avoid venturing near water bodies\n• Ensure household emergency kit is ready'}\n\n**Emergency Contacts:**\n• NDRF: 011-24363260\n• ${city.state} SDRF: 112\n• FloodSense Alert SMS: 7676-FLOOD`
  }
  if (q.includes('ndvi') || q.includes('vegetation') || q.includes('satellite') || q.includes('remote')) {
    return `**Remote Sensing Analysis — ${city.name}**\n\n**Satellite Indices:**\n\n**NDVI (${data.ndvi.toFixed(2)})** — Vegetation Index\nFormula: (NIR - Red) / (NIR + Red)\n${data.ndvi < 0.25 ? '⚠ Low — Sparse vegetation increases surface runoff significantly' : '✓ Moderate — Some natural absorption capacity exists'}\n\n**NDBI (${data.ndbi.toFixed(2)})** — Built-up Index\nFormula: (SWIR - NIR) / (SWIR + NIR)\n${data.ndbi > 0.45 ? '⚠ High — Dense impervious surfaces accelerate runoff' : '✓ Moderate — Mixed land use'}\n\n**NDWI (${data.ndwi.toFixed(2)})** — Water Index\nFormula: (Green - NIR) / (Green + NIR)\n${data.ndwi > 0.3 ? '⚠ Elevated — Water bodies detected in vicinity' : '✓ Normal — No abnormal water pooling detected'}`
  }
  if (q.includes('summary') || q.includes('today') || q.includes('report')) {
    return `**Daily FloodSense Summary — ${city.name}**\n*${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}*\n\n**Overall Status:** ${RISK_LABELS[data.riskLevel]} Risk (Score: ${data.riskScore}/100)\n\n**Weather:**\nRainfall: ${data.rainfall} mm/h | Temp: ${data.temperature}°C | Humidity: ${data.humidity}% | Wind: ${data.windSpeed} km/h\n\n**Risk Breakdown:**\n• ${data.veryHighRiskZones} zones at Very High Risk\n• ${data.highRiskZones} zones at High Risk\n• ${data.activeAlerts} active emergency alerts\n• ${data.sensors} IoT sensors operational\n\n**Remote Sensing:** NDVI=${data.ndvi.toFixed(2)} | NDBI=${data.ndbi.toFixed(2)} | NDWI=${data.ndwi.toFixed(2)}\n\n**Recommendation:** ${data.riskLevel === 'very_high' ? 'Full emergency response activation required.' : data.riskLevel === 'high' ? 'Authority mobilisation and citizen alert recommended.' : 'Enhanced monitoring with standard protocols.'}`
  }
  return `**FloodSense AI Analysis — ${city.name}**\n\nCurrent risk: **${data.riskScore}/100** (${RISK_LABELS[data.riskLevel]})\n\nKey metrics: ${data.rainfall} mm/h rainfall, ${data.temperature}°C, ${data.humidity}% humidity, ${data.highRiskZones} high-risk zones, ${data.sensors} active sensors.\n\nRemote sensing: NDVI=${data.ndvi.toFixed(2)}, NDBI=${data.ndbi.toFixed(2)}, NDWI=${data.ndwi.toFixed(2)}\n\n*I'm running in local mode. For enhanced AI responses, configure the backend with a valid API key. Try asking about causes, safe zones, citizen actions, or satellite indices.*`
}

const MessageBubble: React.FC<{ msg: ChatMessage }> = ({ msg }) => {
  const [copied, setCopied] = useState(false)
  const isUser = msg.role === 'user'

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const renderContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      let formatted = line
        .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#e2e8f0">$1</strong>')
        .replace(/_(.*?)_/g,     '<em style="color:#94a3b8">$1</em>')
      const isBullet = formatted.startsWith('• ') || formatted.startsWith('🔴') || formatted.startsWith('🟠') || formatted.startsWith('🟡') || formatted.startsWith('✓') || formatted.startsWith('⚠')
      return (
        <p key={i} className={`${isBullet ? 'ml-2' : ''} ${line === '' ? 'mb-1' : 'mb-0.5'} leading-relaxed`}
          dangerouslySetInnerHTML={{ __html: formatted || '&nbsp;' }} />
      )
    })
  }

  return (
    <div className={`flex gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'} group`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0 mt-0.5">
          <Brain size={13} className="text-blue-400" />
        </div>
      )}
      <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
        isUser
          ? 'bg-blue-600 text-white rounded-tr-sm'
          : 'bg-white/5 border border-white/8 text-slate-300 rounded-tl-sm'
      }`}>
        {!isUser && <div className="text-xs text-blue-400 font-medium mb-2">FloodSense AI</div>}
        <div className="space-y-0">{renderContent(msg.content)}</div>
        <div className={`flex items-center justify-between mt-2 pt-1.5 border-t ${isUser ? 'border-white/10' : 'border-white/5'}`}>
          <span className="text-xs opacity-40">{msg.timestamp.toLocaleTimeString()}</span>
          {!isUser && (
            <button onClick={handleCopy} className="opacity-0 group-hover:opacity-100 transition-opacity">
              {copied ? <Check size={11} className="text-green-400" /> : <Copy size={11} className="text-slate-500" />}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export const AIAssistantPage: React.FC<AIProps> = ({ city, data }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: `Hello! I'm **FloodSense AI Assistant**, powered by Claude. I can help you understand flood risk, interpret predictions, and provide emergency recommendations.\n\nCurrently analysing: **${city?.name ?? 'No city selected'}**\n\nAsk me anything about flood risk, satellite data, or emergency protocols.`,
      timestamp: new Date(),
    },
  ])
  const [input, setInput]     = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef             = useRef<HTMLDivElement>(null)
  const inputRef              = useRef<HTMLInputElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (question: string) => {
    const q = question.trim()
    if (!q || loading) return
    setInput('')
    setMessages(m => [...m, { role: 'user', content: q, timestamp: new Date() }])
    setLoading(true)

    const context = buildContext(city, data)

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: `You are FloodSense AI, an expert GIS and flood risk analyst specialising in Indian urban cities. You explain flood risk clearly and concisely. Always reference specific numbers from the data. Use **bold** for key values. Provide actionable recommendations. Keep responses under 250 words unless a full report is requested.\n\nCurrent live data:\n${context}`,
          messages: [{ role: 'user', content: q }],
        }),
      })
      const json = await res.json()
      const text = json.content?.map((b: any) => b.text || '').join('') || generateLocalResponse(q, city, data)
      setMessages(m => [...m, { role: 'assistant', content: text, timestamp: new Date() }])
    } catch {
      setMessages(m => [...m, { role: 'assistant', content: generateLocalResponse(q, city, data), timestamp: new Date() }])
    }
    setLoading(false)
    inputRef.current?.focus()
  }

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: `Chat cleared. I'm ready to help with flood risk analysis for **${city?.name ?? 'your selected city'}**.`,
      timestamp: new Date(),
    }])
  }

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 120px)' }}>
      <div className="mb-4">
        <SectionHeader
          title="AI Flood Risk Assistant"
          subtitle="Powered by Claude — contextual flood risk analysis and recommendations"
          action={
            <button onClick={clearChat} className="btn-secondary text-xs py-1.5">
              <RefreshCw size={11} /> Clear Chat
            </button>
          }
        />
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Chat panel */}
        <div className="flex-1 flex flex-col rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden min-w-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg, i) => (
              <MessageBubble key={i} msg={msg} />
            ))}

            {loading && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0">
                  <Brain size={13} className="text-blue-400" />
                </div>
                <div className="bg-white/5 border border-white/8 rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex gap-1 items-center">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                    <span className="text-xs text-slate-500 ml-2">Analysing flood data...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-white/5 bg-white/[0.01]">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input) } }}
                placeholder={city ? `Ask about flood risk in ${city.name}...` : 'Select a city first...'}
                disabled={loading}
                className="input-field flex-1"
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={loading || !input.trim()}
                className="w-10 h-10 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-colors shrink-0">
                <Send size={14} className="text-white" />
              </button>
            </div>
            <div className="mt-2 text-xs text-slate-600 text-center">
              Press Enter to send · FloodSense AI uses live city data as context
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-52 shrink-0 space-y-4 overflow-y-auto">
          {/* Suggested questions */}
          <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
            <h4 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider flex items-center gap-1.5">
              <Zap size={10} /> Quick Questions
            </h4>
            <div className="space-y-1">
              {SUGGESTED_QUESTIONS.map(q => (
                <button key={q} onClick={() => sendMessage(q)}
                  disabled={loading}
                  className="w-full text-left text-xs text-slate-400 hover:text-white bg-transparent hover:bg-white/5 border border-transparent hover:border-white/8 rounded-lg px-3 py-2 transition-all leading-relaxed disabled:opacity-50">
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Context panel */}
          {city && data && (
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
              <h4 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Active Context</h4>
              <div className="space-y-2">
                {[
                  ['City',      city.name],
                  ['State',     city.state],
                  ['Risk',      `${data.riskScore}/100`],
                  ['Level',     RISK_LABELS[data.riskLevel]],
                  ['Rainfall',  `${data.rainfall} mm/h`],
                  ['Alerts',    String(data.activeAlerts)],
                  ['Sensors',   String(data.sensors)],
                  ['NDVI',      data.ndvi.toFixed(2)],
                  ['NDBI',      data.ndbi.toFixed(2)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between text-xs">
                    <span className="text-slate-600">{k}</span>
                    <span className="text-slate-300 font-medium">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-white/5">
                <RiskBadge level={data.riskLevel} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
