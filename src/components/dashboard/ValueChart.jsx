import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { compactNaira, formatDate, formatNaira, shortDate } from '../../utils/format'
import { deviceName } from '../../utils/specs'

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <div className="chart-tooltip">
      <strong>{formatNaira(point.value)}</strong>
      <span>{point.name}</span>
      <span>{point.date}</span>
    </div>
  )
}

export default function ValueChart({ records }) {
  const data = [...records]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((r, i) => ({ index: i, label: shortDate(r.createdAt), date: formatDate(r.createdAt), value: r.result.estimate, name: deviceName(r.input) }))

  return (
    <>
      <div className="chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 12, right: 18, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="valueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0e7c55" stopOpacity={0.16} />
                <stop offset="100%" stopColor="#0e7c55" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#e8ecf2" />
            {/* Indexed so two estimates saved on one day stay separate points. */}
            <XAxis dataKey="index" tickFormatter={(i) => data[i]?.label ?? ''} tickLine={false} axisLine={{ stroke: '#d5dce6' }} tick={{ fill: '#5b677a', fontSize: 12 }} tickMargin={10} minTickGap={28} padding={{ left: 12, right: 4 }} />
            <YAxis tickFormatter={compactNaira} tickLine={false} axisLine={false} tick={{ fill: '#5b677a', fontSize: 12 }} width={62} domain={[0, 'auto']} />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#9aa6b8', strokeDasharray: '3 3' }} />
            <Area type="monotone" dataKey="value" stroke="#0e7c55" strokeWidth={2} fill="url(#valueFill)" dot={{ r: 4, fill: '#0e7c55', stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6, fill: '#0e7c55', stroke: '#fff', strokeWidth: 2 }} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="sr-only"><table>
        <caption>Estimated values by date saved</caption>
        <thead><tr><th>Date</th><th>Laptop</th><th>Estimate</th></tr></thead>
        <tbody>{data.map((d) => <tr key={d.index}><td>{d.date}</td><td>{d.name}</td><td>{formatNaira(d.value)}</td></tr>)}</tbody>
      </table></div>
    </>
  )
}
